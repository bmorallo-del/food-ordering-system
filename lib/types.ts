// lib/types.ts
export interface Customer {
  customer_id: number;
  customer_name: string;
  customer_email: string;
  contact_number?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  contact_number: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface FoodItem {
  food_id: number;
  food_name: string;
  price: number;
  category: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItemInput {
  food_id: number;
  quantity: number;
  price_at_purchase?: number;
}

export interface OrderItem extends OrderItemInput {
  order_item_id: number;
  order_id: number;
  price_at_purchase: number;
  food_name?: string;
}

export interface Order {
  order_id: number;
  customer_id: number;
  customer_name?: string;
  total_amount: number;
  created_at?: string;
  updated_at?: string;
  items?: OrderItem[];
}

export interface Delivery {
  delivery_id: number;
  food_id: number;
  supplier_id: number;
  food_name?: string;
  supplier_name?: string;
  quantity_delivered: number;
  cost_per_product: number;
  created_at?: string;
  updated_at?: string;
}

export type DashboardTab =
  | "overview"
  | "menu"
  | "supply"
  | "orders"
  | "customers"
  | "line-items"
  | "catalog";