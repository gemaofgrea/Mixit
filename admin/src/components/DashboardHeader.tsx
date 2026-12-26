"use client";

import { Calendar, Download, Plus } from "lucide-react";
import Link from "next/link";
import { DashboardData } from "@/features/admin/api/adminApi";

export default function DashboardHeader({
  dashboard,
  range = "6m",
  onRangeChange,
}: {
  dashboard?: DashboardData | null;
  range?: "3m" | "6m" | "12m";
  onRangeChange?: (next: "3m" | "6m" | "12m") => void;
}) {
  const handleExport = () => {
    if (!dashboard) return;
    const rows = [
      ["Month", "Revenue", "Orders"],
      ...dashboard.revenueChart.map((r) => [r.month, String(r.revenue), String(r.orders)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mivra-dashboard-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Overview</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">
          Live store performance metrics and sales activity summary.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[#e4e7ec] rounded-xl text-sm font-semibold text-zinc-700 shadow-sm">
          <Calendar className="w-4 h-4 text-zinc-400" />
          <select
            value={range}
            onChange={(e) => onRangeChange?.(e.target.value as "3m" | "6m" | "12m")}
            className="bg-transparent focus:outline-none text-xs font-bold cursor-pointer"
            aria-label="Dashboard date range"
          >
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="12m">Last 12 Months</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!dashboard}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#e4e7ec] rounded-xl text-sm font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Download className="w-4 h-4 text-zinc-400" />
          <span>Export CSV</span>
        </button>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-sm font-bold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </Link>
      </div>
    </div>
  );
}
