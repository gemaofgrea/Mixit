"use client";

import { useEffect, useState, useMemo } from "react";
import { Trash2, Download, Mail, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminSubmission, SubmissionStatus } from "@/features/admin/api/adminApi";

const DEFAULT_STATUSES: SubmissionStatus[] = [
  "Pending",
  "In Review",
  "Confirmed",
  "Approved",
  "Replied",
  "Completed",
  "Rejected",
  "Archived",
];

export default function SubmissionsView({
  title,
  subtitle,
  types,
  emptyText,
  statusOptions = DEFAULT_STATUSES,
}: {
  title: string;
  subtitle: string;
  types: string[];
  emptyText: string;
  statusOptions?: SubmissionStatus[];
}) {
  const [rows, setRows] = useState<AdminSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeType, setActiveType] = useState<string>(types[0]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    adminApi
      .getSubmissions(activeType)
      .then((res) => {
        const list = res || [];
        setRows(list);
        const notes: Record<string, string> = {};
        list.forEach((r) => {
          notes[r._id] = r.adminNotes || "";
        });
        setNoteDrafts(notes);
      })
      .catch((err: Error) => toast.error(err.message || "Failed to load submissions"))
      .finally(() => setIsLoading(false));
  }, [activeType]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchStatus = statusFilter === "ALL" || (r.status || "Pending") === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        (r.name || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        JSON.stringify(r.data || {}).toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const handleStatusChange = async (id: string, status: SubmissionStatus) => {
    setSavingId(id);
    try {
      const updated = await adminApi.updateSubmission(id, { status });
      setRows((prev) => prev.map((r) => (r._id === id ? { ...r, status: updated.status } : r)));
      toast.success(`Marked as ${status}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNote = async (id: string) => {
    setSavingId(id);
    try {
      const updated = await adminApi.updateSubmission(id, { adminNotes: noteDrafts[id] || "" });
      setRows((prev) => prev.map((r) => (r._id === id ? { ...r, adminNotes: updated.adminNotes } : r)));
      toast.success("Notes saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save note");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteSubmission(id);
      setRows((prev) => prev.filter((r) => r._id !== id));
      toast.success("Entry deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const escape = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csvRows = [
      ["Type", "Status", "Name", "Email", "Created At", "Notes", "Details"].join(","),
      ...filtered.map((r) =>
        [
          escape(r.type),
          escape(r.status || "Pending"),
          escape(r.name || ""),
          escape(r.email || ""),
          escape(new Date(r.createdAt).toISOString()),
          escape(r.adminNotes || ""),
          escape(
            Object.entries(r.data || {})
              .map(([k, v]) => `${k}: ${v}`)
              .join(" | ")
          ),
        ].join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mivra-${activeType}-submissions.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">{title}</h1>
          <p className="text-sm font-medium text-zinc-500 mt-1">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#e4e7ec] rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {types.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setActiveType(t);
                setStatusFilter("ALL");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer ${
                activeType === t ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-[#e4e7ec] shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or details..."
            className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-10 pr-4 py-2 text-sm text-[#1f2120]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2 text-xs font-bold text-[#1f2120]"
        >
          <option value="ALL">All Statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading records...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">{emptyText}</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filtered.map((row) => (
              <div key={row._id} className="p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                        {row.type}
                      </span>
                      {row.name && <span className="text-sm font-bold text-[#1f2120]">{row.name}</span>}
                      {row.email && <span className="text-xs text-zinc-500">{row.email}</span>}
                      <span className="text-[10px] text-zinc-400">
                        {new Date(row.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-zinc-600 pt-1">
                      {Object.entries(row.data || {}).map(([k, v]) =>
                        v ? (
                          <div key={k} className="break-words">
                            <span className="font-bold text-zinc-500 uppercase text-[10px] mr-1.5">{k}:</span>
                            <span>{String(v)}</span>
                          </div>
                        ) : null
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      disabled={savingId === row._id}
                      value={row.status || "Pending"}
                      onChange={(e) => handleStatusChange(row._id, e.target.value as SubmissionStatus)}
                      className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#1f2120] cursor-pointer"
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {row.email && (
                      <a
                        href={`mailto:${row.email}?subject=${encodeURIComponent(`Regarding your MIVRA ${row.type} inquiry`)}`}
                        className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100"
                        title="Reply via email"
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(row._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete submission"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={noteDrafts[row._id] ?? ""}
                    onChange={(e) => setNoteDrafts((p) => ({ ...p, [row._id]: e.target.value }))}
                    placeholder="Internal admin notes..."
                    className="flex-1 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 text-xs text-[#1f2120]"
                  />
                  <button
                    type="button"
                    disabled={savingId === row._id}
                    onClick={() => handleSaveNote(row._id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-[#1f2120] cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
