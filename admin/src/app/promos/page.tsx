"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";
import { adminApi, PromoCode } from "@/features/admin/api/adminApi";

export default function PromosPage() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [percent, setPercent] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    adminApi
      .getPromos()
      .then((rows) => setPromos(rows || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load promo codes"))
      .finally(() => setIsLoading(false));
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setCode("");
    setLabel("");
    setPercent("10");
    setMinOrderAmount("0");
    setUsageLimit("");
    setExpiresAt("");
    setIsActive(true);
    setIsOpen(true);
  };

  const openEdit = (p: PromoCode) => {
    setEditingId(p._id);
    setCode(p.code);
    setLabel(p.label || "");
    setPercent(String(p.percent));
    setMinOrderAmount(String(p.minOrderAmount || 0));
    setUsageLimit(p.usageLimit != null ? String(p.usageLimit) : "");
    setExpiresAt(p.expiresAt ? new Date(p.expiresAt).toISOString().slice(0, 10) : "");
    setIsActive(p.isActive);
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        label: label.trim(),
        percent: Number(percent),
        minOrderAmount: Number(minOrderAmount) || 0,
        usageLimit: usageLimit.trim() ? Number(usageLimit) : null,
        expiresAt: expiresAt || null,
        isActive,
      };
      if (editingId) {
        const updated = await adminApi.updatePromo(editingId, payload);
        setPromos((prev) => prev.map((p) => (p._id === editingId ? updated : p)));
        toast.success("Promo code updated");
      } else {
        const created = await adminApi.createPromo(payload);
        setPromos((prev) => [created, ...prev]);
        toast.success("Promo code created");
      }
      setIsOpen(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save promo code");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (p: PromoCode) => {
    try {
      const updated = await adminApi.updatePromo(p._id, { isActive: !p.isActive });
      setPromos((prev) => prev.map((x) => (x._id === p._id ? updated : x)));
      toast.success(updated.isActive ? `${updated.code} activated` : `${updated.code} paused`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update promo");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deletePromo(id);
      setPromos((prev) => prev.filter((p) => p._id !== id));
      toast.success("Promo code deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete promo");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Promo Codes &amp; Discounts</h1>
          <p className="text-sm font-medium text-zinc-500 mt-1">Manage live checkout coupon codes synced with MongoDB.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Promo Code
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading promo codes...</div>
        ) : promos.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">
            No promo codes configured yet — click &ldquo;New Promo Code&rdquo; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-[#e4e7ec] text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="py-3.5 px-5">Code</th>
                  <th className="py-3.5 px-4">Discount</th>
                  <th className="py-3.5 px-4">Min Order</th>
                  <th className="py-3.5 px-4">Uses</th>
                  <th className="py-3.5 px-4">Expires</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {promos.map((p) => (
                  <tr key={p._id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-5">
                      <p className="font-mono font-extrabold text-[#1f2120]">{p.code}</p>
                      {p.label && <p className="text-[11px] text-zinc-400">{p.label}</p>}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#1f2120]">{p.percent}% OFF</td>
                    <td className="py-3.5 px-4 text-zinc-600">${Number(p.minOrderAmount || 0).toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-zinc-600">
                      {p.usedCount || 0}
                      {p.usageLimit != null ? ` / ${p.usageLimit}` : " / ∞"}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500">
                      {p.expiresAt ? new Date(p.expiresAt).toLocaleDateString() : "Never"}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(p)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase cursor-pointer ${
                          p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {p.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => openEdit(p)} className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer" aria-label="Edit">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => handleDelete(p._id)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer" aria-label="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-[#1f2120]">{editingId ? "Edit Promo Code" : "Create Promo Code"}</h2>
              <button type="button" onClick={() => setIsOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1">Code*</label>
                <input required type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="MIVRA10" className="w-full font-mono bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1">Label / Description</label>
                <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="10% off your order" className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Discount (%)*</label>
                  <input required type="number" min={1} max={90} value={percent} onChange={(e) => setPercent(e.target.value)} className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Min Order ($)</label>
                  <input type="number" min={0} value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Usage Limit (optional)</label>
                  <input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="Unlimited" className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">Expires On (optional)</label>
                  <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-black w-4 h-4" />
                Active (usable at checkout)
              </label>
              <button type="submit" disabled={saving} className="w-full py-3 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50">
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Promo Code"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

