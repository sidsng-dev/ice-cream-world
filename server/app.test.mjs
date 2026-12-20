import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { createApiServer } from "./app.mjs";

const temporaryDirectories = [];
after(() => {
  for (const directory of temporaryDirectories) {
    rmSync(directory, { recursive: true, force: true });
  }
});

async function createHarness(options = {}) {
  const directory = mkdtempSync(join(tmpdir(), "ice-cream-world-"));
  temporaryDirectories.push(directory);
  const server = createApiServer({
    databasePath: join(directory, "test.sqlite"),
    ...options,
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    baseUrl,
    close: async () => {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
      server.database.close();
    },
  };
}

async function jsonRequest(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  return { response, body: await response.json() };
}

test("flavor filters and quote use server-side prices, weights, and allergens", async () => {
  const api = await createHarness();
  try {
    const vegan = await jsonRequest(api.baseUrl, "/api/flavors?dietary=vegan");
    assert.equal(vegan.body.length, 1);
    assert.equal(vegan.body[0].name, "Alphonso Mango Sorbet");

    const quote = await jsonRequest(api.baseUrl, "/api/quote", {
      method: "POST",
      body: JSON.stringify({
        flavorIds: [1, 2, 3, 4],
        vesselId: "pint",
        promoCode: "WEEKEND20",
      }),
    });
    assert.equal(quote.body.basePrice, 470);
    assert.equal(quote.body.addonsTotal, 70);
    assert.equal(quote.body.subtotal, 540);
    assert.equal(quote.body.promoDiscount, 108);
    assert.equal(quote.body.itemTotal, 432);
    assert.equal(quote.body.weightGrams, 356);
    assert.ok(quote.body.allergens.includes("milk"));
  } finally {
    await api.close();
  }
});

test("newsletter signups validate and deduplicate email addresses", async () => {
  const api = await createHarness();
  try {
    const first = await jsonRequest(api.baseUrl, "/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: " SCOOP@example.com " }),
    });
    const duplicate = await jsonRequest(api.baseUrl, "/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: "scoop@example.com" }),
    });
    assert.equal(first.response.status, 201);
    assert.equal(duplicate.body.subscribed, true);

    const invalid = await jsonRequest(api.baseUrl, "/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: "not-an-email" }),
    });
    assert.equal(invalid.response.status, 400);
  } finally {
    await api.close();
  }
});

test("serviceability exposes demo PIN configuration, cutoff, slots, and dry-ice disclosure", async () => {
  const api = await createHarness();
  try {
    const valid = await jsonRequest(api.baseUrl, "/api/serviceability", {
      method: "POST",
      body: JSON.stringify({ postalCode: "700091" }),
    });
    assert.equal(valid.body.serviceable, true);
    assert.equal(valid.body.demoConfiguration, true);
    assert.equal(valid.body.cutoffTime, "15:00 Asia/Kolkata");
    assert.ok(valid.body.slots.length > 0);
    assert.match(valid.body.dryIceDisclosure, /Do not handle/);

    const invalid = await jsonRequest(api.baseUrl, "/api/serviceability", {
      method: "POST",
      body: JSON.stringify({ postalCode: "000000" }),
    });
    assert.equal(invalid.body.serviceable, false);
  } finally {
    await api.close();
  }
});

test("orders require an idempotency key and replay without reserving stock twice", async () => {
  const api = await createHarness();
  const order = {
    customer: { name: "Test Guest", email: "guest@example.com" },
    postalCode: "700091",
    deliverySlot: "16:00–18:00",
    lines: [{ flavorId: 2, quantity: 2 }],
  };
  try {
    const created = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "guest-order-0001" },
      body: JSON.stringify(order),
    });
    assert.equal(created.response.status, 201);
    assert.equal(created.body.order.status, "pending_payment");
    assert.equal(created.body.order.total, 269);

    const replay = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "guest-order-0001" },
      body: JSON.stringify(order),
    });
    assert.equal(replay.response.status, 200);
    assert.equal(replay.body.replayed, true);
    assert.equal(replay.body.order.id, created.body.order.id);

    const reused = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "guest-order-0001" },
      body: JSON.stringify({ ...order, postalCode: "700064" }),
    });
    assert.equal(reused.response.status, 409);

    const missingKey = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      body: JSON.stringify(order),
    });
    assert.equal(missingKey.response.status, 400);
  } finally {
    await api.close();
  }
});

