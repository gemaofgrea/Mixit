"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { contentApi, SupportTicket } from "@/lib/api";

type Tab = "ALL" | "OPEN" | "CLOSED";

export default function MyRequests() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Order Support");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const handleReply = async (id: string) => {
    const msg = (replyDrafts[id] || "").trim();
    if (!msg) return;
    setReplyingId(id);
    try {
      const res = await contentApi.replySupportTicket(id, msg);
      setTickets((prev) => prev.map((t) => (t._id === id ? res.data : t)));
      setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
    } catch (err: any) {
      setError(err.message || "Failed to send reply.");
    } finally {
      setReplyingId(null);
    }
  };

  useEffect(() => {
    contentApi
      .getSupportTickets()
      .then((res) => setTickets(res?.data || []))
      .catch(() => setTickets([]))
      .finally(() => setIsLoading(false));
  }, []);

  const counts = useMemo(() => {
    const open = tickets.filter((t) => t.status !== "Resolved").length;
    const closed = tickets.filter((t) => t.status === "Resolved").length;
    return { all: tickets.length, open, closed };
  }, [tickets]);

  const filtered = useMemo(() => {
    if (tab === "ALL") return tickets;
    if (tab === "OPEN") return tickets.filter((t) => t.status !== "Resolved");
    return tickets.filter((t) => t.status === "Resolved");
  }, [tickets, tab]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!subject.trim() || !message.trim()) {
      setError("Please fill in subject and message.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await contentApi.createSupportTicket({
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      setTickets((prev) => [res.data, ...prev]);
      setSubject("");
      setMessage("");
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <h1 className="font-cormorant font-normal text-3xl md:text-4xl">MY REQUESTS</h1>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="text-[10px] font-semibold tracking-widest uppercase border-b border-black pb-1 hover:text-gray-500 transition-colors self-start md:self-end cursor-pointer"
        >
          NEW REQUEST
        </button>
      </div>

      <div className="flex items-center gap-8 border-b border-gray-200 mb-8">
        {(
          [
            { key: "ALL", label: `ALL (${counts.all})` },
            { key: "OPEN", label: `OPEN (${counts.open})` },
            { key: "CLOSED", label: `CLOSED (${counts.closed})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`text-xs font-semibold tracking-widest uppercase whitespace-nowrap pb-2 border-b-2 transition-colors cursor-pointer ${
              tab === item.key ? "text-black border-black" : "text-gray-400 border-transparent hover:text-black"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs uppercase tracking-widest text-gray-400">
          Loading requests...
        </div>
      ) : filtered.length > 0 ? (
        <>
          <div className="hidden md:grid grid-cols-4 gap-4 text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-4 px-2">
            <div>REQUEST ID</div>
            <div>DATE</div>
            <div className="col-span-2">SUBJECT / STATUS</div>
          </div>

          <div className="flex flex-col border-t md:border-t-0 border-gray-100">
            {filtered.map((req) => {
              const isOpen = expandedId === req._id;
              const statusColor =
                req.status === "Resolved"
                  ? "text-emerald-700"
                  : req.status === "In Progress"
                  ? "text-amber-600"
                  : "text-blue-700";

              return (
                <div key={req._id} className="border-b border-gray-100">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : req._id)}
                    className="w-full text-left grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4 text-xs font-medium text-[#111111] py-5 px-2 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold font-mono">{req.ticketId}</div>
                    <div className="text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</div>
                    <div className="md:col-span-2 flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {req.subject}
                      </span>
                      <span className={`${statusColor} font-semibold uppercase text-[10px] tracking-widest`}>
                        {req.status}
                      </span>
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-5 pt-3 bg-[#FAFAFA] text-xs text-gray-600 leading-relaxed space-y-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-1">
                          Category: {req.category}
                        </span>
                        <p>{req.message}</p>
                      </div>

                      {(req.replies || []).length > 0 && (
                        <div className="space-y-2 border-t border-gray-200 pt-3">
                          {req.replies!.map((rep, idx) => (
                            <div
                              key={idx}
                              className={`p-3 rounded-sm max-w-lg ${
                                rep.sender === "admin"
                                  ? "bg-white border border-gray-200 text-black"
                                  : "bg-black text-white ml-auto"
                              }`}
                            >
                              <p className="text-[9px] font-bold uppercase tracking-widest opacity-60 mb-1">
                                {rep.name} &bull; {new Date(rep.createdAt).toLocaleString()}
                              </p>
                              <p>{rep.message}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2 pt-2 border-t border-gray-200">
                        <input
                          type="text"
                          value={replyDrafts[req._id] || ""}
                          onChange={(e) => setReplyDrafts((p) => ({ ...p, [req._id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && handleReply(req._id)}
                          placeholder="Add a follow-up reply..."
                          className="flex-1 bg-white border border-gray-300 rounded-sm px-3 py-2 text-xs outline-none focus:border-black"
                        />
                        <button
                          type="button"
                          disabled={replyingId === req._id}
                          onClick={() => handleReply(req._id)}
                          className="bg-black text-white px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest cursor-pointer disabled:opacity-50"
                        >
                          {replyingId === req._id ? "..." : "SEND"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-12 border border-gray-100 bg-[#FBFBFB] rounded-sm text-center">
          <p className="text-sm text-gray-500 mb-4">You have no support requests here.</p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1D1D1D] text-white px-6 py-2.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black cursor-pointer"
          >
            Create Request
          </button>
        </div>
      )}

      {/* New Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-md rounded-sm shadow-2xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-cormorant text-3xl">NEW REQUEST</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black"
                >
                  <option>Order Support</option>
                  <option>Returns &amp; Refunds</option>
                  <option>Shipping Question</option>
                  <option>Product Inquiry</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-1">
                  Subject*
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary"
                  className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-1">
                  Message*
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe how we can help..."
                  className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#1D1D1D] text-white py-3.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black cursor-pointer disabled:opacity-50"
              >
                {submitting ? "SUBMITTING..." : "SUBMIT REQUEST"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
