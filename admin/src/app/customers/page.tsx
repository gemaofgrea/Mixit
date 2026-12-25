"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, ShieldBan, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminUser } from "@/features/admin/api/adminApi";

export default function CustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getUsers({
        firstName: search.trim() || undefined,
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

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Customers &amp; Loyalty</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">Manage registered accounts, loyalty points, and suspension status.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#e4e7ec] shadow-xs">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by first name..."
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
                  <th className="py-3.5 px-5 text-right">Action</th>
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
                    <td className="py-3.5 px-4 font-bold text-[#1f2120]">{u.loyaltyPoints ?? 0} pts</td>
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
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          disabled={togglingId === u._id}
                          onClick={() => handleToggleBan(u._id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            u.isBan
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                          }`}
                        >
                          {u.isBan ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldBan className="w-3.5 h-3.5" />}
                          {u.isBan ? "Unban" : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
