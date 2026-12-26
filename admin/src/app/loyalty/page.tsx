"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import SubmissionsView from "@/components/SubmissionsView";
import { adminApi, StoreSettings } from "@/features/admin/api/adminApi";

export default function LoyaltyPage() {
  const [tab, setTab] = useState<"signups" | "rules">("signups");
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => setSettings(res))
      .catch(() => null);
  }, []);

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await adminApi.saveSettings(settings);
      toast.success("Loyalty rules updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save loyalty rules");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("signups")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "signups" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
          }`}
        >
          Member Signups
        </button>
        <button
          type="button"
          onClick={() => setTab("rules")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "rules" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
          }`}
        >
          Points &amp; Reward Rules
        </button>
      </div>

      {tab === "signups" ? (
        <SubmissionsView
          title="Loyalty Club Signups"
          subtitle="Members enrolled in The MIVRA Club via /loyalty."
          types={["loyalty"]}
          emptyText="No loyalty signups recorded yet."
        />
      ) : (
        <form onSubmit={handleSaveRules} className="bg-white rounded-2xl border border-[#e4e7ec] p-6 max-w-2xl space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1f2120]">Loyalty Program Rules</h1>
            <p className="text-xs text-zinc-500 mt-1">Synced directly with order checkout and /loyalty signup bonus.</p>
          </div>
          {!settings ? (
            <p className="text-sm text-zinc-400">Loading settings...</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Points Earned per $1</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={settings.pointsPerDollarEarned ?? 1}
                    onChange={(e) => setSettings({ ...settings, pointsPerDollarEarned: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Points Needed for $1 Off</label>
                  <input
                    type="number"
                    min={1}
                    value={settings.pointsPerDollarRedeemed ?? 20}
                    onChange={(e) => setSettings({ ...settings, pointsPerDollarRedeemed: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Signup Bonus Points</label>
                  <input
                    type="number"
                    min={0}
                    value={settings.loyaltySignupBonus ?? 50}
                    onChange={(e) => setSettings({ ...settings, loyaltySignupBonus: Number(e.target.value) })}
                    className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Loyalty Rules"}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
