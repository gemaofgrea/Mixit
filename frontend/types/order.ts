export interface OrderItemProduct {
  _id: string;
  name: string;
  images?: string[];
  slug?: string;
  sellingPrice?: number;
}

export interface OrderItem {
  _id?: string;
  productId: OrderItemProduct | string;
  name?: string;
  image?: string;
  quantity: number;
  price: number;
  shade?: string;
  size?: string;
}

export interface OrderRecipient {
  name: string;
  email: string;
  phone: string;
  address: string;
  pin: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  _id: string;
  userId: string;
  orderFor: "self" | "other";
  recipient: OrderRecipient;
  amount: number;
  discount?: number;
  pointsRedeemed?: number;
  pointsEarned?: number;
  items: OrderItem[];
  deliveryDate?: string | Date;
  deliveryMethod?: "original" | "express";
  status: OrderStatus;
  trackingNumber?: string;
  courier?: string;
  shippedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersResponse {
  message: string;
  data: Order[];
  pagination?: {
    total_items: number;
    current_page: number;
    limit: number;
    has_more: boolean;
  };
}

