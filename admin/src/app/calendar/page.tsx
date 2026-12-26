"use client";

import { useEffect, useState, useMemo } from "react";
import { Calendar as CalendarIcon, List, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminSubmission, SubmissionStatus } from "@/features/admin/api/adminApi";

const BOOKING_STATUSES: SubmissionStatus[] = ["Pending", "Confirmed", "Completed", "Rejected", "Archived"];

export default function CalendarPage() {
  const [bookings, setBookings] = useState<AdminSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<"schedule" | "list">("schedule");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    adminApi
      .getSubmissions("booking")
      .then((res) => setBookings(res || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load bookings"))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      bookings.filter((b) => statusFilter === "ALL" || (b.status || "Pending") === statusFilter),
    [bookings, statusFilter]
  );

  const groupedByDate = useMemo(() => {
    const map = new Map<string, AdminSubmission[]>();
    filtered.forEach((b) => {
      const dateKey = String(b.data?.date || "Unscheduled");
      const list = map.get(dateKey) || [];
      list.push(b);
      map.set(dateKey, list);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const handleStatus = async (id: string, status: SubmissionStatus) => {
    try {
      const updated = await adminApi.updateSubmission(id, { status });
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: updated.status } : b)));
      toast.success(`Booking marked ${status}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update booking");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteSubmission(id);
      setBookings((prev) => prev.filter((b) => b._id !== id));
      toast.success("Booking removed");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete booking");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Spa &amp; Booking Calendar</h1>
          <p className="text-sm font-medium text-zinc-500 mt-1">Manage live appointment requests submitted via /book.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("schedule")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              view === "schedule" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" /> Schedule
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              view === "list" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
            }`}
          >
            <List className="w-3.5 h-3.5" /> List
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", ...BOOKING_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              statusFilter === s ? "bg-[#1f2120] text-[#d4ff59]" : "bg-white border border-zinc-200 text-zinc-600"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="bg-white p-12 rounded-2xl border border-[#e4e7ec] text-center text-sm text-zinc-400">Loading bookings...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#e4e7ec] text-center text-sm text-zinc-400">No appointment bookings found.</div>
      ) : view === "schedule" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden flex flex-col">
              <div className="bg-zinc-50 border-b border-[#e4e7ec] px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#1f2120]">{dateKey}</span>
                <span className="text-[10px] font-bold bg-[#d4ff59] text-[#1f2120] px-2 py-0.5 rounded-full">
                  {items.length} apt{items.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="divide-y divide-zinc-100">
                {items.map((b) => (
                  <div key={b._id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#1f2120] uppercase">{String(b.data?.service || "Service").replace(/-/g, " ")}</p>
                        <p className="text-[11px] text-zinc-500">{b.name} &bull; {String(b.data?.time || "")}</p>
                        {b.data?.phone ? <p className="text-[11px] text-zinc-400">{String(b.data.phone)}</p> : null}
                      </div>
                      <select
                        value={b.status || "Pending"}
                        onChange={(e) => handleStatus(b._id, e.target.value as SubmissionStatus)}
                        className="bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-[10px] font-bold text-[#1f2120]"
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    {b.data?.notes ? <p className="text-[11px] text-zinc-600 bg-zinc-50 p-2 rounded-lg">{String(b.data.notes)}</p> : null}
                    <div className="flex items-center gap-2 pt-1">
                      {b.email && (
                        <a href={`mailto:${b.email}?subject=${encodeURIComponent("Your MIVRA Appointment Confirmation")}`} className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700 hover:underline">
                          <Mail className="w-3.5 h-3.5" /> Email
                        </a>
                      )}
                      <button type="button" onClick={() => handleDelete(b._id)} className="ml-auto text-rose-600 hover:underline text-[11px] font-bold cursor-pointer">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs divide-y divide-zinc-100">
          {filtered.map((b) => (
            <div key={b._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-[#1f2120]">
                  {b.name} — <span className="uppercase">{String(b.data?.service || "").replace(/-/g, " ")}</span>
                </p>
                <p className="text-zinc-500">
                  {String(b.data?.date || "")} ({String(b.data?.time || "")}) &bull; {b.email} &bull; {String(b.data?.phone || "")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={b.status || "Pending"}
                  onChange={(e) => handleStatus(b._id, e.target.value as SubmissionStatus)}
                  className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#1f2120]"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button type="button" onClick={() => handleDelete(b._id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer" aria-label="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
