export interface Category {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  img_url: string;
  count?: number;
  isDelete?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryInput {
  name: string;
  slug: string;
  description: string;
  img_url: string;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string;
  img_url?: string;
}

export interface CategoryFilterParams {
  name?: string;
  page?: number;
  limit?: number;
}

export interface CategoryPagination {
  total_items: number;
  current_prage: number;
  limit: number;
  has_more: boolean;
}

export interface CategoriesListResponse {
  message: string;
  data: Category[];
  pagination?: CategoryPagination;
}

export interface CategoryResponse {
  message: string;
  category: Category;
}
