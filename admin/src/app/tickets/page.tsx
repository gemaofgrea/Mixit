"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminTicket } from "@/features/admin/api/adminApi";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | AdminTicket["status"]>("ALL");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingId, setSendingId] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getSupportTickets()
      .then((rows) => setTickets(rows || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load tickets"))
      .finally(() => setIsLoading(false));
  }, []);

  const handleStatus = async (id: string, status: AdminTicket["status"]) => {
    try {
      await adminApi.updateTicketStatus(id, status);
      setTickets((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
      toast.success(`Ticket marked as ${status}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update ticket");
    }
  };

  const handleReply = async (id: string) => {
    const msg = (replyDrafts[id] || "").trim();
    if (!msg) return;
    setSendingId(id);
    try {
      const res = await adminApi.replyTicket(id, msg);
      setTickets((prev) => prev.map((t) => (t._id === id ? res.data : t)));
      setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
      toast.success("Reply sent to customer");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setSendingId(null);
    }
  };

  const filtered = filter === "ALL" ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Support Tickets</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">Review, reply to, and resolve customer support requests.</p>
      </div>

      <div className="flex gap-2">
        {(["ALL", "Open", "In Progress", "Resolved"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === s ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="bg-white p-12 rounded-2xl border border-[#e4e7ec] text-center text-sm text-zinc-400">
            Loading support tickets...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-[#e4e7ec] text-center text-sm text-zinc-400">
            No tickets found.
          </div>
        ) : (
          filtered.map((t) => (
            <div key={t._id} className="bg-white p-5 rounded-2xl border border-[#e4e7ec] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-zinc-400">
                    <span className="font-mono text-[#1f2120]">{t.ticketId}</span>
                    <span>&bull;</span>
                    <span>{t.category}</span>
                    <span>&bull;</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1f2120]">{t.subject}</h3>
                  <p className="text-xs text-zinc-600 max-w-2xl">{t.message}</p>
                  {t.userId && (
                    <p className="text-[11px] text-zinc-400">
                      From: {`${t.userId.firstName || ""} ${t.userId.lastName || ""}`.trim()} ({t.userId.email})
                    </p>
                  )}
                </div>
                <select
                  value={t.status}
                  onChange={(e) => handleStatus(t._id, e.target.value as AdminTicket["status"])}
                  className="bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-[#1f2120] cursor-pointer shrink-0"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              {(t.replies || []).length > 0 && (
                <div className="space-y-2 border-t border-zinc-100 pt-3">
                  {t.replies!.map((rep, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-xs max-w-xl ${
                        rep.sender === "admin"
                          ? "bg-[#1f2120] text-[#d4ff59] ml-auto"
                          : "bg-zinc-100 text-zinc-800"
                      }`}
                    >
                      <p className="text-[10px] font-bold opacity-70 mb-0.5">
                        {rep.name} &bull; {new Date(rep.createdAt).toLocaleString()}
                      </p>
                      <p>{rep.message}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-zinc-100">
                <input
                  type="text"
                  value={replyDrafts[t._id] || ""}
                  onChange={(e) => setReplyDrafts((p) => ({ ...p, [t._id]: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && handleReply(t._id)}
                  placeholder="Write a reply to the customer..."
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-[#1f2120] focus:outline-none focus:border-zinc-500"
                />
                <button
                  type="button"
                  disabled={sendingId === t._id}
                  onClick={() => handleReply(t._id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> Reply
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
