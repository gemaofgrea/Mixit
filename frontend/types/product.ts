import { Category } from "./category";

export interface SubCategory {
  _id: string;
  name: string;
  categoryId: string | Category;
  isDelete?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  sellingPrice: number;
  mrpPrice: number;
  images: string[];
  category: Category | string;
  subcategory: SubCategory | string;
  stock: number;
  isDelete?: boolean;
  ratings?: number;
  numReviews?: number;
  colors?: string[];
  sizes?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPagination {
  total_items: number;
  total_pages: number;
  current_page: number;
  limit: number;
  has_more: boolean;
}

export interface ProductsResponse {
  message: string;
  data: Product[];
  pagination?: ProductPagination;
}

export interface SubCategoriesResponse {
  success?: boolean;
  message: string;
  data: SubCategory[];
}

