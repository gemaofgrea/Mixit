"use client";

import { useEffect, useState } from "react";
import { Save, Store, CreditCard, Truck, Bell, Check } from "lucide-react";
import { toast } from "sonner";
import { adminApi, StoreSettings } from "@/features/admin/api/adminApi";

const DEFAULT_SETTINGS: StoreSettings = {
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
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"Profile" | "Payments" | "Shipping" | "Notifications">("Profile");
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => setSettings({ ...DEFAULT_SETTINGS, ...res }))
      .catch(() => null)
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveSettings(settings);
      setSaved(true);
      toast.success("Store settings saved");
      setTimeout(() => setSaved(false), 2500);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Store Settings &amp; Configuration</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">Persisted storefront configuration saved to MongoDB.</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-sm overflow-hidden max-w-4xl">
        <div className="flex items-center gap-2 border-b border-[#e4e7ec] p-4 bg-zinc-50/50 overflow-x-auto no-scrollbar">
          {[
            { id: "Profile", label: "Store Profile", icon: Store },
            { id: "Payments", label: "Payments & Currency", icon: CreditCard },
            { id: "Shipping", label: "Shipping Rates", icon: Truck },
            { id: "Notifications", label: "Announcement Bar", icon: Bell },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id ? "bg-[#d4ff59] text-[#1f2120] shadow-sm" : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading settings...</div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-6">
            {activeTab === "Profile" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Store Name</label>
                  <input
                    type="text"
                    value={settings.storeName}
                    onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
              </div>
            )}

            {activeTab === "Payments" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Default Currency</label>
                  <select
                    value={settings.defaultCurrency}
                    onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                    className="bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div className="space-y-2 pt-2">
                  {(
                    [
                      { key: "enableCard", label: "Enable Card Payments" },
                      { key: "enableUpi", label: "Enable UPI Payments" },
                      { key: "enableCod", label: "Enable Cash on Delivery" },
                    ] as const
                  ).map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2.5 text-sm font-medium text-zinc-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings[opt.key]}
                        onChange={(e) => setSettings({ ...settings, [opt.key]: e.target.checked })}
                        className="accent-black w-4 h-4"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "Shipping" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Free Shipping Threshold ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Standard Fee ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={settings.standardShippingFee}
                    onChange={(e) => setSettings({ ...settings, standardShippingFee: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Express Fee ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={settings.expressShippingFee}
                    onChange={(e) => setSettings({ ...settings, expressShippingFee: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
              </div>
            )}

            {activeTab === "Notifications" && (
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1">Top Announcement Bar Text</label>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                  className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{saving ? "Saving..." : saved ? "Saved!" : "Save Settings"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
