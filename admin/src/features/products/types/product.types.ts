export type ProductStatus = "In Stock" | "Low Stock" | "Out of Stock";

export interface Product {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  mrp: number;
  sellingPrice?: number;
  mrpPrice?: number;
  stock: number;
  images: string[];
  colors: string[];
  sizes: string[];
  status: ProductStatus;
  ratings?: number;
  numReviews?: number;
  fsn?: string;
  isDelete?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductInput {
  name: string;
  slug?: string;
  description: string;
  sellingPrice: number;
  mrpPrice: number;
  category: string;
  subcategory?: string;
  stock: number;
  images: string[];
  colors?: string[];
  sizes?: string[];
  fsn?: string;
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string;
  sellingPrice?: number;
  mrpPrice?: number;
  category?: string;
  subcategory?: string;
  stock?: number;
  images?: string[];
  colors?: string[];
  sizes?: string[];
  fsn?: string;
}

export interface ProductFilterParams {
  name?: string;
  id?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean | string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface ProductPagination {
  total_items: number;
  current_page: number;
  limit: number;
  has_more: boolean;
}

export interface ProductsListResponse {
  message: string;
  data: any[];
  pagination?: ProductPagination;
}

export interface ProductResponse {
  message: string;
  product: any;
}
