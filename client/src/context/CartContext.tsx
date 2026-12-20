import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Product } from "../types/product";
import { apiRequest, flavorToProduct, type Flavor, type Quote } from "../lib/api";
import { CartContext, type CartItem, type CustomBuild } from "./CartStore";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isCustomBuild = (value: unknown): value is CustomBuild =>
  isRecord(value)
  && Array.isArray(value.flavorIds)
  && value.flavorIds.every((id) => typeof id === "number" && Number.isInteger(id))
  && typeof value.vesselId === "string"
  && isStringArray(value.drizzleIds)
  && isStringArray(value.toppingIds);

function readStoredCart(): CartItem[] {
  const stored = localStorage.getItem("ice-cream-world-cart");
  if (!stored) return [];
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) throw new Error("Saved shopping cart data is invalid.");

  return parsed.map((value): CartItem => {
    if (!isRecord(value) || !isRecord(value.product)) {
      throw new Error("Saved shopping cart item is invalid.");
    }
    const product = value.product;
    if (typeof product.id !== "number"
        || typeof product.name !== "string"
        || typeof product.category !== "string"
        || typeof product.description !== "string"
        || typeof product.price !== "number"
        || typeof product.rating !== "number"
        || typeof product.image !== "string"
        || typeof value.quantity !== "number"
        || !Number.isInteger(value.quantity)
        || value.quantity < 1
        || value.quantity > 20) {
      throw new Error("Saved shopping cart item is invalid.");
    }
    if (value.customBuild !== undefined && !isCustomBuild(value.customBuild)) {
      throw new Error("Saved custom build is invalid.");
    }
    return {
      product: {
        id: product.id,
        name: product.name,
        category: product.category,
        description: product.description,
        price: product.price,
        rating: product.rating,
        image: product.image,
        ...(typeof product.isPopular === "boolean" ? { isPopular: product.isPopular } : {}),
        ...(typeof product.tastingNotes === "string" ? { tastingNotes: product.tastingNotes } : {}),
        ...(typeof product.baseType === "string" ? { baseType: product.baseType } : {}),
        ...(isStringArray(product.dietary) ? { dietary: product.dietary } : {}),
        ...(isStringArray(product.allergens) ? { allergens: product.allergens } : {}),
        ...(typeof product.stock === "number" ? { stock: product.stock } : {}),
        ...(product.status === "available" || product.status === "low_stock" || product.status === "seasonal_pause"
          ? { status: product.status }
          : {}),
      },
      quantity: value.quantity,
      ...(isCustomBuild(value.customBuild) ? { customBuild: value.customBuild } : {}),
    };
  });
}

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({
  children,
}: CartProviderProps) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(readStoredCart);

  useEffect(() => {
    localStorage.setItem("ice-cream-world-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (
    product: Product,
    quantity: number = 1
  ) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(20, item.quantity + quantity),
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          product,
          quantity: Math.min(20, quantity),
        },
      ];
    });
  };

  const addCustomBuild = (
    build: CustomBuild,
    quote: { itemTotal: number; flavors: Flavor[]; allergens: string[] },
  ) => {
    const id = -Number.parseInt(crypto.randomUUID().replaceAll("-", "").slice(0, 12), 16);
    const firstFlavor = quote.flavors[0];
    setCartItems((currentItems) => [
      ...currentItems,
      {
        product: {
          id,
          name: `${quote.flavors.map((flavor) => flavor.name).join(" + ")} sundae`,
          category: "Custom build",
          description: `Built with ${quote.flavors.length} scoop${quote.flavors.length === 1 ? "" : "s"}.`,
          price: quote.itemTotal,
          rating: 5,
          image: firstFlavor.image,
          allergens: quote.allergens,
          tastingNotes: quote.flavors.map((flavor) => flavor.tastingNotes).join(" · "),
        },
        quantity: 1,
        customBuild: build,
      },
    ]);
  };

  const removeFromCart = (productId: number) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.id !== productId
      )
    );
  };

  const updateQuantity = (
    productId: number,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity: Math.min(20, quantity),
            }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const mergeGuestCart = async (userId: string) => {
    const storedOwner = localStorage.getItem("ice-cream-world-cart-owner");
    if (storedOwner !== userId && cartItems.length > 0) {
      await apiRequest("/api/cart/merge", {
        method: "POST",
        body: JSON.stringify({
          lines: cartItems.map(({ product, quantity, customBuild }) => customBuild
            ? { ...customBuild, quantity }
            : { flavorId: product.id, quantity }),
        }),
      });
    }
    const accountLines = await apiRequest<{
      id?: number;
      flavor?: Flavor;
      customBuild?: CustomBuild;
      quote?: Quote;
      quantity: number;
    }[]>("/api/cart");
    const accountItems = accountLines.map((line): CartItem => {
      if (line.flavor) {
        return { product: flavorToProduct(line.flavor), quantity: line.quantity };
      }
      if (!line.customBuild || !line.quote || line.id === undefined || line.quote.flavors.length === 0) {
        throw new Error("The saved cart contains an invalid item.");
      }
      const firstFlavor = line.quote.flavors[0];
      return {
        product: {
          id: line.id,
          name: `${line.quote.flavors.map((flavor) => flavor.name).join(" + ")} sundae`,
          category: "Custom build",
          description: `Built with ${line.quote.flavors.length} scoop${line.quote.flavors.length === 1 ? "" : "s"}.`,
          price: line.quote.itemTotal,
          rating: 5,
          image: firstFlavor.image,
          allergens: line.quote.allergens,
          tastingNotes: line.quote.flavors.map((flavor) => flavor.tastingNotes).join(" · "),
        },
        quantity: line.quantity,
        customBuild: line.customBuild,
      };
    });
    localStorage.setItem("ice-cream-world-cart-owner", userId);
    setCartItems(accountItems);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        addCustomBuild,
        removeFromCart,
        updateQuantity,
        clearCart,
        mergeGuestCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};