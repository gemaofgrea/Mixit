"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";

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

const CART_STORAGE_KEY = "mivra_cart_v1";
const PROMO_CODES: Record<string, { label: string; percent: number }> = {
  MIVRA10: { label: "10% off your order", percent: 10 },
  GLOW15: { label: "15% welcome discount", percent: 15 },
  SAVE20: { label: "20% VIP reward", percent: 20 },
};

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
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function itemKey(id: string, shade?: string, size?: string) {
  return `${id}__${shade || ""}__${size || ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [promoCode, setPromoCode] = useState<string | null>(null);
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

  const applyPromo = useCallback((rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setPromoError("Enter a promo code.");
      return false;
    }
    if (!PROMO_CODES[code]) {
      setPromoError("Invalid promo code. Try MIVRA10 or GLOW15.");
      return false;
    }
    setPromoCode(code);
    setPromoError(null);
    return true;
  }, []);

  const clearPromo = useCallback(() => {
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);
  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), []);

  const totalItems = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100,
    [items]
  );
  const discount = useMemo(() => {
    if (!promoCode || !PROMO_CODES[promoCode]) return 0;
    return Math.round(((subtotal * PROMO_CODES[promoCode].percent) / 100) * 100) / 100;
  }, [subtotal, promoCode]);
  const total = useMemo(() => Math.max(0, Math.round((subtotal - discount) * 100) / 100), [subtotal, discount]);
  const remainingForFreeShipping = useMemo(
    () => Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - total) * 100) / 100),
    [total]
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

