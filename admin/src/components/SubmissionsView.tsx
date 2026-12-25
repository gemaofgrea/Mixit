"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminSubmission } from "@/features/admin/api/adminApi";

export default function SubmissionsView({
  title,
  subtitle,
  types,
  emptyText,
}: {
  title: string;
  subtitle: string;
  types: string[];
  emptyText: string;
}) {
  const [rows, setRows] = useState<AdminSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeType, setActiveType] = useState<string>(types[0]);

  useEffect(() => {
    setIsLoading(true);
    adminApi
      .getSubmissions(activeType)
      .then((res) => setRows(res || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load submissions"))
      .finally(() => setIsLoading(false));
  }, [activeType]);

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteSubmission(id);
      setRows((prev) => prev.filter((r) => r._id !== id));
      toast.success("Entry deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">{title}</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">{subtitle}</p>
      </div>

      {types.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveType(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer ${
                activeType === t ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading records...</div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">{emptyText}</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {rows.map((row) => (
              <div key={row._id} className="p-5 flex items-start justify-between gap-4">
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
                        <div key={k} className="truncate">
                          <span className="font-bold text-zinc-500 uppercase text-[10px] mr-1.5">{k}:</span>
                          <span>{String(v)}</span>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(row._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  aria-label="Delete submission"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

