"use client";

import { useEffect, useState, useMemo } from "react";
import { Star, Trash2, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminReview } from "@/features/admin/api/adminApi";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<number>(0);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getReviews()
      .then((rows) => {
        const list = rows || [];
        setReviews(list);
        const drafts: Record<string, string> = {};
        list.forEach((r) => {
          drafts[r._id] = r.adminReply || "";
        });
        setReplyDrafts(drafts);
      })
      .catch((err: Error) => toast.error(err.message || "Failed to load reviews"))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (ratingFilter > 0 && r.rating !== ratingFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        (r.product?.name || "").toLowerCase().includes(q)
      );
    });
  }, [reviews, search, ratingFilter]);

  const handleReply = async (reviewId: string) => {
    const text = (replyDrafts[reviewId] || "").trim();
    if (!text) return;
    setSavingId(reviewId);
    try {
      const updated = await adminApi.replyReview(reviewId, text);
      setReviews((prev) => prev.map((r) => (r._id === reviewId ? updated : r)));
      toast.success("Reply published");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save reply");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await adminApi.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success("Review removed");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete review");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-[#1f2120] tracking-tight">Reviews &amp; Ratings</h1>
        <p className="text-sm font-medium text-zinc-500 mt-1">Filter, reply to, and moderate customer reviews synced from the storefront.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#e4e7ec] shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviewer, product, or comment..."
            className="w-full bg-zinc-50 border border-[#e4e7ec] rounded-xl pl-10 pr-4 py-2 text-sm text-[#1f2120]"
          />
        </div>
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(Number(e.target.value))}
          className="bg-zinc-50 border border-[#e4e7ec] rounded-xl px-4 py-2 text-xs font-bold text-[#1f2120]"
        >
          <option value={0}>All Ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} Star{n === 1 ? "" : "s"}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading reviews...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">No reviews match your filter.</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filtered.map((r) => (
              <div key={r._id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#1f2120]">{r.name}</span>
                      {r.isVerifiedPurchase && (
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                          Verified
                        </span>
                      )}
                      <span className="text-[11px] text-zinc-400">
                        on {r.product?.name || "Product"} &bull; {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-zinc-200"}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-zinc-600 max-w-2xl">{r.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(r._id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                    aria-label="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyDrafts[r._id] ?? ""}
                    onChange={(e) => setReplyDrafts((p) => ({ ...p, [r._id]: e.target.value }))}
                    placeholder="Write a public store reply..."
                    className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-[#1f2120]"
                  />
                  <button
                    type="button"
                    disabled={savingId === r._id}
                    onClick={() => handleReply(r._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#d4ff59] hover:bg-[#c3f542] text-[#1f2120] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" /> {r.adminReply ? "Update Reply" : "Reply"}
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
