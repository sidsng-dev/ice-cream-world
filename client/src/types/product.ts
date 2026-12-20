export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  rating: number;
  image: string;
  isPopular?: boolean;
  tastingNotes?: string;
  baseType?: string;
  dietary?: string[];
  allergens?: string[];
  stock?: number;
  status?: "available" | "low_stock" | "seasonal_pause";
}