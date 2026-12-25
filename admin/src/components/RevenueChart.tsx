"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { DashboardData } from "@/features/admin/api/adminApi";

export default function RevenueChart({
  data,
  isLoading,
}: {
  data: DashboardData["revenueChart"];
  isLoading?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-extrabold text-[#1f2120] tracking-tight">Revenue Overview</h3>
          <p className="text-xs font-medium text-zinc-500 mt-0.5">Monthly revenue over the last 6 months</p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-[280px] bg-zinc-50 rounded-xl animate-pulse" />
      ) : data.length === 0 ? (
        <div className="h-[280px] flex items-center justify-center text-sm text-zinc-400">
          No revenue data yet.
        </div>
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="mivraRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1f2120" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#1f2120" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#71717a" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#71717a" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "Revenue"]}
                contentStyle={{ borderRadius: 12, borderColor: "#e4e7ec", fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#1f2120"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#mivraRevGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
