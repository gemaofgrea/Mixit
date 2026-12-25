export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  img_url?: string;
  isDelete?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryPagination {
  total_items: number;
  current_prage?: number;
  current_page?: number;
  limit: number;
  has_more: boolean;
}

export interface CategoriesResponse {
  message: string;
  data: Category[];
  pagination?: CategoryPagination;
}

