"use client";

import { useState, useEffect, useCallback } from "react";
import productApi from "../api/productApi";
import {
  CreateProductInput,
  Product,
  ProductFilterParams,
  ProductPagination,
  ProductStatus,
  UpdateProductInput,
} from "../types/product.types";

interface UseProductsOptions {
  initialProducts?: Product[];
  autoFetch?: boolean;
  filterParams?: ProductFilterParams;
}

export const normalizeProduct = (item: any): Product => {
  const stock = Number(item.stock ?? 0);
  const price = Number(item.sellingPrice ?? item.price ?? 0);
  const mrp = Number(item.mrpPrice ?? item.mrp ?? price);

  let status: ProductStatus = "In Stock";
  if (stock === 0) {
    status = "Out of Stock";
  } else if (stock < 10) {
    status = "Low Stock";
  }

  let categoryName = "Skincare";
  if (typeof item.category === "object" && item.category !== null) {
    categoryName = item.category.name || item.category.slug || "Skincare";
  } else if (typeof item.category === "string" && item.category.trim()) {
    categoryName = item.category;
  }

  return {
    id: item._id || item.id || `prod-${Date.now()}`,
    _id: item._id || item.id,
    name: item.name || "Untitled Product",
    slug: item.slug || "",
    category: categoryName,
    description: item.description || "",
    price,
    mrp,
    sellingPrice: price,
    mrpPrice: mrp,
    stock,
    images: Array.isArray(item.images) ? item.images : [],
    colors: Array.isArray(item.colors) ? item.colors : [],
    sizes: Array.isArray(item.sizes) ? item.sizes : [],
    status: item.status || status,
    ratings: item.ratings ?? 5.0,
    numReviews: item.numReviews ?? 0,
    fsn: item.fsn || "",
    isDelete: item.isDelete,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

export const useProducts = (options: UseProductsOptions = {}) => {
  const { initialProducts = [], autoFetch = true, filterParams } = options;

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<ProductPagination | null>(null);

  const fetchProducts = useCallback(
    async (params?: ProductFilterParams) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await productApi.getProducts(params || filterParams);
        const fetchedData = Array.isArray(response.data) ? response.data : [];
        const normalized = fetchedData.map(normalizeProduct);

        setProducts(normalized);
        if (response.pagination) {
          setPagination(response.pagination);
        }
        return normalized;
      } catch (err: any) {
        const message = err.message || "Failed to fetch products";
        setError(message);
        return products;
      } finally {
        setIsLoading(false);
      }
    },
    [filterParams]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchProducts();
    }
  }, [autoFetch, fetchProducts]);

  const createProduct = async (input: CreateProductInput): Promise<Product> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await productApi.createProduct(input);
      const createdItem = response.product || input;
      const normalized = normalizeProduct(createdItem);

      setProducts((prev) => [normalized, ...prev]);
      return normalized;
    } catch (err: any) {
      const message = err.message || "Failed to create product";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateProduct = async (
    productId: string,
    input: UpdateProductInput
  ): Promise<Product> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await productApi.updateProduct(productId, input);
      const updated = normalizeProduct(response.product || { id: productId, ...input });

      setProducts((prev) =>
        prev.map((p) => (p.id === productId || p._id === productId ? updated : p))
      );
      return updated;
    } catch (err: any) {
      const message = err.message || "Failed to update product";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteProduct = async (productId: string): Promise<void> => {
    setIsSubmitting(true);
    setError(null);
    try {
      await productApi.deleteProduct(productId);
      setProducts((prev) =>
        prev.filter((p) => p.id !== productId && p._id !== productId)
      );
    } catch (err: any) {
      const message = err.message || "Failed to delete product";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    products,
    setProducts,
    isLoading,
    isSubmitting,
    error,
    pagination,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
};

export default useProducts;
