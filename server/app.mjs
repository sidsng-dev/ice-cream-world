import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createDatabase, flavorRecord } from "./db.mjs";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const CLIENT_DIST = resolve(ROOT, "client/dist");
const SESSION_DAYS = 14;
const MAX_BODY_BYTES = 1_000_000;
const DELIVERY_SLOT_CAPACITY = 8;
const DELIVERY_SLOTS = ["16:00–18:00", "18:00–20:00", "20:00–22:00"];
const VALID_ROLES = new Set(["customer", "staff", "admin"]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const parseJSON = (value) => JSON.parse(value);
const within = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

function withTransaction(db, action) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = action();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function readFlavor(db, id) {
  const row = db.prepare("SELECT * FROM flavors WHERE id = ?").get(id);
  if (!row) throw new HttpError(400, `Unknown flavor: ${id}`);
  return flavorRecord(row);
}

function assertOrderable(flavor, quantity) {
  if (flavor.status === "seasonal_pause" || flavor.stock < quantity) {
    throw new HttpError(409, `${flavor.name} is not available in that quantity.`);
  }
}

function calculateQuote(db, input) {
  const flavorIds = input.flavorIds;
  if (!Array.isArray(flavorIds) || flavorIds.length < 1 || flavorIds.length > 4) {
    throw new HttpError(400, "Choose between one and four scoops.");
  }

  const flavors = flavorIds.map((id) => {
    if (!Number.isInteger(id)) throw new HttpError(400, "Invalid flavor selection.");
    const flavor = readFlavor(db, id);
    assertOrderable(flavor, 1);
    return flavor;
  });

  const groups = [
    { key: "vesselId", group: "vessel", max: 1, required: true },
    { key: "drizzleIds", group: "drizzle", max: 2 },
    { key: "toppingIds", group: "topping", max: 3 },
  ];
  const selectedAddons = [];
  for (const { key, group, max, required } of groups) {
    const ids = required ? [input[key] ?? "cup"] : input[key] ?? [];
    if (!Array.isArray(ids) || ids.length > max) {
      throw new HttpError(400, `Choose no more than ${max} ${group}s.`);
    }
    if (new Set(ids).size !== ids.length) {
      throw new HttpError(400, "Remove duplicate add-ons.");
    }
    for (const id of ids) {
      const addon = db.prepare("SELECT * FROM addons WHERE id = ? AND group_name = ?").get(id, group);
      if (!addon) throw new HttpError(400, `Unknown ${group}: ${id}`);
      selectedAddons.push({ ...addon, allergens: parseJSON(addon.allergens) });
    }
  }

  const basePrice = flavors.reduce((total, flavor) => total + flavor.price, 0);
  const addonsTotal = selectedAddons.reduce((total, addon) => total + addon.price, 0);
  const subtotal = basePrice + addonsTotal;
  let promo = null;
  const promoCode = String(input.promoCode ?? "").trim().toUpperCase();
  if (promoCode) {
    promo = db.prepare(
      "SELECT * FROM promos WHERE code = ? AND enabled = 1",
    ).get(promoCode);
    if (!promo) throw new HttpError(400, "That promo code is not available.");
    if (subtotal < promo.minimum_total) {
      throw new HttpError(400, `Add ₹${promo.minimum_total - subtotal} more to use ${promo.code}.`);
    }
  }
  const promoDiscount = promo ? Math.floor(subtotal * promo.percent_off / 100) : 0;
  const allergens = [...new Set([
    ...flavors.flatMap((flavor) => flavor.allergens),
    ...selectedAddons.flatMap((addon) => addon.allergens),
  ])].sort();
  const warnings = allergens.includes("tree nuts")
    ? ["Contains tree nuts. Prepared in a kitchen that handles nuts."]
    : [];
  return {
    flavors,
    addOns: selectedAddons.map(({ id, name, group_name: group, price, grams, allergens: addonAllergens }) => ({
      id, name, group, price, grams, allergens: addonAllergens,
    })),
    basePrice,
    addonsTotal,
    subtotal,
    promoCode: promo?.code ?? null,
    promoDiscount,
    itemTotal: subtotal - promoDiscount,
    weightGrams: flavors.reduce((sum, flavor) => sum + flavor.grams, 0)
      + selectedAddons.reduce((sum, addon) => sum + addon.grams, 0),
    allergens,
    warnings,
  };
}

function serviceability(db, postalCode) {
  if (!/^\d{6}$/.test(postalCode)) throw new HttpError(400, "Enter a valid six-digit PIN code.");
  const zone = db.prepare("SELECT zone FROM postal_codes WHERE code = ? AND enabled = 1").get(postalCode);
  if (!zone) return { serviceable: false, postalCode, message: "We don't deliver to this PIN code yet." };

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const localHour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const afterCutoff = localHour >= 15;
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const date = afterCutoff
    ? new Date(new Date(`${day}T12:00:00+05:30`).getTime() + 86_400_000)
    : new Date(`${day}T12:00:00+05:30`);
  const deliveryDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const slots = DELIVERY_SLOTS.filter((slot) => {
    const reservations = db.prepare(`
      SELECT COUNT(*) AS count FROM orders
      WHERE delivery_date = ? AND delivery_slot = ? AND status != 'failed'
    `).get(deliveryDate, slot);
    return reservations.count < DELIVERY_SLOT_CAPACITY;
  });
  return {
    serviceable: true,
    postalCode,
    zone: zone.zone,
    demoConfiguration: true,
    cutoffTime: "15:00 Asia/Kolkata",
    dryIceDisclosure: "Orders travel in insulated packaging with dry ice. Do not handle dry ice directly; keep away from children and pets.",
    deliveryDate,
    slots,
  };
}

function cookieValue(request, key) {
  const cookies = request.headers.cookie?.split(";") ?? [];
  for (const entry of cookies) {
    const [name, ...valueParts] = entry.trim().split("=");
    if (name === key) return decodeURIComponent(valueParts.join("="));
  }
  return null;
}

function getUser(db, request) {
  const token = cookieValue(request, "icecream_session");
  if (!token) return null;
  const session = db.prepare(`
    SELECT users.id, users.email, users.name, users.role, sessions.token_hash
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(sha256(token), Math.floor(Date.now() / 1000));
  return session ? { id: session.id, email: session.email, name: session.name, role: session.role } : null;
}

function requireUser(user) {
  if (!user) throw new HttpError(401, "Please sign in to continue.");
  return user;
}

function requireStaff(user) {
  requireUser(user);
  if (!VALID_ROLES.has(user.role) || user.role === "customer") {
    throw new HttpError(403, "Staff access is required.");
  }
  return user;
}

function createSession(db, userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86_400;
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sha256(token), userId, expiresAt);
  return token;
}

function setSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `icecream_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86_400}${secure}`,
  );
}

async function bodyJSON(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

function send(response, status, value, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(JSON.stringify(value));
}

function createOrder(db, body, request, user) {
  const idempotencyKey = request.headers["idempotency-key"];
  if (typeof idempotencyKey !== "string" || idempotencyKey.length < 8 || idempotencyKey.length > 120) {
    throw new HttpError(400, "A unique Idempotency-Key header is required.");
  }
  const requestHash = sha256(JSON.stringify(body));
  const previous = db.prepare("SELECT id, request_hash, status, total FROM orders WHERE idempotency_key = ?")
    .get(idempotencyKey);
  if (previous) {
    if (previous.request_hash !== requestHash) {
      throw new HttpError(409, "That idempotency key was already used for a different order.");
    }
    return { order: previous, replayed: true };
  }

  const { customer, postalCode, deliverySlot, lines, promoCode } = body;
  if (!customer || typeof customer.name !== "string" || typeof customer.email !== "string"
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    throw new HttpError(400, "Enter a name and a valid email address for the order.");
  }
  const delivery = serviceability(db, String(postalCode ?? ""));
  if (!delivery.serviceable) throw new HttpError(400, delivery.message);
  if (!DELIVERY_SLOTS.includes(deliverySlot)) throw new HttpError(400, "Choose an available delivery time slot.");
  if (!delivery.slots.includes(deliverySlot)) throw new HttpError(409, "That delivery slot has just filled. Choose another available window.");
  const deliveryDate = String(body.deliveryDate ?? delivery.deliveryDate);
  const dateValue = new Date(`${deliveryDate}T00:00:00Z`);
  const earliestDate = new Date(`${delivery.deliveryDate}T00:00:00Z`);
  const latestDate = new Date(earliestDate.getTime() + 30 * 86_400_000);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)
      || Number.isNaN(dateValue.getTime())
      || dateValue.toISOString().slice(0, 10) !== deliveryDate
      || deliveryDate < delivery.deliveryDate
      || deliveryDate > latestDate.toISOString().slice(0, 10)) {
    throw new HttpError(400, "Choose a delivery date within the next 30 days.");
  }
  if (customer.giftRecipient !== undefined && (typeof customer.giftRecipient !== "string" || customer.giftRecipient.length > 100)) {
    throw new HttpError(400, "Gift recipient names must be 100 characters or fewer.");
  }
  if (customer.giftNote !== undefined && (typeof customer.giftNote !== "string" || customer.giftNote.length > 240)) {
    throw new HttpError(400, "Gift notes must be 240 characters or fewer.");
  }
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 20) {
    throw new HttpError(400, "Add at least one item to the order.");
  }

  const preparedLines = lines.map((line) => {
    const quantity = line.quantity ?? 1;
    if (!within(quantity, 1, 20)) throw new HttpError(400, "Item quantities must be between 1 and 20.");
    if (Array.isArray(line.flavorIds)) {
      const { promoCode: _linePromoCode, ...lineWithoutPromo } = line;
      const quote = calculateQuote(db, lineWithoutPromo);
      const counts = new Map();
      for (const flavor of quote.flavors) counts.set(flavor.id, (counts.get(flavor.id) ?? 0) + quantity);
      for (const [id, count] of counts) assertOrderable(readFlavor(db, id), count);
      return { kind: "sundae", quantity, quote };
    }
    if (!Number.isInteger(line.flavorId)) throw new HttpError(400, "Invalid item in order.");
    const flavor = readFlavor(db, line.flavorId);
    assertOrderable(flavor, quantity);
    return {
      kind: "scoop",
      quantity,
      flavor,
      subtotal: flavor.price * quantity,
      allergens: flavor.allergens,
    };
  });

  const subtotal = preparedLines.reduce(
    (sum, line) => sum + (line.kind === "sundae" ? line.quote.itemTotal * line.quantity : line.subtotal),
    0,
  );
  const normalizedPromoCode = String(promoCode ?? "").trim().toUpperCase();
  const promo = normalizedPromoCode
    ? db.prepare("SELECT * FROM promos WHERE code = ? AND enabled = 1").get(normalizedPromoCode)
    : null;
  if (normalizedPromoCode && !promo) throw new HttpError(400, "That promo code is not available.");
  if (promo && subtotal < promo.minimum_total) throw new HttpError(400, `Add ₹${promo.minimum_total - subtotal} more to use ${promo.code}.`);
  const promoDiscount = promo ? Math.floor(subtotal * promo.percent_off / 100) : 0;
  const deliveryFee = subtotal >= 499 ? 0 : 49;
  const total = subtotal - promoDiscount + deliveryFee;
  const id = randomBytes(16).toString("hex");

  const result = withTransaction(db, () => {
    const concurrentReplay = db.prepare("SELECT id, request_hash, status, total FROM orders WHERE idempotency_key = ?")
      .get(idempotencyKey);
    if (concurrentReplay) {
      if (concurrentReplay.request_hash !== requestHash) {
        throw new HttpError(409, "That idempotency key was already used for a different order.");
      }
      return { order: concurrentReplay, replayed: true };
    }
    const reservations = db.prepare(`
      SELECT COUNT(*) AS count FROM orders
      WHERE delivery_date = ? AND delivery_slot = ? AND status != 'failed'
    `).get(deliveryDate, deliverySlot);
    if (reservations.count >= DELIVERY_SLOT_CAPACITY) {
      throw new HttpError(409, "That delivery slot has just filled. Choose another available window.");
    }

    const stockCounts = new Map();
    for (const line of preparedLines) {
      if (line.kind === "sundae") {
        for (const flavor of line.quote.flavors) {
          stockCounts.set(flavor.id, (stockCounts.get(flavor.id) ?? 0) + line.quantity);
        }
      } else {
        stockCounts.set(line.flavor.id, (stockCounts.get(line.flavor.id) ?? 0) + line.quantity);
      }
    }
    for (const [flavorId, count] of stockCounts) {
      const flavor = readFlavor(db, flavorId);
      assertOrderable(flavor, count);
    }
    for (const [flavorId, count] of stockCounts) {
      db.prepare("UPDATE flavors SET stock = stock - ? WHERE id = ?").run(count, flavorId);
    }
    db.prepare(`
      INSERT INTO orders
        (id, idempotency_key, request_hash, user_id, status, subtotal, promo_discount, delivery_fee, total, postal_code, delivery_date, delivery_slot, customer_json, lines_json)
      VALUES (?, ?, ?, ?, 'pending_payment', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      idempotencyKey,
      requestHash,
      user?.id ?? null,
      subtotal,
      promoDiscount,
      deliveryFee,
      total,
      postalCode,
      deliveryDate,
      deliverySlot,
      JSON.stringify(customer),
      JSON.stringify(preparedLines),
    );
    if (user) {
      db.prepare("DELETE FROM carts WHERE user_id = ?").run(user.id);
      db.prepare("DELETE FROM cart_builds WHERE user_id = ?").run(user.id);
    }
    return {
      order: { id, status: "pending_payment", subtotal, promoDiscount, deliveryFee, total },
      replayed: false,
      payment: { status: "not_configured", message: "Payment is not configured. This order is saved as pending payment." },
    };
  });
  return result;
}