test("delivery slots reserve capacity and guest cart merges into an account", async () => {
  const api = await createHarness();
  try {
    const registration = await jsonRequest(api.baseUrl, "/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Guest Customer",
        email: "cart@example.com",
        password: "a-secure-demo-password",
      }),
    });
    assert.equal(registration.response.status, 201);
    const cookie = registration.response.headers.get("set-cookie").split(";")[0];
    const merged = await jsonRequest(api.baseUrl, "/api/cart/merge", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({ lines: [{ flavorId: 2, quantity: 2 }] }),
    });
    assert.equal(merged.response.status, 200);
    const accountCart = await jsonRequest(api.baseUrl, "/api/cart", {
      headers: { Cookie: cookie },
    });
    assert.equal(accountCart.body.length, 1);
    assert.equal(accountCart.body[0].flavor.id, 2);
    assert.equal(accountCart.body[0].quantity, 2);

    const mergedBuild = await jsonRequest(api.baseUrl, "/api/cart/merge", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({
        lines: [{
          flavorIds: [1, 2],
          vesselId: "pint",
          drizzleIds: ["berry-compote"],
          toppingIds: [],
          quantity: 1,
        }],
      }),
    });
    assert.equal(mergedBuild.response.status, 200);
    const cartWithBuild = await jsonRequest(api.baseUrl, "/api/cart", {
      headers: { Cookie: cookie },
    });
    assert.equal(cartWithBuild.body.length, 2);
    assert.equal(cartWithBuild.body[1].quote.itemTotal, 320);

    const membership = await jsonRequest(api.baseUrl, "/api/club/control", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({ action: "start" }),
    });
    assert.equal(membership.body.status, "active");
    const skipped = await jsonRequest(api.baseUrl, "/api/club/control", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({ action: "skip" }),
    });
    assert.notEqual(skipped.body.nextDeliveryDate, membership.body.nextDeliveryDate);
    const paused = await jsonRequest(api.baseUrl, "/api/club/control", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({ action: "pause" }),
    });
    assert.equal(paused.body.status, "paused");

    const order = {
      customer: { name: "Guest", email: "guest@example.com" },
      postalCode: "700091",
      deliverySlot: "20:00–22:00",
      lines: [{ flavorId: 5 }],
    };
    for (let index = 0; index < 8; index += 1) {
      const booked = await jsonRequest(api.baseUrl, "/api/orders", {
        method: "POST",
        headers: { "Idempotency-Key": `slot-reservation-${index}` },
        body: JSON.stringify(order),
      });
      assert.equal(booked.response.status, 201);
    }
    const full = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "slot-reservation-overflow" },
      body: JSON.stringify(order),
    });
    assert.equal(full.response.status, 409);
  } finally {
    await api.close();
  }
});

test("order-level promotions are not applied a second time to custom builds", async () => {
  const api = await createHarness();
  try {
    const response = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "custom-build-0001" },
      body: JSON.stringify({
        customer: { name: "Test Guest", email: "guest@example.com" },
        postalCode: "700091",
        deliverySlot: "16:00–18:00",
        lines: [{
          flavorIds: [1, 2, 3, 4],
          vesselId: "cone",
          drizzleIds: [],
          toppingIds: [],
          promoCode: "WEEKEND20",
        }],
      }),
    });
    assert.equal(response.response.status, 201);
    assert.equal(response.body.order.subtotal, 500);
    assert.equal(response.body.order.promoDiscount, 0);
    assert.equal(response.body.order.total, 500);
  } finally {
    await api.close();
  }
});

