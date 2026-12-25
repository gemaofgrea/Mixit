"use client";

import { DollarSign, ShoppingBag, TrendingUp, Users, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { DashboardData } from "@/features/admin/api/adminApi";

export default function StatCards({
  stats,
  isLoading,
}: {
  stats?: DashboardData["stats"];
  isLoading?: boolean;
}) {
  const cards = [
    {
      title: "Total Revenue",
      value: stats ? `$${stats.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "$0.00",
      change: `${(stats?.revenueTrend ?? 0) >= 0 ? "+" : ""}${stats?.revenueTrend ?? 0}%`,
      trendUp: (stats?.revenueTrend ?? 0) >= 0,
      period: "vs last month",
      icon: DollarSign,
    },
    {
      title: "Total Orders",
      value: stats ? stats.totalOrders.toLocaleString("en-US") : "0",
      change: `${(stats?.ordersTrend ?? 0) >= 0 ? "+" : ""}${stats?.ordersTrend ?? 0}%`,
      trendUp: (stats?.ordersTrend ?? 0) >= 0,
      period: "vs last month",
      icon: ShoppingBag,
    },
    {
      title: "Average Order Value",
      value: stats ? `$${stats.averageOrderValue.toFixed(2)}` : "$0.00",
      change: `${(stats?.aovTrend ?? 0) >= 0 ? "+" : ""}${stats?.aovTrend ?? 0}%`,
      trendUp: (stats?.aovTrend ?? 0) >= 0,
      period: "vs last month",
      icon: TrendingUp,
    },
    {
      title: "Active Customers",
      value: stats ? stats.activeCustomers.toLocaleString("en-US") : "0",
      change: "Live",
      trendUp: true,
      period: "verified users",
      icon: Users,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs hover:border-zinc-400 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-zinc-500 uppercase tracking-wider">{stat.title}</span>
              <div className="p-2.5 rounded-xl bg-[#d4ff59] text-[#1f2120] font-black shadow-xs">
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-5">
              {isLoading ? (
                <div className="h-9 w-28 bg-zinc-100 rounded-lg animate-pulse" />
              ) : (
                <div className="text-3xl font-extrabold text-[#1f2120] tracking-tight">{stat.value}</div>
              )}
              <div className="flex items-center gap-1.5 mt-2">
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                    stat.trendUp ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {stat.trendUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {stat.change}
                </span>
                <span className="text-xs font-medium text-zinc-400">{stat.period}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
