import apiClient from "@/api/client";

export interface DashboardData {
  stats: {
    totalRevenue: number;
    revenueTrend: number;
    totalOrders: number;
    ordersTrend: number;
    averageOrderValue: number;
    aovTrend: number;
    activeCustomers: number;
  };
  revenueChart: Array<{ month: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    _id: string;
    recipient?: { name?: string; email?: string };
    amount: number;
    status: string;
    createdAt: string;
    items?: Array<{ name?: string; quantity: number; price: number }>;
  }>;
  topProducts: Array<{
    _id: string;
    name: string;
    image: string;
    price: number;
    stock: number;
    unitsSold: number;
    revenue: number;
  }>;
}

export interface AdminOrder {
  _id: string;
  recipient?: { name?: string; email?: string; phone?: string; address?: string; pin?: string };
  amount: number;
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  deliveryMethod?: string;
  deliveryDate?: string;
  createdAt: string;
  items: Array<{
    productId?: { name?: string; images?: string[] } | string;
    name?: string;
    image?: string;
    quantity: number;
    price: number;
    shade?: string;
    size?: string;
  }>;
}

export interface AdminUser {
  _id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: string;
  phoneNo?: string;
  isBan?: boolean;
  isEmailVerified?: boolean;
  loyaltyPoints?: number;
  isLoyaltyMember?: boolean;
  createdAt: string;
}

export interface AdminReview {
  _id: string;
  name: string;
  rating: number;
  comment: string;
  isVerifiedPurchase?: boolean;
  createdAt: string;
  product?: { _id: string; name: string; slug?: string; images?: string[] };
}

export interface AdminTicketReply {
  sender: "user" | "admin";
  name: string;
  message: string;
  createdAt: string;
}

export interface AdminTicket {
  _id: string;
  ticketId: string;
  subject: string;
  message: string;
  category: string;
  status: "Open" | "In Progress" | "Resolved";
  replies?: AdminTicketReply[];
  createdAt: string;
  userId?: { firstName?: string; lastName?: string; email?: string };
}

export interface AdminSubmission {
  _id: string;
  type: string;
  name?: string;
  email?: string;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  supportEmail: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  announcementText: string;
  defaultCurrency: string;
  enableCod: boolean;
  enableUpi: boolean;
  enableCard: boolean;
}

export type CmsKind = "blog" | "service" | "faq" | "skin-rule" | "store" | "job";

export interface CmsEntry {
  _id: string;
  kind: CmsKind;
  slug?: string;
  title: string;
  data: Record<string, string>;
  isPublished: boolean;
  order: number;
  createdAt: string;
}

export const adminApi = {
  getDashboard: async (): Promise<DashboardData> => {
    const res = await apiClient.get<{ data: DashboardData }>("/admin/dashboard");
    return res.data.data;
  },

  getOrders: async (params?: { status?: string; name?: string; email?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get<{
      data: AdminOrder[];
      pagination: { total_items: number; total_pages: number; current_page: number };
    }>("/order/admin/all", { params });
    return res.data;
  },

  updateOrderStatus: async (orderId: string, status: AdminOrder["status"]) => {
    const res = await apiClient.patch<{ message: string; order: AdminOrder }>("/order/status", {
      orderId,
      status,
    });
    return res.data;
  },

  getUsers: async (params?: { firstName?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get<{
      users: AdminUser[];
      pagination: { totalUsers: number; currentPage: number; hasMore: boolean };
    }>("/admin/users", { params });
    return res.data;
  },

  toggleBanUser: async (userId: string) => {
    const res = await apiClient.put<{ message: string; user: AdminUser }>(`/admin/users/${userId}`);
    return res.data;
  },

  getReviews: async () => {
    const res = await apiClient.get<{ data: AdminReview[] }>("/admin/reviews");
    return res.data.data;
  },

  deleteReview: async (reviewId: string) => {
    const res = await apiClient.delete<{ message: string }>(`/admin/reviews/${reviewId}`);
    return res.data;
  },

  getSupportTickets: async () => {
    const res = await apiClient.get<{ data: AdminTicket[] }>("/content/admin/support");
    return res.data.data;
  },

  updateTicketStatus: async (id: string, status: AdminTicket["status"]) => {
    const res = await apiClient.patch<{ message: string; data: AdminTicket }>(`/content/admin/support/${id}`, {
      status,
    });
    return res.data;
  },

  replyTicket: async (id: string, message: string) => {
    const res = await apiClient.post<{ message: string; data: AdminTicket }>(`/content/admin/support/${id}/reply`, {
      message,
    });
    return res.data;
  },

  getSubmissions: async (type?: string) => {
    const res = await apiClient.get<{ data: AdminSubmission[] }>("/content/admin/submissions", {
      params: type ? { type } : undefined,
    });
    return res.data.data;
  },

  deleteSubmission: async (id: string) => {
    const res = await apiClient.delete<{ message: string }>(`/content/admin/submissions/${id}`);
    return res.data;
  },

  getSettings: async (): Promise<StoreSettings> => {
    const res = await apiClient.get<{ data: StoreSettings }>("/content/settings");
    return res.data.data;
  },

  saveSettings: async (settings: StoreSettings) => {
    const res = await apiClient.put<{ message: string; data: StoreSettings }>("/content/admin/settings", settings);
    return res.data;
  },

  getCms: async (kind: CmsKind): Promise<CmsEntry[]> => {
    const res = await apiClient.get<{ data: CmsEntry[] }>(`/content/admin/cms/${kind}`);
    return res.data.data;
  },

  createCms: async (kind: CmsKind, payload: { title: string; slug?: string; data: Record<string, string>; isPublished?: boolean; order?: number }) => {
    const res = await apiClient.post<{ message: string; data: CmsEntry }>(`/content/admin/cms/${kind}`, payload);
    return res.data.data;
  },

  updateCms: async (kind: CmsKind, id: string, payload: Partial<{ title: string; slug: string; data: Record<string, string>; isPublished: boolean; order: number }>) => {
    const res = await apiClient.put<{ message: string; data: CmsEntry }>(`/content/admin/cms/${kind}/${id}`, payload);
    return res.data.data;
  },

  deleteCms: async (kind: CmsKind, id: string) => {
    const res = await apiClient.delete<{ message: string }>(`/content/admin/cms/${kind}/${id}`);
    return res.data;
  },
};

