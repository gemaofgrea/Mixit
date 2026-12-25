"use client";

import { useState, useEffect, useCallback } from "react";
import categoryApi from "../api/categoryApi";
import {
  Category,
  CategoryFilterParams,
  CategoryPagination,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.types";

interface UseCategoriesOptions {
  initialCategories?: Category[];
  autoFetch?: boolean;
  filterParams?: CategoryFilterParams;
}

const normalizeCategory = (cat: any): Category => ({
  id: cat._id || cat.id || `cat-${Date.now()}`,
  _id: cat._id || cat.id,
  name: cat.name || "",
  slug: cat.slug || "",
  description: cat.description || "",
  img_url: cat.img_url || "",
  count: cat.count ?? 0,
  isDelete: cat.isDelete,
  createdAt: cat.createdAt,
  updatedAt: cat.updatedAt,
});

export const useCategories = (options: UseCategoriesOptions = {}) => {
  const { initialCategories = [], autoFetch = true, filterParams } = options;

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<CategoryPagination | null>(null);

  const fetchCategories = useCallback(
    async (params?: CategoryFilterParams) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await categoryApi.getCategories(params || filterParams);
        const fetchedData = Array.isArray(response.data) ? response.data : [];
        const normalized = fetchedData.map(normalizeCategory);

        setCategories(normalized);
        if (response.pagination) {
          setPagination(response.pagination);
        }
        return normalized;
      } catch (err: any) {
        const message = err.message || "Failed to fetch categories";
        setError(message);
        // If initial categories were provided and fetch failed, preserve initial categories
        return categories;
      } finally {
        setIsLoading(false);
      }
    },
    [filterParams]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchCategories();
    }
  }, [autoFetch, fetchCategories]);

  const createCategory = async (input: CreateCategoryInput): Promise<Category> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await categoryApi.createCategory(input);
      const newCategory = normalizeCategory(response.category || input);

      setCategories((prev) => [...prev, newCategory]);
      return newCategory;
    } catch (err: any) {
      const message = err.message || "Failed to create category";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateCategory = async (
    categoryId: string,
    input: UpdateCategoryInput
  ): Promise<Category> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await categoryApi.updateCategory(categoryId, input);
      const updated = normalizeCategory(response.category || { id: categoryId, ...input });

      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId || c._id === categoryId ? updated : c))
      );
      return updated;
    } catch (err: any) {
      const message = err.message || "Failed to update category";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteCategory = async (categoryId: string): Promise<void> => {
    setIsSubmitting(true);
    setError(null);
    try {
      await categoryApi.deleteCategory(categoryId);
      setCategories((prev) =>
        prev.filter((c) => c.id !== categoryId && c._id !== categoryId)
      );
    } catch (err: any) {
      const message = err.message || "Failed to delete category";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    categories,
    setCategories,
    isLoading,
    isSubmitting,
    error,
    pagination,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};

export default useCategories;
