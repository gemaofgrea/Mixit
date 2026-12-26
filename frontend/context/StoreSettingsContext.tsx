"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { apiRequest } from "@/lib/api";

export interface PublicStoreSettings {
  storeName: string;
  supportEmail: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  announcementText: string;
  defaultCurrency: "USD" | "EUR" | "GBP";
  enableCod: boolean;
  enableUpi: boolean;
  enableCard: boolean;
  pointsPerDollarEarned: number;
  pointsPerDollarRedeemed: number;
  loyaltySignupBonus: number;
}

export const DEFAULT_STORE_SETTINGS: PublicStoreSettings = {
  storeName: "MIVRA Cosmetics & Skincare",
  supportEmail: "concierge@mivra.com",
  freeShippingThreshold: 50,
  standardShippingFee: 5,
  expressShippingFee: 15,
  announcementText: "Complimentary shipping on orders over $50 • Use code MIVRA10 for 10% off",
  defaultCurrency: "USD",
  enableCod: true,
  enableUpi: true,
  enableCard: true,
  pointsPerDollarEarned: 1,
  pointsPerDollarRedeemed: 20,
  loyaltySignupBonus: 50,
};

const StoreSettingsContext = createContext<{ settings: PublicStoreSettings }>({
  settings: DEFAULT_STORE_SETTINGS,
});

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PublicStoreSettings>(DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    let active = true;
    apiRequest<{ data?: Partial<PublicStoreSettings> }>("/content/settings")
      .then((res) => {
        if (active && res?.data) {
          setSettings({ ...DEFAULT_STORE_SETTINGS, ...res.data });
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ settings }), [settings]);
  return <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>;
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}

