"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";
import { contentApi } from "@/lib/api";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export default function ContactPage() {
  const { settings } = useStoreSettings();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await contentApi.submitContact({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Could not send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide text-center mb-4">
          CONTACT US
        </h1>
        {settings.supportEmail && (
          <p className="text-center text-xs text-gray-500 tracking-widest uppercase mb-14">
            Concierge:{" "}
            <a href={`mailto:${settings.supportEmail}`} className="text-black underline">
              {settings.supportEmail}
            </a>
          </p>
        )}

        <div className="bg-white p-8 md:p-16 rounded-sm shadow-sm border border-gray-100">
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-7 h-7" />
              </div>
              <h2 className="font-cormorant text-3xl mb-3">MESSAGE RECEIVED</h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Thank you for reaching out. Our concierge team will respond to {email} within 1 business day.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-sm">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="FIRST NAME*"
                  className="border-b border-gray-300 pb-3 text-xs tracking-widest outline-none focus:border-black transition-colors bg-transparent w-full"
                />
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="LAST NAME"
                  className="border-b border-gray-300 pb-3 text-xs tracking-widest outline-none focus:border-black transition-colors bg-transparent w-full"
                />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="EMAIL ADDRESS*"
                className="border-b border-gray-300 pb-3 text-xs tracking-widest outline-none focus:border-black transition-colors bg-transparent w-full mt-4"
              />
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="MESSAGE*"
                rows={4}
                className="border-b border-gray-300 pb-3 text-xs tracking-widest outline-none focus:border-black transition-colors bg-transparent w-full mt-4 resize-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#111111] text-white px-8 py-4 text-xs font-semibold tracking-widest mt-8 hover:bg-gray-800 transition-colors w-full md:w-max self-center rounded-full cursor-pointer disabled:opacity-50"
              >
                {submitting ? "SENDING..." : "SEND MESSAGE"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