test("account sessions protect admin operations and staff can update stock", async () => {
  const api = await createHarness({
    adminEmail: "owner@example.com",
    adminPassword: "test-password-for-admin",
  });
  try {
    const denied = await jsonRequest(api.baseUrl, "/api/admin/flavors");
    assert.equal(denied.response.status, 401);

    const login = await fetch(`${api.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "owner@example.com", password: "test-password-for-admin" }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];

    const updated = await jsonRequest(api.baseUrl, "/api/admin/flavors/7", {
      method: "PATCH",
      headers: { Cookie: cookie },
      body: JSON.stringify({ availability: "low_stock", stock: 5 }),
    });
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.status, "low_stock");
    assert.equal(updated.body.stock, 5);
    const paused = await jsonRequest(api.baseUrl, "/api/admin/flavors/7", {
      method: "PATCH",
      headers: { Cookie: cookie },
      body: JSON.stringify({ availability: "seasonal_pause", stock: 5 }),
    });
    assert.equal(paused.body.status, "seasonal_pause");
    assert.equal(paused.body.stock, 5);
    const promotion = await jsonRequest(api.baseUrl, "/api/admin/promotions", {
      method: "POST",
      headers: { Cookie: cookie },
      body: JSON.stringify({ code: "TEST10", percentOff: 10, minimumTotal: 100 }),
    });
    assert.equal(promotion.response.status, 201);
    const disabledPromotion = await jsonRequest(api.baseUrl, "/api/admin/promotions/TEST10", {
      method: "PATCH",
      headers: { Cookie: cookie },
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(disabledPromotion.body.enabled, false);
  } finally {
    await api.close();
  }
});

test("payment webhooks verify signatures and ignore duplicate event IDs", async () => {
  const secret = "local-webhook-test-secret";
  const api = await createHarness({ webhookSecret: secret });
  try {
    const orderResponse = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "guest-order-paid-01" },
      body: JSON.stringify({
        customer: { name: "Test Guest", email: "guest@example.com" },
        postalCode: "700091",
        deliverySlot: "18:00–20:00",
        lines: [{ flavorId: 5, quantity: 1 }],
      }),
    });
    const event = JSON.stringify({
      id: "payment-event-001",
      orderId: orderResponse.body.order.id,
      status: "paid",
    });
    const signature = createHmac("sha256", secret).update(event).digest("hex");
    const sendWebhook = () => jsonRequest(api.baseUrl, "/api/webhooks/payment", {
      method: "POST",
      headers: { "X-Webhook-Signature": signature },
      body: event,
    });

    const first = await sendWebhook();
    const duplicate = await sendWebhook();
    assert.equal(first.body.applied, true);
    assert.equal(duplicate.body.applied, false);

    const invalid = await jsonRequest(api.baseUrl, "/api/webhooks/payment", {
      method: "POST",
      headers: { "X-Webhook-Signature": "invalid" },
      body: event,
    });
    assert.equal(invalid.response.status, 401);
  } finally {
    await api.close();
  }
});

test("failed payment releases reserved flavor stock once", async () => {
  const secret = "local-webhook-test-secret";
  const api = await createHarness({ webhookSecret: secret });
  try {
    const created = await jsonRequest(api.baseUrl, "/api/orders", {
      method: "POST",
      headers: { "Idempotency-Key": "guest-order-failed-01" },
      body: JSON.stringify({
        customer: { name: "Test Guest", email: "guest@example.com" },
        postalCode: "700091",
        deliverySlot: "18:00–20:00",
        lines: [{ flavorId: 5, quantity: 2 }],
      }),
    });
    const event = JSON.stringify({
      id: "payment-event-failed-001",
      orderId: created.body.order.id,
      status: "failed",
    });
    const signature = createHmac("sha256", secret).update(event).digest("hex");
    const sendWebhook = () => jsonRequest(api.baseUrl, "/api/webhooks/payment", {
      method: "POST",
      headers: { "X-Webhook-Signature": signature },
      body: event,
    });

    const afterReservation = await jsonRequest(api.baseUrl, "/api/flavors");
    assert.equal(afterReservation.body.find((flavor) => flavor.id === 5).stock, 38);
    assert.equal((await sendWebhook()).body.applied, true);
    assert.equal((await sendWebhook()).body.applied, false);
    const afterFailure = await jsonRequest(api.baseUrl, "/api/flavors");
    assert.equal(afterFailure.body.find((flavor) => flavor.id === 5).stock, 40);
  } finally {
    await api.close();
  }
});
