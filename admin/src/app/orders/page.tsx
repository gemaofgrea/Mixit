"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Eye, X, Printer, Download, Truck } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminOrder } from "@/features/admin/api/adminApi";

const STATUSES: AdminOrder["status"][] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [courierDraft, setCourierDraft] = useState("");
  const [trackingDraft, setTrackingDraft] = useState("");

  const openOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setCourierDraft(order.courier || "");
    setTrackingDraft(order.trackingNumber || "");
  };

  const handleSaveTracking = async () => {
    if (!selectedOrder) return;
    setUpdatingId(selectedOrder._id);
    try {
      const res = await adminApi.updateOrderStatus(selectedOrder._id, {
        courier: courierDraft.trim(),
        trackingNumber: trackingDraft.trim(),
      });
      setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? res.order : o)));
      setSelectedOrder(res.order);
      toast.success("Tracking details saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save tracking");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = () => {
    if (orders.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["OrderID", "Customer", "Email", "Amount", "Status", "Courier", "Tracking", "Date"].join(","),
      ...orders.map((o) =>
        [
          esc(o._id),
          esc(o.recipient?.name),
          esc(o.recipient?.email),
          esc(o.amount),
          esc(o.status),
          esc(o.courier || ""),
          esc(o.trackingNumber || ""),
          esc(new Date(o.createdAt).toISOString()),
        ].join(",")
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mivra-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getOrders({
        status: statusFilter || undefined,
        name: search.trim() || undefined,
        page,
        limit: 20,
      });
      setOrders(res.data || []);
      setTotalPages(Math.max(1, res.pagination?.total_pages || 1));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, status: AdminOrder["status"]) => {
    setUpdatingId(orderId);
    try {
      await adminApi.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
      }
      toast.success(`Order updated to ${status}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Orders &amp; Fulfillment</h1>
          <p className="text-sm font-medium text-zinc-500 mt-1">Manage live customer orders, tracking numbers, and fulfillment status.</p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={orders.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#e4e7ec] rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#e4e7ec] shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search customer name..."
            className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-10 pr-4 py-2 text-sm text-[#1f2120] focus:outline-none focus:border-zinc-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2 text-sm font-semibold text-[#1f2120]"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="uppercase">
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-[#e4e7ec] text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="py-3.5 px-5">Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-5 font-mono font-bold text-[#1f2120]">#{order._id.slice(-8)}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#1f2120]">{order.recipient?.name || "Customer"}</p>
                      <p className="text-[11px] text-zinc-400">{order.recipient?.email}</p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-700">
                      {order.items?.reduce((s, i) => s + (i.quantity || 1), 0)}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#1f2120]">
                      ${Number(order.amount).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={updatingId === order._id || order.status === "cancelled"}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value as AdminOrder["status"])}
                        className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase text-[#1f2120] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => openOrder(order)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-[#1f2120] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-zinc-100 flex items-center justify-between text-xs">
            <span className="text-zinc-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Order Details</p>
                <h2 className="text-xl font-extrabold font-mono text-[#1f2120]">#{selectedOrder._id}</h2>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-1 bg-zinc-50 p-4 rounded-xl">
              <p className="font-bold text-[#1f2120]">{selectedOrder.recipient?.name}</p>
              <p className="text-zinc-600">{selectedOrder.recipient?.email} &bull; {selectedOrder.recipient?.phone}</p>
              <p className="text-zinc-600">{selectedOrder.recipient?.address} {selectedOrder.recipient?.pin}</p>
            </div>

            <div className="divide-y divide-zinc-100">
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <span>
                    <strong className="text-[#1f2120]">
                      {item.name || (typeof item.productId === "object" ? item.productId?.name : "Product")}
                    </strong>{" "}
                    &times; {item.quantity}
                    {(item.shade || item.size) && (
                      <span className="text-[10px] text-zinc-400 ml-2">
                        {[item.shade && `Shade: ${item.shade}`, item.size && `Size: ${item.size}`].filter(Boolean).join(" • ")}
                      </span>
                    )}
                  </span>
                  <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-200 text-sm font-extrabold">
              <span>Total</span>
              <span>${Number(selectedOrder.amount).toFixed(2)}</span>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" /> Shipment Tracking
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={courierDraft}
                  onChange={(e) => setCourierDraft(e.target.value)}
                  placeholder="Courier (e.g. DHL, FedEx)"
                  className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-[#1f2120]"
                />
                <input
                  type="text"
                  value={trackingDraft}
                  onChange={(e) => setTrackingDraft(e.target.value)}
                  placeholder="Tracking number"
                  className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-[#1f2120] font-mono"
                />
              </div>
              <button
                type="button"
                disabled={updatingId === selectedOrder._id}
                onClick={handleSaveTracking}
                className="w-full py-2 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-lg text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                Save Tracking Info
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1f2120] text-[#d4ff59] rounded-xl text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
