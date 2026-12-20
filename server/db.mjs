import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

const flavors = [
  {
    id: 1,
    slug: "belgian-chocolate",
    name: "Belgian Chocolate",
    category: "Chocolate",
    description: "Dark chocolate, slowly churned with a little sea salt.",
    tastingNotes: "Cocoa nib · malt · sea salt",
    notes: ["rich", "toasty"],
    baseType: "custard",
    dietary: [],
    allergens: ["milk", "soy"],
    price: 120,
    grams: 82,
    stock: 32,
    image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 2,
    slug: "strawberry-cream",
    name: "Strawberry & Cream",
    category: "Fruit",
    description: "Market strawberries, cultured cream, and a bright finish.",
    tastingNotes: "Wild strawberry · cream · lemon",
    notes: ["bright", "fruity"],
    baseType: "custard",
    dietary: ["nut-free"],
    allergens: ["milk"],
    price: 110,
    grams: 80,
    stock: 24,
    image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 3,
    slug: "mango-sorbet",
    name: "Alphonso Mango Sorbet",
    category: "Fruit",
    description: "Peak-season Alphonso mango, with nothing to soften its edges.",
    tastingNotes: "Alphonso · lime · ripe peach",
    notes: ["bright", "tropical"],
    baseType: "sorbet",
    dietary: ["vegan", "nut-free", "dairy-free"],
    allergens: [],
    price: 115,
    grams: 78,
    stock: 18,
    image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 4,
    slug: "cookies-cream",
    name: "Cookies & Cream",
    category: "Classic",
    description: "Vanilla custard folded through with dark cocoa biscuits.",
    tastingNotes: "Vanilla bean · cocoa · brown sugar",
    notes: ["comforting", "toasty"],
    baseType: "custard",
    dietary: [],
    allergens: ["milk", "wheat", "soy"],
    price: 125,
    grams: 84,
    stock: 26,
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 5,
    slug: "vanilla-bean",
    name: "Madagascar Vanilla",
    category: "Classic",
    description: "A slow-made vanilla custard with a clean, lingering finish.",
    tastingNotes: "Vanilla bean · cream · warm spice",
    notes: ["comforting", "delicate"],
    baseType: "custard",
    dietary: ["nut-free"],
    allergens: ["milk"],
    price: 100,
    grams: 80,
    stock: 40,
    image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 6,
    slug: "butterscotch-crunch",
    name: "Brown Butter & Jaggery",
    category: "Small batch",
    description: "Nutty brown butter and local jaggery, in a short seasonal run.",
    tastingNotes: "Brown butter · jaggery · praline",
    notes: ["toasty", "comforting"],
    baseType: "gelato",
    dietary: [],
    allergens: ["milk", "tree nuts"],
    price: 130,
    grams: 84,
    stock: 7,
    image: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 7,
    slug: "blueberry-cheesecake",
    name: "Blueberry Cheesecake",
    category: "Small batch",
    description: "Cream cheese gelato ribboned with slow-cooked blueberry.",
    tastingNotes: "Blueberry · cheesecake · oat crumb",
    notes: ["bright", "comforting"],
    baseType: "gelato",
    dietary: ["nut-free"],
    allergens: ["milk", "wheat"],
    price: 145,
    grams: 86,
    stock: 0,
    image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?fit=crop&w=1000&q=85&fm=webp",
  },
  {
    id: 8,
    slug: "mint-chocolate",
    name: "Garden Mint Chocolate",
    category: "Chocolate",
    description: "Fresh mint leaves steeped in cream, finished with chocolate.",
    tastingNotes: "Garden mint · dark chocolate · cream",
    notes: ["fresh", "cool"],
    baseType: "gelato",
    dietary: ["nut-free"],
    allergens: ["milk", "soy"],
    price: 135,
    grams: 82,
    stock: 15,
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?fit=crop&w=1000&q=85&fm=webp",
  },
];

const addOns = [
  { id: "cup", group: "vessel", name: "Compostable cup", price: 20, grams: 8, allergens: [] },
  { id: "cone", group: "vessel", name: "Waffle cone", price: 30, grams: 16, allergens: ["wheat", "milk"] },
  { id: "pint", group: "vessel", name: "Take-home pint", price: 70, grams: 32, allergens: [] },
  { id: "dark-chocolate", group: "drizzle", name: "Dark chocolate", price: 20, grams: 18, allergens: ["milk", "soy"] },
  { id: "berry-compote", group: "drizzle", name: "Berry compote", price: 20, grams: 20, allergens: [] },
  { id: "salted-caramel", group: "drizzle", name: "Salted caramel", price: 20, grams: 18, allergens: ["milk"] },
  { id: "pistachio", group: "topping", name: "Roasted pistachio", price: 25, grams: 12, allergens: ["tree nuts"] },
  { id: "almond", group: "topping", name: "Toasted almond", price: 25, grams: 12, allergens: ["tree nuts"] },
  { id: "cookie-crumb", group: "topping", name: "Cookie crumb", price: 20, grams: 14, allergens: ["wheat", "milk", "soy"] },
  { id: "cocoa-nib", group: "topping", name: "Cocoa nib", price: 20, grams: 10, allergens: [] },
];

