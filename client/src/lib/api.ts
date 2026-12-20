import type { Product } from "../types/product";

export interface Flavor extends Product {
  slug: string;
  tastingNotes: string;
  notes: string[];
  baseType: string;
  dietary: string[];
  allergens: string[];
  grams: number;
  stock: number;
  status: "available" | "low_stock" | "seasonal_pause";
}

export interface Addon {
  id: string;
  group: "vessel" | "drizzle" | "topping";
  name: string;
  price: number;
  grams: number;
  allergens: string[];
}

export interface Quote {
  flavors: Flavor[];
  addOns: Addon[];
  basePrice: number;
  addonsTotal: number;
  subtotal: number;
  promoCode: string | null;
  promoDiscount: number;
  itemTotal: number;
  weightGrams: number;
  allergens: string[];
  warnings: string[];
}

export async function apiRequest<T extends object>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const result = (await response.json()) as T | { error?: string };
  if (!response.ok) {
    const message = "error" in result && result.error
      ? result.error
      : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return result as T;
}

export function flavorToProduct(flavor: Flavor): Product {
  return {
    id: flavor.id,
    name: flavor.name,
    category: flavor.category,
    description: flavor.description,
    price: flavor.price,
    rating: 4.9,
    image: flavor.image,
    isPopular: flavor.status === "low_stock",
    tastingNotes: flavor.tastingNotes,
    baseType: flavor.baseType,
    dietary: flavor.dietary,
    allergens: flavor.allergens,
    stock: flavor.stock,
    status: flavor.status,
  };
}
