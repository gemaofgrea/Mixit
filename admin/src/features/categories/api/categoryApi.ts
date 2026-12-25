import apiClient from "@/api/client";
import {
  Category,
  CategoryFilterParams,
  CategoriesListResponse,
  CategoryResponse,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.types";

export const getCategories = async (
  params?: CategoryFilterParams
): Promise<CategoriesListResponse> => {
  const response = await apiClient.get<CategoriesListResponse>("/product/category", {
    params,
  });
  return response.data;
};

export const createCategory = async (
  data: CreateCategoryInput
): Promise<CategoryResponse> => {
  const response = await apiClient.post<CategoryResponse>("/product/category", data);
  return response.data;
};

export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput
): Promise<CategoryResponse> => {
  const response = await apiClient.put<CategoryResponse>(
    `/product/category/${categoryId}`,
    data
  );
  return response.data;
};

export const deleteCategory = async (
  categoryId: string
): Promise<CategoryResponse> => {
  const response = await apiClient.delete<CategoryResponse>(
    `/product/category/${categoryId}`
  );
  return response.data;
};

export const categoryApi = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

export default categoryApi;
