"use client";

import Link from "next/link";
import { DashboardData } from "@/features/admin/api/adminApi";

export default function RecentOrders({
  orders,
  isLoading,
}: {
  orders: DashboardData["recentOrders"];
  isLoading?: boolean;
}) {
  const statusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-emerald-50 text-emerald-700";
      case "shipped":
        return "bg-purple-50 text-purple-700";
      case "processing":
      case "confirmed":
        return "bg-amber-50 text-amber-700";
      case "cancelled":
        return "bg-rose-50 text-rose-700";
      default:
        return "bg-zinc-100 text-zinc-700";
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-extrabold text-[#1f2120] tracking-tight">Recent Orders</h3>
        <Link href="/orders" className="text-xs font-bold text-zinc-600 hover:text-black underline">
          View All
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 bg-zinc-50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-zinc-400">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-3 overflow-y-auto">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 hover:bg-zinc-50 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1f2120] truncate">
                  {order.recipient?.name || "Customer"}
                </p>
                <p className="text-[10px] font-mono text-zinc-400">
                  #{order._id.slice(-6)} &bull; {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right shrink-0 ml-3">
                <p className="text-xs font-extrabold text-[#1f2120]">${Number(order.amount).toFixed(2)}</p>
                <span className={`inline-block mt-0.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusStyle(order.status)}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
