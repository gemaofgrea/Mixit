"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";
import { adminApi, CmsEntry, CmsKind } from "@/features/admin/api/adminApi";

export interface CmsFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
}

export default function CmsManager({
  kind,
  title,
  subtitle,
  titleLabel = "Title",
  fields,
}: {
  kind: CmsKind;
  title: string;
  subtitle: string;
  titleLabel?: string;
  fields: CmsFieldDef[];
}) {
  const [items, setItems] = useState<CmsEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemTitle, setItemTitle] = useState("");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getCms(kind)
      .then((res) => setItems(res || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load entries"))
      .finally(() => setIsLoading(false));
  }, [kind]);

  const openCreate = () => {
    setEditingId(null);
    setItemTitle("");
    setFormData({});
    setIsPublished(true);
    setIsOpen(true);
  };

  const openEdit = (entry: CmsEntry) => {
    setEditingId(entry._id);
    setItemTitle(entry.title);
    setFormData({ ...(entry.data || {}) });
    setIsPublished(entry.isPublished);
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        const updated = await adminApi.updateCms(kind, editingId, {
          title: itemTitle.trim(),
          data: formData,
          isPublished,
        });
        setItems((prev) => prev.map((it) => (it._id === editingId ? updated : it)));
        toast.success("Entry updated");
      } else {
        const created = await adminApi.createCms(kind, {
          title: itemTitle.trim(),
          data: formData,
          isPublished,
        });
        setItems((prev) => [created, ...prev]);
        toast.success("Entry created");
      }
      setIsOpen(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save entry");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteCms(kind, id);
      setItems((prev) => prev.filter((it) => it._id !== id));
      toast.success("Entry deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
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
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Entry
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading entries...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">
            No custom entries yet — click &ldquo;Add Entry&rdquo; to publish to MongoDB.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((item) => (
              <div key={item._id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#1f2120]">{item.title}</h3>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        item.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500 space-y-0.5">
                    {fields.slice(0, 3).map((f) =>
                      item.data?.[f.key] ? (
                        <p key={f.key} className="line-clamp-2">
                          <span className="font-bold text-zinc-600">{f.label}:</span> {item.data[f.key]}
                        </p>
                      ) : null
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                    aria-label="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-[#1f2120]">
                {editingId ? "Edit Entry" : "New Entry"}
              </h2>
              <button type="button" onClick={() => setIsOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1">{titleLabel}*</label>
                <input
                  required
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                />
              </div>
              {fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-zinc-500 mb-1">{f.label}</label>
                  {f.multiline ? (
                    <textarea
                      rows={3}
                      value={formData[f.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                    />
                  ) : (
                    <input
                      type="text"
                      value={formData[f.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2.5 text-sm text-[#1f2120]"
                    />
                  )}
                </div>
              ))}
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-black w-4 h-4"
                />
                Published (visible on storefront)
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Entry"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