export function createDatabase(databasePath = process.env.ICE_CREAM_DB ?? resolve(ROOT, "data/ice-cream.sqlite")) {
  const resolvedPath = resolve(databasePath);
  mkdirSync(dirname(resolvedPath), { recursive: true });
  const db = new DatabaseSync(resolvedPath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS flavors (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      tasting_notes TEXT NOT NULL,
      notes TEXT NOT NULL,
      base_type TEXT NOT NULL,
      dietary TEXT NOT NULL,
      allergens TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      grams INTEGER NOT NULL CHECK (grams > 0),
      stock INTEGER NOT NULL CHECK (stock >= 0),
      image TEXT NOT NULL,
      seasonal INTEGER NOT NULL DEFAULT 0,
      availability TEXT NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'low_stock', 'seasonal_pause'))
    );
    CREATE TABLE IF NOT EXISTS addons (
      id TEXT PRIMARY KEY,
      group_name TEXT NOT NULL,
      name TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      grams INTEGER NOT NULL CHECK (grams >= 0),
      allergens TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS promos (
      code TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      percent_off INTEGER NOT NULL CHECK (percent_off BETWEEN 0 AND 100),
      minimum_total INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS postal_codes (
      code TEXT PRIMARY KEY,
      zone TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS carts (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      flavor_id INTEGER NOT NULL REFERENCES flavors(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, flavor_id)
    );
    CREATE TABLE IF NOT EXISTS cart_builds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      build_key TEXT NOT NULL,
      build_json TEXT NOT NULL,
      quote_json TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, build_key)
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT NOT NULL UNIQUE,
      request_hash TEXT NOT NULL,
      user_id TEXT REFERENCES users(id),
      status TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      promo_discount INTEGER NOT NULL,
      delivery_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      postal_code TEXT NOT NULL,
      delivery_date TEXT NOT NULL DEFAULT '',
      delivery_slot TEXT NOT NULL,
      customer_json TEXT NOT NULL,
      lines_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS webhook_events (
      event_id TEXT PRIMARY KEY,
      received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
      next_pint TEXT NOT NULL DEFAULT '5',
      next_delivery_date TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  const flavorColumns = db.prepare("PRAGMA table_info(flavors)").all();
  if (!flavorColumns.some((column) => column.name === "availability")) {
    db.exec("ALTER TABLE flavors ADD COLUMN availability TEXT NOT NULL DEFAULT 'available'");
    db.exec(`
      UPDATE flavors
      SET availability = CASE
        WHEN stock = 0 THEN 'seasonal_pause'
        WHEN stock <= 8 THEN 'low_stock'
        ELSE 'available'
      END
    `);
  }
  const orderColumns = db.prepare("PRAGMA table_info(orders)").all();
  if (!orderColumns.some((column) => column.name === "delivery_date")) {
    db.exec("ALTER TABLE orders ADD COLUMN delivery_date TEXT NOT NULL DEFAULT ''");
  }
  const subscriptionColumns = db.prepare("PRAGMA table_info(subscriptions)").all();
  if (!subscriptionColumns.some((column) => column.name === "next_delivery_date")) {
    db.exec("ALTER TABLE subscriptions ADD COLUMN next_delivery_date TEXT NOT NULL DEFAULT ''");
  }

  const insertFlavor = db.prepare(`
    INSERT OR IGNORE INTO flavors
      (id, slug, name, category, description, tasting_notes, notes, base_type, dietary, allergens, price, grams, stock, image, seasonal, availability)
    VALUES
      (@id, @slug, @name, @category, @description, @tastingNotes, @notes, @baseType, @dietary, @allergens, @price, @grams, @stock, @image, @seasonal, @availability)
  `);
  for (const flavor of flavors) {
    insertFlavor.run({
      ...flavor,
      notes: JSON.stringify(flavor.notes),
      dietary: JSON.stringify(flavor.dietary),
      allergens: JSON.stringify(flavor.allergens),
      seasonal: flavor.category === "Small batch" ? 1 : 0,
      availability: flavor.stock === 0 ? "seasonal_pause" : flavor.stock <= 8 ? "low_stock" : "available",
    });
  }

  const insertAddon = db.prepare(`
    INSERT OR IGNORE INTO addons (id, group_name, name, price, grams, allergens)
    VALUES (@id, @group, @name, @price, @grams, @allergens)
  `);
  for (const addon of addOns) {
    insertAddon.run({ ...addon, allergens: JSON.stringify(addon.allergens) });
  }

  db.prepare(`
    INSERT OR IGNORE INTO promos (code, description, percent_off, minimum_total, enabled)
    VALUES ('WEEKEND20', '20% off orders of ₹499 or more', 20, 499, 1)
  `).run();

  const insertPostal = db.prepare(`
    INSERT OR IGNORE INTO postal_codes (code, zone, enabled) VALUES (?, ?, 1)
  `);
  for (const code of ["700091", "700064", "700156", "700102", "700107"]) {
    insertPostal.run(code, "Kolkata demo zone");
  }

  return db;
}

export function flavorRecord(row) {
  return {
    ...row,
    tastingNotes: row.tasting_notes,
    baseType: row.base_type,
    notes: JSON.parse(row.notes),
    dietary: JSON.parse(row.dietary),
    allergens: JSON.parse(row.allergens),
    status: row.availability ?? (row.stock === 0 ? "seasonal_pause" : row.stock <= 8 ? "low_stock" : "available"),
  };
}
