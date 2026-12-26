"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, ShieldBan, ShieldCheck, Star, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminUser } from "@/features/admin/api/adminApi";

export default function CustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [loyaltyUser, setLoyaltyUser] = useState<AdminUser | null>(null);
  const [pointsInput, setPointsInput] = useState("0");
  const [isMemberInput, setIsMemberInput] = useState(false);
  const [savingLoyalty, setSavingLoyalty] = useState(false);

  const [ordersUser, setOrdersUser] = useState<AdminUser | null>(null);
  const [userOrders, setUserOrders] = useState<
    Array<{ _id: string; amount: number; status: string; createdAt: string; items?: unknown[]; trackingNumber?: string; courier?: string }>
  >([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getUsers({
        search: search.trim() || undefined,
        limit: 50,
      });
      setUsers(res.users || []);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load customers");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleBan = async (userId: string) => {
    setTogglingId(userId);
    try {
      const res = await adminApi.toggleBanUser(userId);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isBan: res.user.isBan } : u)));
      toast.success(res.user.isBan ? "Customer suspended" : "Customer reactivated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update user");
    } finally {
      setTogglingId(null);
    }
  };

  const openLoyaltyModal = (u: AdminUser) => {
    setLoyaltyUser(u);
    setPointsInput(String(u.loyaltyPoints ?? 0));
    setIsMemberInput(Boolean(u.isLoyaltyMember));
  };

  const handleSaveLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loyaltyUser) return;
    setSavingLoyalty(true);
    try {
      const res = await adminApi.adjustUserLoyalty(loyaltyUser._id, {
        setPoints: Number(pointsInput) || 0,
        isLoyaltyMember: isMemberInput,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === loyaltyUser._id
            ? { ...u, loyaltyPoints: res.user.loyaltyPoints, isLoyaltyMember: res.user.isLoyaltyMember }
            : u
        )
      );
      toast.success("Loyalty points updated");
      setLoyaltyUser(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update loyalty");
    } finally {
      setSavingLoyalty(false);
    }
  };

  const openOrdersModal = async (u: AdminUser) => {
    setOrdersUser(u);
    setLoadingOrders(true);
    try {
      const rows = await adminApi.getUserOrders(u._id);
      setUserOrders(rows || []);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load customer orders");
    } finally {
      setLoadingOrders(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Customers &amp; Loyalty</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">Manage accounts, loyalty points, order history, and suspension status.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#e4e7ec] shadow-xs">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-10 pr-4 py-2 text-sm text-[#1f2120]"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading customers...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-[#e4e7ec] text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Loyalty Points</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-[#1f2120]">
                        {`${u.firstName || ""} ${u.lastName || ""}`.trim() || "User"}
                      </p>
                      <p className="text-[11px] text-zinc-400">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 uppercase font-bold text-zinc-600">{u.role}</td>
                    <td className="py-3.5 px-4 font-bold text-[#1f2120]">
                      {u.loyaltyPoints ?? 0} pts
                      {u.isLoyaltyMember && (
                        <span className="ml-1.5 text-[9px] uppercase bg-[#d4ff59] text-[#1f2120] px-1.5 py-0.5 rounded-full">
                          Member
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          u.isBan ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {u.isBan ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openOrdersModal(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-[#1f2120] cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Orders
                        </button>
                        <button
                          type="button"
                          onClick={() => openLoyaltyModal(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-800 cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" /> Points
                        </button>
                        {u.role !== "admin" && (
                          <button
                            type="button"
                            disabled={togglingId === u._id}
                            onClick={() => handleToggleBan(u._id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              u.isBan
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            {u.isBan ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldBan className="w-3.5 h-3.5" />}
                            {u.isBan ? "Unban" : "Suspend"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {loyaltyUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <form onSubmit={handleSaveLoyalty} className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1f2120]">Adjust Loyalty Points</h2>
              <button type="button" onClick={() => setLoyaltyUser(null)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-zinc-500">{loyaltyUser.email}</p>
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1">Points Balance</label>
              <input
                type="number"
                min={0}
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
              <input type="checkbox" checked={isMemberInput} onChange={(e) => setIsMemberInput(e.target.checked)} className="accent-black w-4 h-4" />
              Loyalty Club Member
            </label>
            <button type="submit" disabled={savingLoyalty} className="w-full py-2.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50">
              {savingLoyalty ? "Saving..." : "Update Points"}
            </button>
          </form>
        </div>
      )}

      {ordersUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#1f2120]">Customer Orders</h2>
                <p className="text-xs text-zinc-500">{ordersUser.email}</p>
              </div>
              <button type="button" onClick={() => setOrdersUser(null)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {loadingOrders ? (
              <p className="text-sm text-zinc-400 text-center py-8">Loading orders...</p>
            ) : userOrders.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-8">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-zinc-100 text-xs">
                {userOrders.map((o) => (
                  <div key={o._id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono font-bold text-[#1f2120]">#{o._id.slice(-8)}</p>
                      <p className="text-zinc-500">{new Date(o.createdAt).toLocaleDateString()} &bull; {o.items?.length || 0} item(s)</p>
                      {o.trackingNumber && <p className="text-[11px] text-zinc-500">{o.courier} — {o.trackingNumber}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-[#1f2120]">${Number(o.amount).toFixed(2)}</p>
                      <span className="text-[10px] font-bold uppercase text-zinc-500">{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
