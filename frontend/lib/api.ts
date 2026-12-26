import { LoginCredentials, RegisterData, VerifyOtpData, AuthResponse, User } from "@/types/auth";
import { CategoriesResponse } from "@/types/category";
import { Product, ProductsResponse, SubCategoriesResponse } from "@/types/product";
import { Order, OrdersResponse } from "@/types/order";

export function normalizeApiBase(raw?: string): string {
  const value = (raw || "http://localhost:4000/api/v1").trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(value) || value.startsWith("/")) {
    return value;
  }
  return `https://${value}`;
}

export const API_BASE_URL = normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);
const BASE_URL = API_BASE_URL;

interface RequestOptions extends RequestInit {
  data?: unknown;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { data, headers, ...restOptions } = options;

  const url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const config: RequestInit = {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
    credentials: "include",
  };

  if (data !== undefined) {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(url, config);

  let responseData: any;
  try {
    responseData = await response.json();
  } catch {
    responseData = null;
  }

  if (!response.ok) {
    const errorMessage =
      responseData?.message ||
      responseData?.error ||
      `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return responseData as T;
}

export interface ProductReview {
  _id: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  isVerifiedPurchase?: boolean;
  adminReply?: string;
  adminRepliedAt?: string;
  createdAt: string;
}

export interface SupportTicketReply {
  sender: "user" | "admin";
  name: string;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  _id: string;
  ticketId: string;
  subject: string;
  message: string;
  category: string;
  status: "Open" | "In Progress" | "Resolved";
  replies?: SupportTicketReply[];
  createdAt: string;
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiRequest<AuthResponse>("/user/login", {
      method: "POST",
      data: credentials,
    }),

  register: (data: RegisterData) =>
    apiRequest<{ message: string; devOtp?: string }>("/user/register", {
      method: "POST",
      data,
    }),

  verifyOtp: (data: VerifyOtpData) =>
    apiRequest<AuthResponse>("/user/verify-otp", {
      method: "POST",
      data,
    }),

  resendOtp: (email: string) =>
    apiRequest<{ message: string; devOtp?: string }>("/user/send-otp", {
      method: "POST",
      data: { email },
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ message: string; devOtp?: string }>("/user/forgot-password", {
      method: "POST",
      data: { email },
    }),

  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    apiRequest<{ message: string }>("/user/reset-password", {
      method: "POST",
      data: payload,
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ message: string }>("/user/change-password", {
      method: "POST",
      data: payload,
    }),

  logout: () =>
    apiRequest<{ message: string }>("/user/logout", {
      method: "POST",
    }),

  getProfile: () =>
    apiRequest<{ message: string; user: User }>("/user/me", {
      method: "GET",
    }),

  updateProfile: (profileData: Partial<User>) =>
    apiRequest<{ message: string; user: User }>("/user/profile", {
      method: "PUT",
      data: profileData,
    }),

  toggleFavorite: (productId: string) =>
    apiRequest<{
      message: string;
      isFavorite: boolean;
      favoriteProducts: string[];
      user: User;
    }>(`/user/favorite/${productId}`, {
      method: "POST",
    }),

  getFavorites: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiRequest<{
      message: string;
      data?: Product[];
      user: User & { favoriteProducts: Product[] };
    }>(`/user/favorite${qs}`, { method: "GET" });
  },

  addReview: (productId: string, payload: { rating: number; comment: string }) =>
    apiRequest<{ message: string; review: ProductReview }>(`/user/review/${productId}`, {
      method: "POST",
      data: payload,
    }),
};

export const categoryApi = {
  getCategories: (params?: { limit?: number; page?: number; name?: string }) => {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", String(params.limit));
    if (params?.page) query.append("page", String(params.page));
    if (params?.name) query.append("name", params.name);
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return apiRequest<CategoriesResponse>(`/product/category${queryString}`, {
      method: "GET",
    });
  },
};

export const productApi = {
  getProducts: (params?: {
    category?: string;
    subcategory?: string;
    name?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    sort?: string;
    page?: number;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.subcategory) query.append("subcategory", params.subcategory);
    if (params?.name) query.append("name", params.name);
    if (params?.minPrice != null) query.append("minPrice", String(params.minPrice));
    if (params?.maxPrice != null) query.append("maxPrice", String(params.maxPrice));
    if (params?.inStock) query.append("inStock", "true");
    if (params?.sort) query.append("sort", params.sort);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const queryString = query.toString() ? `?${query.toString()}` : "";
    return apiRequest<ProductsResponse>(`/product${queryString}`, {
      method: "GET",
    });
  },

  getProductById: async (productId: string) => {
    const res = await apiRequest<{ message: string; data?: Product; product?: Product }>(
      `/product/${productId}`,
      { method: "GET" }
    );
    return {
      message: res.message,
      data: (res.data || res.product) as Product,
    };
  },

  getProductReviews: (productId: string, params?: { page?: number; limit?: number; sort?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    if (params?.sort) query.append("sort", params.sort);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiRequest<{
      reviews: ProductReview[];
      pagination: { total: number; page: number; pages: number; hasMore: boolean };
    }>(`/product/${productId}/reviews${qs}`, { method: "GET" });
  },

  getSubCategories: (categoryId?: string) => {
    const endpoint = categoryId
      ? `/product/subcategory/${categoryId}`
      : `/product/subcategory`;
    return apiRequest<SubCategoriesResponse>(endpoint, {
      method: "GET",
    });
  },
};

export const orderApi = {
  createOrder: (payload: {
    orderFor: "self" | "other";
    recipient: {
      name: string;
      email: string;
      phone: string;
      address: string;
      pin: string;
    };
    amount: number;
    deliveryMethod?: "original" | "express";
    promoCode?: string;
    redeemPoints?: number;
    items: Array<{
      productId: string;
      name?: string;
      image?: string;
      quantity: number;
      price: number;
      shade?: string;
      size?: string;
    }>;
  }) =>
    apiRequest<{ message: string; order: Order }>("/order", {
      method: "POST",
      data: payload,
    }),

  getUserOrders: (params?: { status?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiRequest<OrdersResponse>(`/order${qs}`, {
      method: "GET",
    });
  },

  getOrderById: (orderId: string) =>
    apiRequest<{ message: string; order: Order }>(`/order/${orderId}`, {
      method: "GET",
    }),

  cancelOrder: (orderId: string) =>
    apiRequest<{ message: string; order: Order }>(`/order/${orderId}/cancel`, {
      method: "PATCH",
    }),
};

export interface Banner {
  _id: string;
  image: string;
  name?: string;
  size?: string;
  isActive?: boolean;
  order?: number;
  createdAt?: string;
}

export const bannerApi = {
  getBanners: () =>
    apiRequest<{ message: string; data: Banner[] }>("/banner", {
      method: "GET",
    }),
};

export const contentApi = {
  subscribeNewsletter: (email: string) =>
    apiRequest<{ message: string }>("/content/newsletter", {
      method: "POST",
      data: { email },
    }),

  submitContact: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    message: string;
  }) =>
    apiRequest<{ message: string }>("/content/contact", {
      method: "POST",
      data: payload,
    }),

  submitFeedback: (payload: { rating: number; comment: string; email?: string }) =>
    apiRequest<{ message: string }>("/content/feedback", {
      method: "POST",
      data: payload,
    }),

  submitDistributor: (payload: {
    companyName: string;
    contactPerson: string;
    jobTitle?: string;
    email: string;
    phone: string;
    region: string;
    notes?: string;
  }) =>
    apiRequest<{ message: string }>("/content/distributor", {
      method: "POST",
      data: payload,
    }),

  submitBooking: (payload: {
    service: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    notes?: string;
  }) =>
    apiRequest<{ message: string }>("/content/booking", {
      method: "POST",
      data: payload,
    }),

  applyCareer: (payload: {
    jobTitle: string;
    name: string;
    email: string;
    portfolio?: string;
    message?: string;
  }) =>
    apiRequest<{ message: string }>("/content/careers/apply", {
      method: "POST",
      data: payload,
    }),

  joinLoyalty: (payload: { name: string; email: string; dateOfBirth?: string }) =>
    apiRequest<{ message: string; points: number }>("/content/loyalty/join", {
      method: "POST",
      data: payload,
    }),

  getSupportTickets: () =>
    apiRequest<{ data: SupportTicket[] }>("/content/support", {
      method: "GET",
    }),

  createSupportTicket: (payload: { subject: string; message: string; category?: string }) =>
    apiRequest<{ message: string; data: SupportTicket }>("/content/support", {
      method: "POST",
      data: payload,
    }),

  replySupportTicket: (id: string, message: string) =>
    apiRequest<{ message: string; data: SupportTicket }>(`/content/support/${id}/reply`, {
      method: "POST",
      data: { message },
    }),
};
