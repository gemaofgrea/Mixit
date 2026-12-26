"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Package, ArrowRight, Printer } from "lucide-react";
import { orderApi } from "@/lib/api";
import { Order, OrderStatus } from "@/types/order";
import { useCurrency } from "@/context/CurrencyContext";

type TabKey = "ALL" | "ACTIVE" | "COMPLETED" | "CANCELED";

const ACTIVE_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped"];
const COMPLETED_STATUSES: OrderStatus[] = ["delivered"];
const CANCELED_STATUSES: OrderStatus[] = ["cancelled"];

export default function MyOrders() {
  const { formatPrice } = useCurrency();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedTab, setSelectedTab] = useState<TabKey>("ALL");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await orderApi.getUserOrders({ limit: 50 });
      setOrders(res?.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load your orders.");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      const res = await orderApi.cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: res.order.status } : o))
      );
    } catch (err: any) {
      setError(err.message || "Could not cancel order.");
    } finally {
      setCancellingId(null);
    }
  };

  const counts = useMemo(() => {
    let active = 0;
    let completed = 0;
    let canceled = 0;

    orders.forEach((o) => {
      const s = (o.status || "").toLowerCase() as OrderStatus;
      if (ACTIVE_STATUSES.includes(s)) active++;
      else if (COMPLETED_STATUSES.includes(s)) completed++;
      else if (CANCELED_STATUSES.includes(s)) canceled++;
    });

    return { all: orders.length, active, completed, canceled };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (selectedTab === "ALL") return orders;
    return orders.filter((o) => {
      const s = (o.status || "").toLowerCase() as OrderStatus;
      if (selectedTab === "ACTIVE") return ACTIVE_STATUSES.includes(s);
      if (selectedTab === "COMPLETED") return COMPLETED_STATUSES.includes(s);
      if (selectedTab === "CANCELED") return CANCELED_STATUSES.includes(s);
      return true;
    });
  }, [orders, selectedTab]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "ALL", label: `ALL (${counts.all})` },
    { key: "ACTIVE", label: `ACTIVE (${counts.active})` },
    { key: "COMPLETED", label: `COMPLETED (${counts.completed})` },
    { key: "CANCELED", label: `CANCELED (${counts.canceled})` },
  ];

  const getStatusDisplay = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return { label: "Pending", className: "text-amber-800 bg-amber-50" };
      case "confirmed":
        return { label: "Confirmed", className: "text-blue-800 bg-blue-50" };
      case "processing":
        return { label: "Processing", className: "text-amber-700 bg-amber-50" };
      case "shipped":
        return { label: "Shipped", className: "text-purple-800 bg-purple-50" };
      case "delivered":
        return { label: "Delivered", className: "text-emerald-800 bg-emerald-50" };
      case "cancelled":
        return { label: "Cancelled", className: "text-red-800 bg-red-50" };
      default:
        return { label: status || "Pending", className: "text-gray-800 bg-gray-50" };
    }
  };

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  };

  const formatLongDate = (dateStr?: string | Date) => {
    if (!dateStr) return "To be confirmed";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="w-full h-full">
      <h1 className="font-cormorant font-normal text-3xl md:text-4xl mb-8">MY ORDERS</h1>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-sm">
          {error}
        </div>
      )}

      <div className="flex items-center gap-8 border-b border-gray-200 mb-8 overflow-x-auto pb-4 md:pb-0 no-scrollbar">
        {tabs.map((tab) => {
          const isActive = selectedTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedTab(tab.key)}
              className={`text-xs font-semibold tracking-widest uppercase whitespace-nowrap transition-colors pb-3 border-b-2 cursor-pointer ${
                isActive
                  ? "text-black border-black font-bold"
                  : "text-gray-400 border-transparent hover:text-black hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-gray-400 uppercase tracking-widest">
            Loading your orders...
          </span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center bg-[#FBFBFB] border border-gray-100 rounded-sm p-8">
          <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
            <Package className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h3 className="font-cormorant text-2xl uppercase mb-2">
            NO {selectedTab === "ALL" ? "" : `${selectedTab} `}ORDERS
          </h3>
          <p className="text-xs text-gray-500 mb-6 max-w-sm">
            {orders.length === 0
              ? "You haven't placed any orders yet. Explore our latest beauty rituals to get started."
              : "You currently have no orders under this filter."}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#1D1D1D] text-white px-8 py-3 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase"
          >
            START SHOPPING
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {filteredOrders.map((order) => {
            const statusInfo = getStatusDisplay(order.status);
            const totalItemsCount = order.items?.reduce((acc, item) => acc + (item.quantity || 1), 0);
            const canCancel = ["pending", "confirmed", "processing"].includes(
              (order.status || "").toLowerCase()
            );

            return (
              <div key={order._id} className="border border-gray-100 bg-white p-6 md:p-8 rounded-sm shadow-sm">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-3 px-2">
                  <div>ORDER</div>
                  <div className="md:text-center">ORDER DATE</div>
                  <div className="md:text-center">ORDER COST</div>
                  <div className="md:text-right">STATUS</div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium text-[#111111] mb-6 px-2 pb-4 border-b border-gray-100 items-center">
                  <div className="font-bold font-mono text-[11px] break-all">#{order._id}</div>
                  <div className="md:text-center">{formatDate(order.createdAt)}</div>
                  <div className="md:text-center font-bold">{formatPrice(order.amount)}</div>
                  <div className="md:text-right">
                    <span className={`inline-block px-2.5 py-1 rounded-sm text-[10px] font-semibold tracking-wider uppercase ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                </div>

                {/* Order Progress Timeline */}
                {order.status !== "cancelled" && (
                  <div className="mb-8 px-2">
                    <div className="grid grid-cols-5 gap-1">
                      {(["pending", "confirmed", "processing", "shipped", "delivered"] as const).map((step, idx) => {
                        const orderSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];
                        const curIdx = orderSteps.indexOf((order.status || "pending").toLowerCase());
                        const done = curIdx >= idx;
                        return (
                          <div key={step} className="flex flex-col items-center gap-1.5">
                            <div className={`w-full h-1 rounded-full ${done ? "bg-black" : "bg-gray-200"}`} />
                            <span className={`text-[9px] uppercase tracking-wider font-semibold ${done ? "text-black" : "text-gray-300"}`}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-col divide-y divide-gray-100 mb-8">
                  {order.items?.map((item, idx) => {
                    const prodObj =
                      typeof item.productId === "object" && item.productId !== null
                        ? item.productId
                        : null;
                    const prodId =
                      typeof item.productId === "string" ? item.productId : prodObj?._id || "";
                    const prodName = prodObj?.name || item.name || "Product";
                    const prodImage = prodObj?.images?.[0] || item.image || "";

                    return (
                      <div key={item._id || idx} className="grid grid-cols-12 gap-4 items-center py-4 px-2">
                        <div className="col-span-8 flex items-center gap-4 md:gap-6">
                          <Link
                            href={prodId ? `/product?id=${prodId}` : "/shop"}
                            className="w-16 h-20 bg-[#F5F5F5] rounded-sm flex items-center justify-center p-2 shrink-0 overflow-hidden"
                          >
                            {prodImage ? (
                              <img src={prodImage} alt={prodName} className="w-full h-full object-cover mix-blend-multiply" />
                            ) : (
                              <span className="text-[9px] text-gray-400">Item</span>
                            )}
                          </Link>
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wide mb-1 line-clamp-1">
                              {prodName}
                            </h4>
                            <p className="text-[10px] text-gray-400 font-mono">
                              Qty: {item.quantity}
                              {item.shade ? ` • Shade: ${item.shade}` : ""}
                              {item.size ? ` • Size: ${item.size}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="col-span-4 text-right text-xs font-bold">
                          {formatPrice(item.price)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-100 pt-6 bg-stone-50/50 p-4 rounded-sm mb-5">
                  <div>
                    <h4 className="text-[10px] font-bold tracking-widest uppercase mb-1">DELIVERY ADDRESS</h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-light">
                      <span className="font-medium text-gray-900 block">{order.recipient?.name}</span>
                      {order.recipient?.address}
                      {order.recipient?.pin ? ` • ${order.recipient.pin}` : ""}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold tracking-widest uppercase mb-1">ESTIMATED DELIVERY</h4>
                    <p className="text-xs text-gray-600 font-light">{formatLongDate(order.deliveryDate)}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold tracking-widest uppercase mb-1">
                      METHOD ({totalItemsCount} {totalItemsCount === 1 ? "item" : "items"})
                    </h4>
                    <p className="text-xs text-gray-600 font-light uppercase tracking-wider">
                      {order.deliveryMethod === "express" ? "Express Delivery" : "Standard Delivery"}
                    </p>
                    {order.trackingNumber && (
                      <p className="text-[11px] text-black font-mono mt-1.5">
                        {order.courier ? `${order.courier}: ` : ""}
                        {order.trackingNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 border border-gray-300 px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase hover:border-black transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Invoice
                  </button>
                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === order._id}
                      onClick={() => handleCancelOrder(order._id)}
                      className="border border-red-200 text-red-700 px-5 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === order._id ? "CANCELLING..." : "CANCEL ORDER"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
