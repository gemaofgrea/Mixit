"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export type CurrencyCode = "USD" | "EUR" | "GBP";

const RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

const SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (usdAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useStoreSettings();
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mivra_currency") as CurrencyCode | null;
      if (saved && RATES[saved]) {
        setCurrencyState(saved);
      } else if (settings.defaultCurrency && RATES[settings.defaultCurrency]) {
        setCurrencyState(settings.defaultCurrency);
      }
    } catch {
      // ignore
    }
  }, [settings.defaultCurrency]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (!RATES[code]) return;
    setCurrencyState(code);
    try {
      localStorage.setItem("mivra_currency", code);
    } catch {
      // ignore
    }
  }, []);

  const formatPrice = useCallback(
    (usdAmount: number) => {
      const converted = (Number(usdAmount) || 0) * RATES[currency];
      return `${SYMBOLS[currency]}${converted.toFixed(2)}`;
    },
    [currency]
  );

  const value = useMemo(
    () => ({ currency, setCurrency, formatPrice }),
    [currency, setCurrency, formatPrice]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within a CurrencyProvider");
  return ctx;
}