function staticResponse(response, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const file = resolve(CLIENT_DIST, `.${decodeURIComponent(requested)}`);
  if (!file.startsWith(`${CLIENT_DIST}${sep}`) || !existsSync(file)) {
    const index = resolve(CLIENT_DIST, "index.html");
    if (existsSync(index)) {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      createReadStream(index).pipe(response);
      return true;
    }
    return false;
  }
  const contentType = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".woff2": "font/woff2",
  }[extname(file)] ?? "application/octet-stream";
  response.writeHead(200, { "Content-Type": contentType, "X-Content-Type-Options": "nosniff" });
  createReadStream(file).pipe(response);
  return true;
}

export function createApiServer({
  databasePath,
  webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET,
  adminEmail = process.env.ADMIN_EMAIL,
  adminPassword = process.env.ADMIN_PASSWORD,
} = {}) {
  const db = createDatabase(databasePath);
  if (adminEmail && adminPassword && !db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get()) {
    const salt = randomBytes(16).toString("hex");
    db.prepare("INSERT INTO users (id, email, name, password_hash, salt, role) VALUES (?, ?, ?, ?, ?, 'admin')")
      .run(randomBytes(16).toString("hex"), adminEmail.toLowerCase(), "Shop administrator", scryptSync(adminPassword, salt, 64).toString("hex"), salt);
  }

  const attempts = new Map();
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
    const { pathname, searchParams } = url;
    const currentUser = getUser(db, request);
    try {
      if (pathname.startsWith("/api/")) {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Referrer-Policy", "same-origin");
        if (request.method === "OPTIONS") {
          response.writeHead(204, {
            "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Idempotency-Key, X-Webhook-Signature",
          });
          response.end();
          return;
        }

        if (request.method === "GET" && pathname === "/api/health") {
          send(response, 200, { ok: true, service: "ice-cream-world-api" });
          return;
        }

        if (request.method === "GET" && pathname === "/api/config") {
          send(response, 200, {
            addons: db.prepare("SELECT id, group_name AS 'group', name, price, grams, allergens FROM addons ORDER BY group_name, price")
              .all()
              .map((addon) => ({ ...addon, allergens: parseJSON(addon.allergens) })),
            promo: { code: "WEEKEND20", minimumTotal: 499, percentOff: 20 },
            fulfillment: {
              demoConfiguration: true,
              serviceabilityEndpoint: "/api/serviceability",
              sameDayCutoff: "15:00 Asia/Kolkata",
              dryIceDisclosure: "Insulated packaging includes dry ice. Do not handle directly.",
            },
          });
          return;
        }

        if (request.method === "GET" && pathname === "/api/flavors") {
          const flavors = db.prepare("SELECT * FROM flavors ORDER BY seasonal DESC, name").all().map(flavorRecord);
          const filters = {
            base: searchParams.get("base"),
            dietary: searchParams.get("dietary"),
            note: searchParams.get("note"),
            category: searchParams.get("category"),
          };
          send(response, 200, flavors.filter((flavor) =>
            (!filters.base || flavor.baseType === filters.base)
            && (!filters.category || flavor.category === filters.category)
            && (!filters.dietary || flavor.dietary.includes(filters.dietary))
            && (!filters.note || flavor.notes.includes(filters.note)),
          ));
          return;
        }

        if (request.method === "GET" && pathname === "/api/drops") {
          send(response, 200, db.prepare("SELECT * FROM flavors WHERE seasonal = 1 ORDER BY name").all().map(flavorRecord));
          return;
        }

        if (request.method === "GET" && pathname === "/api/pairings") {
          const flavorId = Number(searchParams.get("flavorId"));
          const flavor = readFlavor(db, flavorId);
          const all = db.prepare("SELECT * FROM flavors WHERE id != ? AND stock > 0").all(flavorId).map(flavorRecord);
          const matches = all
            .map((candidate) => ({
              flavor: candidate,
              score: candidate.notes.filter((note) => flavor.notes.includes(note)).length
                + (candidate.baseType !== flavor.baseType ? 1 : 0),
            }))
            .sort((left, right) => right.score - left.score)
            .slice(0, 3)
            .map(({ flavor: candidate, score }) => ({
              ...candidate,
              pairingNote: score > 1 ? "A lovely contrast in texture and flavour." : "A gentle match for a balanced scoop.",
            }));
          send(response, 200, { flavor: flavor.name, pairings: matches, sauces: ["Dark chocolate", "Berry compote"] });
          return;
        }

        if (request.method === "POST" && pathname === "/api/quote") {
          const body = await bodyJSON(request);
          send(response, 200, calculateQuote(db, body));
          return;
        }

        if (request.method === "POST" && pathname === "/api/serviceability") {
          const body = await bodyJSON(request);
          send(response, 200, serviceability(db, String(body.postalCode ?? "")));
          return;
        }

        if (request.method === "POST" && pathname === "/api/events/estimate") {
          const body = await bodyJSON(request);
          const guests = Number(body.guests);
          if (!within(guests, 10, 500)) throw new HttpError(400, "Event estimates are for 10–500 guests.");
          const rate = guests >= 100 ? 155 : guests >= 50 ? 170 : 185;
          send(response, 200, {
            guests,
            ratePerGuest: rate,
            total: guests * rate,
            tier: guests >= 100 ? "Gathering" : guests >= 50 ? "Celebration" : "Intimate",
            note: "Estimate only; the events team will confirm menu, delivery, and service details.",
          });
          return;
        }

        if (request.method === "POST" && pathname === "/api/newsletter") {
          const body = await bodyJSON(request);
          const email = String(body.email ?? "").trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
            throw new HttpError(400, "Enter a valid email address.");
          }
          db.prepare("INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)").run(email);
          send(response, 201, { subscribed: true, message: "You’re on the local scoop-shop list. No email campaign is connected." });
          return;
        }

        if (request.method === "GET" && pathname === "/api/club") {
          send(response, 200, {
            plan: { name: "The Pint Club", price: 799, pintsPerMonth: 4, renewal: "monthly" },
            controls: ["skip", "swap", "pause"],
            signedIn: Boolean(currentUser),
            subscription: currentUser
              ? db.prepare(`
                SELECT status, next_pint AS nextPint, next_delivery_date AS nextDeliveryDate
                FROM subscriptions WHERE user_id = ?
              `).get(currentUser.id) ?? null
              : null,
          });
          return;
        }

        if (request.method === "POST" && pathname === "/api/auth/register") {
          const body = await bodyJSON(request);
          const email = String(body.email ?? "").trim().toLowerCase();
          const name = String(body.name ?? "").trim();
          const password = String(body.password ?? "");
          if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
            throw new HttpError(400, "Use a name, valid email, and password with at least 10 characters.");
          }
          const salt = randomBytes(16).toString("hex");
          const id = randomBytes(16).toString("hex");
          try {
            db.prepare("INSERT INTO users (id, email, name, password_hash, salt) VALUES (?, ?, ?, ?, ?)")
              .run(id, email, name, scryptSync(password, salt, 64).toString("hex"), salt);
          } catch (error) {
            if (error.code === "SQLITE_CONSTRAINT_UNIQUE") throw new HttpError(409, "An account with that email already exists.");
            throw error;
          }
          const token = createSession(db, id);
          setSessionCookie(response, token);
          send(response, 201, { user: { id, email, name, role: "customer" } });
          return;
        }

        if (request.method === "POST" && pathname === "/api/auth/login") {
          const remote = request.socket.remoteAddress ?? "unknown";
          const prior = attempts.get(remote);
          if (prior && prior.until > Date.now() && prior.count >= 10) {
            throw new HttpError(429, "Too many sign-in attempts. Try again in a minute.");
          }
          const body = await bodyJSON(request);
          const email = String(body.email ?? "").trim().toLowerCase();
          const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
          const candidate = row
            ? scryptSync(String(body.password ?? ""), row.salt, 64)
            : Buffer.alloc(64);
          const expected = row ? Buffer.from(row.password_hash, "hex") : Buffer.alloc(64);
          const valid = timingSafeEqual(candidate, expected) && Boolean(row);
          if (!valid) {
            const count = prior && prior.until > Date.now() ? prior.count + 1 : 1;
            attempts.set(remote, { count, until: Date.now() + 60_000 });
            throw new HttpError(401, "Email or password is incorrect.");
          }
          attempts.delete(remote);
          const token = createSession(db, row.id);
          setSessionCookie(response, token);
          send(response, 200, { user: { id: row.id, email: row.email, name: row.name, role: row.role } });
          return;
        }

        if (request.method === "POST" && pathname === "/api/auth/logout") {
          const token = cookieValue(request, "icecream_session");
          if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
          response.setHeader("Set-Cookie", "icecream_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
          send(response, 200, { ok: true });
          return;
        }

        if (request.method === "GET" && pathname === "/api/auth/me") {
          send(response, 200, { user: currentUser });
          return;
        }

        if (request.method === "POST" && pathname === "/api/cart/merge") {
          const user = requireUser(currentUser);
          const body = await bodyJSON(request);
          if (!Array.isArray(body.lines) || body.lines.length > 50) throw new HttpError(400, "Invalid cart contents.");
          withTransaction(db, () => {
            for (const line of body.lines) {
              const quantity = Number(line.quantity);
              if (!within(quantity, 1, 20)) throw new HttpError(400, "Invalid cart item.");
              if (Array.isArray(line.flavorIds)) {
                const build = {
                  flavorIds: line.flavorIds,
                  vesselId: line.vesselId,
                  drizzleIds: line.drizzleIds ?? [],
                  toppingIds: line.toppingIds ?? [],
                };
                const quote = calculateQuote(db, build);
                const buildKey = sha256(JSON.stringify(build));
                const existing = db.prepare(`
                  SELECT quantity FROM cart_builds WHERE user_id = ? AND build_key = ?
                `).get(user.id, buildKey);
                if ((existing?.quantity ?? 0) + quantity > 20) {
                  throw new HttpError(400, "A custom build can be added up to 20 times.");
                }
                const counts = new Map();
                for (const flavor of quote.flavors) {
                  counts.set(flavor.id, (counts.get(flavor.id) ?? 0) + 1);
                }
                for (const [flavorId, count] of counts) {
                  assertOrderable(readFlavor(db, flavorId), count * (quantity + (existing?.quantity ?? 0)));
                }
                db.prepare(`
                  INSERT INTO cart_builds
                    (user_id, build_key, build_json, quote_json, quantity)
                  VALUES (?, ?, ?, ?, ?)
                  ON CONFLICT(user_id, build_key) DO UPDATE SET
                    quantity = quantity + excluded.quantity,
                    quote_json = excluded.quote_json,
                    updated_at = CURRENT_TIMESTAMP
                `).run(user.id, buildKey, JSON.stringify(build), JSON.stringify(quote), quantity);
                continue;
              }
              if (!Number.isInteger(line.flavorId)) throw new HttpError(400, "Invalid cart item.");
              const flavor = readFlavor(db, line.flavorId);
              const existing = db.prepare("SELECT quantity FROM carts WHERE user_id = ? AND flavor_id = ?").get(user.id, flavor.id);
              if ((existing?.quantity ?? 0) + quantity > 20) {
                throw new HttpError(400, "A flavor can be added up to 20 times.");
              }
              assertOrderable(flavor, quantity + (existing?.quantity ?? 0));
              db.prepare(`
                INSERT INTO carts (user_id, flavor_id, quantity) VALUES (?, ?, ?)
                ON CONFLICT(user_id, flavor_id) DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = CURRENT_TIMESTAMP
              `).run(user.id, flavor.id, quantity);
            }
          });
          send(response, 200, db.prepare("SELECT flavor_id AS flavorId, quantity FROM carts WHERE user_id = ?").all(user.id));
          return;
        }

        if (request.method === "GET" && pathname === "/api/cart") {
          const user = requireUser(currentUser);
          const lines = db.prepare(`
            SELECT carts.flavor_id AS flavorId, carts.quantity, flavors.*
            FROM carts JOIN flavors ON flavors.id = carts.flavor_id
            WHERE carts.user_id = ? ORDER BY flavors.name
          `).all(user.id);
          const simpleLines = lines.map((line) => ({
            flavor: flavorRecord(line),
            quantity: line.quantity,
          }));
          const builds = db.prepare(`
            SELECT id, build_json, quote_json, quantity
            FROM cart_builds WHERE user_id = ? ORDER BY id
          `).all(user.id).map((line) => ({
            id: -line.id,
            customBuild: parseJSON(line.build_json),
            quote: parseJSON(line.quote_json),
            quantity: line.quantity,
          }));
          send(response, 200, [...simpleLines, ...builds]);
          return;
        }

        if (request.method === "POST" && pathname === "/api/club/control") {
          const user = requireUser(currentUser);
          const body = await bodyJSON(request);
          if (!["start", "skip", "swap", "pause", "resume"].includes(body.action)) {
            throw new HttpError(400, "Choose start, skip, swap, pause, or resume.");
          }
          if (body.action === "swap" && !Number.isInteger(body.flavorId)) throw new HttpError(400, "Choose a flavor to swap in.");
          if (body.action === "swap") assertOrderable(readFlavor(db, body.flavorId), 1);
          const current = db.prepare(`
            SELECT status, next_pint, next_delivery_date FROM subscriptions WHERE user_id = ?
          `).get(user.id);
          const defaultDelivery = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
          const scheduledDate = current?.next_delivery_date || defaultDelivery;
          const nextDeliveryDate = body.action === "skip"
            ? new Date(new Date(`${scheduledDate}T00:00:00Z`).getTime() + 30 * 86_400_000).toISOString().slice(0, 10)
            : scheduledDate;
          const nextPint = body.action === "swap" ? String(body.flavorId) : current?.next_pint ?? "5";
          db.prepare(`
            INSERT INTO subscriptions (user_id, status, next_pint, next_delivery_date)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
              status = excluded.status,
              next_pint = excluded.next_pint,
              next_delivery_date = excluded.next_delivery_date,
              updated_at = CURRENT_TIMESTAMP
          `).run(user.id, body.action === "pause" ? "paused" : "active", nextPint, nextDeliveryDate);
          send(response, 200, { action: body.action, status: body.action === "pause" ? "paused" : "active", nextPint, nextDeliveryDate });
          return;
        }

        if (request.method === "POST" && pathname === "/api/orders") {
          const body = await bodyJSON(request);
          const result = createOrder(db, body, request, currentUser);
          send(response, result.replayed ? 200 : 201, result);
          return;
        }

        if (request.method === "GET" && pathname === "/api/orders") {
          const user = requireUser(currentUser);
          const rows = user.role === "customer"
            ? db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").all(user.id)
            : db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100").all();
          send(response, 200, rows.map((row) => ({
            ...row,
            customer: parseJSON(row.customer_json),
            lines: parseJSON(row.lines_json),
          })));
          return;
        }

        if (request.method === "POST" && pathname === "/api/webhooks/payment") {
          if (!webhookSecret) throw new HttpError(503, "Payment webhook verification is not configured.");
          const chunks = [];
          let size = 0;
          for await (const chunk of request) {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) throw new HttpError(413, "Webhook body is too large.");
            chunks.push(chunk);
          }
          const rawBody = Buffer.concat(chunks);
          const supplied = request.headers["x-webhook-signature"];
          const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
          if (typeof supplied !== "string" || supplied.length !== expected.length
              || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
            throw new HttpError(401, "Invalid webhook signature.");
          }
          let event;
          try {
            event = JSON.parse(rawBody.toString("utf8"));
          } catch {
            throw new HttpError(400, "Webhook body must be valid JSON.");
          }
          if (typeof event.id !== "string" || typeof event.orderId !== "string"
              || !["paid", "failed"].includes(event.status)) {
            throw new HttpError(400, "Unsupported payment event.");
          }
          const applied = withTransaction(db, () => {
            const inserted = db.prepare("INSERT OR IGNORE INTO webhook_events (event_id) VALUES (?)").run(event.id);
            if (Number(inserted.changes) === 0) return false;
            const result = db.prepare("UPDATE orders SET status = ? WHERE id = ? AND status = 'pending_payment'")
              .run(event.status, event.orderId);
            if (Number(result.changes) === 0) throw new HttpError(404, "Pending order not found.");
            if (event.status === "failed") {
              const order = db.prepare("SELECT lines_json FROM orders WHERE id = ?").get(event.orderId);
              for (const line of parseJSON(order.lines_json)) {
                if (line.kind === "sundae") {
                  const counts = new Map();
                  for (const flavor of line.quote.flavors) {
                    counts.set(flavor.id, (counts.get(flavor.id) ?? 0) + line.quantity);
                  }
                  for (const [flavorId, quantity] of counts) {
                    db.prepare("UPDATE flavors SET stock = stock + ? WHERE id = ?").run(quantity, flavorId);
                  }
                } else {
                  db.prepare("UPDATE flavors SET stock = stock + ? WHERE id = ?")
                    .run(line.quantity, line.flavor.id);
                }
              }
            }
            return true;
          });
          send(response, 200, { received: true, applied });
          return;
        }

        if (pathname.startsWith("/api/admin/")) {
          const staff = requireStaff(currentUser);
          if (request.method === "GET" && pathname === "/api/admin/flavors") {
            send(response, 200, db.prepare("SELECT * FROM flavors ORDER BY name").all().map(flavorRecord));
            return;
          }
          if (request.method === "PATCH" && /^\/api\/admin\/flavors\/\d+$/.test(pathname)) {
            const id = Number(pathname.split("/").at(-1));
            const body = await bodyJSON(request);
            const current = readFlavor(db, id);
            const stock = body.stock === undefined ? current.stock : Number(body.stock);
            const availability = body.availability ?? current.status;
            if (!within(stock, 0, 10_000) || !["available", "low_stock", "seasonal_pause"].includes(availability)) {
              throw new HttpError(400, "Availability or stock value is invalid.");
            }
            if (availability !== "seasonal_pause" && stock === 0) throw new HttpError(400, "Orderable flavors need positive stock.");
            db.prepare("UPDATE flavors SET stock = ?, availability = ? WHERE id = ?")
              .run(stock, availability, id);
            send(response, 200, { ...readFlavor(db, id), updatedBy: staff.email });
            return;
          }
          if (request.method === "GET" && pathname === "/api/admin/promotions") {
            send(response, 200, db.prepare("SELECT code, description, percent_off AS percentOff, minimum_total AS minimumTotal, enabled FROM promos ORDER BY code").all());
            return;
          }
          if (request.method === "POST" && pathname === "/api/admin/promotions") {
            const body = await bodyJSON(request);
            const code = String(body.code ?? "").trim().toUpperCase();
            const percentOff = Number(body.percentOff);
            const minimumTotal = Number(body.minimumTotal ?? 0);
            if (!/^[A-Z0-9_-]{3,24}$/.test(code) || !within(percentOff, 1, 80) || !within(minimumTotal, 0, 100_000)) {
              throw new HttpError(400, "Provide a valid code, 1–80% discount, and minimum order value.");
            }
            db.prepare(`
              INSERT INTO promos (code, description, percent_off, minimum_total, enabled)
              VALUES (?, ?, ?, ?, 1)
              ON CONFLICT(code) DO UPDATE SET
                description = excluded.description,
                percent_off = excluded.percent_off,
                minimum_total = excluded.minimum_total,
                enabled = 1
            `).run(code, String(body.description ?? `${percentOff}% off`), percentOff, minimumTotal);
            send(response, 201, { code, percentOff, minimumTotal, enabled: true });
            return;
          }
          const promotionMatch = pathname.match(/^\/api\/admin\/promotions\/([A-Z0-9_-]+)$/i);
          if (request.method === "PATCH" && promotionMatch) {
            const body = await bodyJSON(request);
            if (typeof body.enabled !== "boolean") throw new HttpError(400, "Promotion enabled must be true or false.");
            const code = promotionMatch[1].toUpperCase();
            const result = db.prepare("UPDATE promos SET enabled = ? WHERE code = ?").run(body.enabled ? 1 : 0, code);
            if (Number(result.changes) === 0) throw new HttpError(404, "Promotion code not found.");
            send(response, 200, { code, enabled: body.enabled });
            return;
          }
          const ticketMatch = pathname.match(/^\/api\/admin\/orders\/([a-f0-9]+)\/ticket$/);
          if (request.method === "GET" && ticketMatch) {
            const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(ticketMatch[1]);
            if (!order) throw new HttpError(404, "Order not found.");
            send(response, 200, {
              orderId: order.id,
              status: order.status,
              postalCode: order.postal_code,
              deliveryDate: order.delivery_date,
              deliverySlot: order.delivery_slot,
              customer: parseJSON(order.customer_json),
              lines: parseJSON(order.lines_json),
              kitchenNotes: "Keep frozen; separate allergy-sensitive items and include dry-ice handling card.",
              generatedFor: staff.email,
            });
            return;
          }
          throw new HttpError(404, "Admin route not found.");
        }

        throw new HttpError(404, "API route not found.");
      }

      if (request.method === "GET" && staticResponse(response, pathname)) return;
      send(response, 404, { error: "Not found." });
    } catch (error) {
      if (!(error instanceof HttpError)) {
        console.error("API request failed:", error);
      }
      const status = error instanceof HttpError ? error.status : 500;
      send(response, status, { error: status === 500 ? "The request could not be completed." : error.message });
    }
  });

  server.database = db;
  return server;
}
