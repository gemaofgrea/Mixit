"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";
import { contentApi } from "@/lib/api";

export default function FeedbackPage() {
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!rating) {
      setError("Please select a satisfaction rating from 1 to 5.");
      return;
    }
    if (!comment.trim()) {
      setError("Please share a few words about your experience.");
      return;
    }
    setSubmitting(true);
    try {
      await contentApi.submitFeedback({
        rating,
        comment: comment.trim(),
        email: email.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide text-center mb-6">
          YOUR FEEDBACK
        </h1>
        <p className="text-center text-gray-500 text-sm mb-16 max-w-md mx-auto">
          We are constantly striving to perfect our formulas. Tell us what you think.
        </p>

        {submitted ? (
          <div className="max-w-lg mx-auto text-center bg-[#FAFAFA] border border-gray-100 p-12 rounded-sm">
            <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-7 h-7" />
            </div>
            <h2 className="font-cormorant text-3xl mb-2">THANK YOU</h2>
            <p className="text-sm text-gray-500">Your feedback helps shape future MIVRA collections.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-2xl mx-auto">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-sm">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-4">
              <label className="text-xs font-semibold tracking-widest uppercase">
                How satisfied are you?
              </label>
              <div className="flex justify-between border-b border-gray-200 pb-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`w-11 h-11 rounded-full border transition-colors text-sm font-medium cursor-pointer ${
                      rating === n
                        ? "bg-black text-white border-black"
                        : "border-gray-300 hover:border-black hover:bg-gray-50"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional, if you'd like a reply)"
              className="border-b border-gray-200 pb-3 text-sm outline-none focus:border-black transition-colors w-full"
            />
            <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us more about your experience..."
              rows={5}
              className="border border-gray-200 p-4 text-sm outline-none focus:border-black transition-colors w-full resize-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-black text-white px-8 py-4 rounded-full text-xs font-semibold tracking-widest hover:bg-gray-800 transition-colors w-full md:w-max cursor-pointer disabled:opacity-50"
            >
              {submitting ? "SUBMITTING..." : "SUBMIT REVIEW"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
