import apiClient from "@/api/client";
import {
  CreateProductInput,
  ProductFilterParams,
  ProductResponse,
  ProductsListResponse,
  UpdateProductInput,
} from "../types/product.types";

export const getProducts = async (
  params?: ProductFilterParams
): Promise<ProductsListResponse> => {
  const response = await apiClient.get<ProductsListResponse>("/product", {
    params,
  });
  return response.data;
};

export const getProductById = async (
  productId: string
): Promise<ProductResponse> => {
  const response = await apiClient.get<ProductResponse>(`/product/${productId}`);
  return response.data;
};

export const createProduct = async (
  data: CreateProductInput
): Promise<ProductResponse> => {
  const response = await apiClient.post<ProductResponse>("/product", data);
  return response.data;
};

export const updateProduct = async (
  productId: string,
  data: UpdateProductInput
): Promise<ProductResponse> => {
  const response = await apiClient.put<ProductResponse>(
    `/product/${productId}`,
    data
  );
  return response.data;
};

export const deleteProduct = async (
  productId: string
): Promise<{ message: string }> => {
  const response = await apiClient.delete<{ message: string }>(
    `/product/${productId}`
  );
  return response.data;
};

export const productApi = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

export default productApi;
