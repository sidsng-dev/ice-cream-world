import { createContext } from "react";
import type { Flavor } from "../lib/api";
import type { Product } from "../types/product";

export interface CustomBuild {
  flavorIds: number[];
  vesselId: string;
  drizzleIds: string[];
  toppingIds: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  customBuild?: CustomBuild;
}

export interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  addCustomBuild: (build: CustomBuild, quote: {
    itemTotal: number;
    flavors: Flavor[];
    allergens: string[];
  }) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  mergeGuestCart: (userId: string) => Promise<void>;
  cartCount: number;
  cartTotal: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);
