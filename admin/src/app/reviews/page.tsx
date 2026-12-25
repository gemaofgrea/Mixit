"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi, AdminReview } from "@/features/admin/api/adminApi";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getReviews()
      .then((rows) => setReviews(rows || []))
      .catch((err: Error) => toast.error(err.message || "Failed to load reviews"))
      .finally(() => setIsLoading(false));
  }, []);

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
        <p className="text-sm font-medium text-zinc-500 mt-1">Moderate customer reviews synced from the storefront.</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#e4e7ec] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-zinc-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-sm text-zinc-400">No reviews posted yet.</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {reviews.map((r) => (
              <div key={r._id} className="p-5 flex items-start justify-between gap-4">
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
