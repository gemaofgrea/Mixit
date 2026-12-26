"use client";

import { useEffect, useState } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import StatCards from "@/components/StatCards";
import RevenueChart from "@/components/RevenueChart";
import RecentOrders from "@/components/RecentOrders";
import TopSellingProducts from "@/components/TopSellingProducts";
import { adminApi, DashboardData } from "@/features/admin/api/adminApi";

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [range, setRange] = useState<"3m" | "6m" | "12m">("6m");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    adminApi
      .getDashboard(range)
      .then((res) => setData(res))
      .catch((err: Error) => setError(err.message || "Failed to load dashboard metrics."))
      .finally(() => setIsLoading(false));
  }, [range]);

  return (
    <div className="space-y-6 pb-10">
      <DashboardHeader dashboard={data} range={range} onRangeChange={setRange} />

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-4 py-3 rounded-xl font-medium">
          {error}
        </div>
      )}

      <StatCards stats={data?.stats} isLoading={isLoading} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="col-span-12 lg:col-span-8">
          <RevenueChart data={data?.revenueChart || []} isLoading={isLoading} />
        </div>
        <div className="col-span-12 lg:col-span-4">
          <RecentOrders orders={data?.recentOrders || []} isLoading={isLoading} />
        </div>
      </div>

      <TopSellingProducts products={data?.topProducts || []} isLoading={isLoading} />
    </div>
  );
}
