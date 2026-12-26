"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { authApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Product } from "@/types/product";

const WISHLIST_STORAGE_KEY = "mivra_wishlist_v1";

interface WishlistContextType {
  items: Product[];
  ids: Set<string>;
  isLoading: boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product | { _id: string; name?: string; sellingPrice?: number; images?: string[] }) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

function isMongoObjectId(id: string) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

function readLocalWishlist(): Product[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p) => p && typeof p === "object" && p._id) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const wasAuthenticatedRef = useRef(false);

  const loadLocal = useCallback(() => {
    setItems(readLocalWishlist());
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      loadLocal();
      return;
    }
    setIsLoading(true);
    try {
      const res = await authApi.getFavorites({ limit: 50 });
      const fetched = (res?.data || res?.user?.favoriteProducts || []).filter(
        (p) => p && typeof p === "object" && p._id
      );

      // Merge any guest wishlist items into MongoDB once right after login
      const localItems = readLocalWishlist().filter((p) => isMongoObjectId(p._id));
      if (localItems.length > 0 && !wasAuthenticatedRef.current) {
        const remoteIds = new Set(fetched.map((p) => p._id));
        const toSync = localItems.filter((p) => !remoteIds.has(p._id));
        if (toSync.length > 0) {
          await Promise.all(toSync.map((p) => authApi.toggleFavorite(p._id).catch(() => null)));
          const syncedRes = await authApi.getFavorites({ limit: 50 });
          const synced = (syncedRes?.data || syncedRes?.user?.favoriteProducts || []).filter(
            (p) => p && typeof p === "object" && p._id
          );
          setItems(synced);
        } else {
          setItems(fetched);
        }
        try {
          localStorage.removeItem(WISHLIST_STORAGE_KEY);
        } catch {
          // ignore
        }
      } else {
        setItems(fetched);
      }
      wasAuthenticatedRef.current = true;
    } catch {
      loadLocal();
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadLocal]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      wasAuthenticatedRef.current = false;
    }
    refreshWishlist();
  }, [authLoading, isAuthenticated, refreshWishlist]);

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // ignore
      }
    }
  }, [items, isAuthenticated, authLoading]);

  const ids = useMemo(() => new Set(items.map((p) => p._id)), [items]);

  const isWishlisted = useCallback((productId: string) => ids.has(productId), [ids]);

  const toggleWishlist = useCallback(
    async (product: Product | { _id: string; name?: string; sellingPrice?: number; images?: string[] }) => {
      const exists = ids.has(product._id);

      setItems((prev) => {
        if (exists) {
          return prev.filter((p) => p._id !== product._id);
        }
        return [
          ...prev,
          {
            _id: product._id,
            name: product.name || "Product",
            description: (product as Product).description || "",
            sellingPrice: product.sellingPrice ?? 0,
            mrpPrice: (product as Product).mrpPrice ?? product.sellingPrice ?? 0,
            images: product.images || [],
            category: (product as Product).category || "",
            subcategory: (product as Product).subcategory || "",
            stock: (product as Product).stock ?? 1,
            ratings: (product as Product).ratings ?? 0,
            numReviews: (product as Product).numReviews ?? 0,
          },
        ];
      });

      if (isAuthenticated && isMongoObjectId(product._id)) {
        try {
          await authApi.toggleFavorite(product._id);
        } catch {
          refreshWishlist();
        }
      }
    },
    [ids, isAuthenticated, refreshWishlist]
  );

  const value = useMemo(
    () => ({
      items,
      ids,
      isLoading,
      isWishlisted,
      toggleWishlist,
      refreshWishlist,
    }),
    [items, ids, isLoading, isWishlisted, toggleWishlist, refreshWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
