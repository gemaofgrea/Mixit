"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { apiRequest } from "@/lib/api";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  mrpPrice?: number;
  quantity: number;
  image?: string;
  shade?: string;
  size?: string;
  maxStock?: number;
}

interface AppliedPromo {
  code: string;
  label: string;
  percent: number;
  minOrderAmount: number;
}

const CART_STORAGE_KEY = "mivra_cart_v1";

export const FREE_SHIPPING_THRESHOLD = 50;

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  promoCode: string | null;
  promoError: string | null;
  total: number;
  remainingForFreeShipping: number;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number, openDrawer?: boolean) => void;
  removeItem: (id: string, shade?: string, size?: string) => void;
  updateQuantity: (id: string, quantity: number, shade?: string, size?: string) => void;
  applyPromo: (code: string) => Promise<boolean>;
  clearPromo: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function itemKey(id: string, shade?: string, size?: string) {
  return `${id}__${shade || ""}__${size || ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useStoreSettings();
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const totalItems = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100,
    [items]
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1, openDrawer = false) => {
      const key = itemKey(item.id, item.shade, item.size);
      setItems((prev) => {
        const idx = prev.findIndex((i) => itemKey(i.id, i.shade, i.size) === key);
        if (idx >= 0) {
          const next = [...prev];
          const cap = item.maxStock ?? next[idx].maxStock;
          const desired = next[idx].quantity + quantity;
          const clamped = cap != null && cap > 0 ? Math.min(desired, cap) : desired;
          next[idx] = { ...next[idx], quantity: clamped, maxStock: cap };
          return next;
        }
        const initialQty =
          item.maxStock != null && item.maxStock > 0 ? Math.min(quantity, item.maxStock) : quantity;
        return [...prev, { ...item, quantity: initialQty }];
      });
      if (openDrawer) setIsCartOpen(true);
    },
    []
  );

  const removeItem = useCallback((id: string, shade?: string, size?: string) => {
    const key = itemKey(id, shade, size);
    setItems((prev) => prev.filter((i) => itemKey(i.id, i.shade, i.size) !== key));
  }, []);

  const updateQuantity = useCallback(
    (id: string, quantity: number, shade?: string, size?: string) => {
      const key = itemKey(id, shade, size);
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => itemKey(i.id, i.shade, i.size) !== key));
        return;
      }
      setItems((prev) =>
        prev.map((i) => {
          if (itemKey(i.id, i.shade, i.size) !== key) return i;
          const clamped = i.maxStock != null && i.maxStock > 0 ? Math.min(quantity, i.maxStock) : quantity;
          return { ...i, quantity: clamped };
        })
      );
    },
    []
  );

  const applyPromo = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setPromoError("Enter a promo code.");
        return false;
      }
      try {
        const res = await apiRequest<{ data: AppliedPromo }>(
          `/content/promos/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`
        );
        if (res?.data) {
          setAppliedPromo(res.data);
          setPromoError(null);
          return true;
        }
        setPromoError("Invalid promo code.");
        return false;
      } catch (err: unknown) {
        setPromoError(err instanceof Error ? err.message : "Invalid promo code.");
        return false;
      }
    },
    [subtotal]
  );

  const clearPromo = useCallback(() => {
    setAppliedPromo(null);
    setPromoError(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedPromo(null);
    setPromoError(null);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);
  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), []);

  const promoCode = appliedPromo?.code || null;
  const discount = useMemo(() => {
    if (!appliedPromo || subtotal < (appliedPromo.minOrderAmount || 0)) return 0;
    return Math.round(((subtotal * appliedPromo.percent) / 100) * 100) / 100;
  }, [subtotal, appliedPromo]);
  const total = useMemo(() => Math.max(0, Math.round((subtotal - discount) * 100) / 100), [subtotal, discount]);
  const threshold = Number(settings.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD);
  const remainingForFreeShipping = useMemo(
    () => Math.max(0, Math.round((threshold - total) * 100) / 100),
    [threshold, total]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      discount,
      promoCode,
      promoError,
      total,
      remainingForFreeShipping,
      isCartOpen,
      isCheckoutOpen,
      openCart,
      closeCart,
      openCheckout,
      closeCheckout,
      addItem,
      removeItem,
      updateQuantity,
      applyPromo,
      clearPromo,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      discount,
      promoCode,
      promoError,
      total,
      remainingForFreeShipping,
      isCartOpen,
      isCheckoutOpen,
      openCart,
      closeCart,
      openCheckout,
      closeCheckout,
      addItem,
      removeItem,
      updateQuantity,
      applyPromo,
      clearPromo,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
