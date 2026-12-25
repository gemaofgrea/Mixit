"use client";

import Link from "next/link";
import { DashboardData } from "@/features/admin/api/adminApi";

export default function TopSellingProducts({
  products,
  isLoading,
}: {
  products: DashboardData["topProducts"];
  isLoading?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-extrabold text-[#1f2120] tracking-tight">Top Selling Products</h3>
          <p className="text-xs font-medium text-zinc-500 mt-0.5">Ranked by completed order revenue</p>
        </div>
        <Link href="/products" className="text-xs font-bold text-zinc-600 hover:text-black underline">
          Manage Inventory
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-zinc-50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-10 text-center text-sm text-zinc-400">No product sales recorded yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Units Sold</th>
                <th className="py-3 pl-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={String(p._id)} className="hover:bg-zinc-50/70">
                  <td className="py-3 pr-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-zinc-100 overflow-hidden shrink-0">
                      {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" />}
                    </div>
                    <span className="font-bold text-[#1f2120] line-clamp-1">{p.name}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-zinc-700">${p.price.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.stock <= 0
                          ? "bg-rose-50 text-rose-700"
                          : p.stock < 10
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {p.stock} in stock
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-zinc-700">{p.unitsSold}</td>
                  <td className="py-3 pl-4 text-right font-extrabold text-[#1f2120]">${p.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
