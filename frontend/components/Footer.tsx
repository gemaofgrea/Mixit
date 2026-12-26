"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { contentApi } from "@/lib/api";
import { useCurrency, CurrencyCode } from "@/context/CurrencyContext";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export default function Footer() {
  const { currency, setCurrency } = useCurrency();
  const { settings } = useStoreSettings();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await contentApi.subscribeNewsletter(email.trim());
      setStatus({ type: "success", text: res.message || "Subscribed!" });
      setEmail("");
    } catch (err: any) {
      setStatus({ type: "error", text: err.message || "Subscription failed." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="w-full bg-[#FAFAFA] pt-20 pb-10 px-8 text-[#111111] mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-24">
          {/* Newsletter Column */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider leading-relaxed mb-8 pr-8 text-gray-500">
              ENTER YOUR EMAIL ADDRESS TO BE THE FIRST TO HEAR ABOUT NEW PRODUCTS, LAUNCHES, AND CURRENT OFFERS.
            </h3>
            <form onSubmit={handleSubscribe} className="max-w-sm">
              <div className="flex items-end border-b border-black pb-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-MAIL"
                  className="w-full bg-transparent outline-none text-xs tracking-widest placeholder:text-gray-400"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe to newsletter"
                  className="text-black hover:text-gray-500 transition-colors cursor-pointer disabled:opacity-40"
                >
                  {status?.type === "success" ? (
                    <Check className="w-5 h-5 text-emerald-700" strokeWidth={1.5} />
                  ) : (
                    <ArrowRight className="w-5 h-5" strokeWidth={1} />
                  )}
                </button>
              </div>
              {status && (
                <p
                  className={`text-[11px] mt-2 ${
                    status.type === "success" ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {status.text}
                </p>
              )}
            </form>
          </div>

          {/* Links Columns */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-6">TO THE CUSTOMER</h4>
              <ul className="flex flex-col gap-4 text-xs font-medium text-gray-600">
                <li><Link href="/blog" className="hover:text-black transition-colors">Blog</Link></li>
                <li><Link href="/loyalty" className="hover:text-black transition-colors">Loyalty Program</Link></li>
                <li><Link href="/shipping" className="hover:text-black transition-colors">Shipping and Payment</Link></li>
                <li><Link href="/faq" className="hover:text-black transition-colors">FAQ</Link></li>
                <li><Link href="/feedback" className="hover:text-black transition-colors">Feedback</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-6">PRODUCTS</h4>
              <ul className="flex flex-col gap-4 text-xs font-medium text-gray-600">
                <li><Link href="/where-to-buy" className="hover:text-black transition-colors">Where to Buy</Link></li>
                <li><Link href="/skin-analysis" className="hover:text-black transition-colors">Skin Analysis</Link></li>
                <li><Link href="/distributor" className="hover:text-black transition-colors">Distributor in Kazakhstan</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-6">COMPANY</h4>
              <ul className="flex flex-col gap-4 text-xs font-medium text-gray-600">
                <li><Link href="/brand" className="hover:text-black transition-colors">About the Brand</Link></li>
                <li><Link href="/careers" className="hover:text-black transition-colors">Careers at MIVRA</Link></li>
                <li><Link href="/contact" className="hover:text-black transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-6">WEBSITE DOCUMENTS</h4>
              <ul className="flex flex-col gap-4 text-xs font-medium text-gray-600">
                <li><Link href="/legal/cookie" className="hover:text-black transition-colors">Cookie Policy</Link></li>
                <li><Link href="/legal/privacy" className="hover:text-black transition-colors">Personal Data Processing</Link></li>
                <li><Link href="/legal/offer" className="hover:text-black transition-colors">Offer</Link></li>
                <li><Link href="/legal/loyalty-terms" className="hover:text-black transition-colors">Loyalty Program Terms</Link></li>
                <li><Link href="/legal/terms" className="hover:text-black transition-colors">User Agreement</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 gap-8 border-t border-gray-200/70">
          <Link
            href="/"
            className="text-4xl md:text-6xl font-cormorant font-normal tracking-[0.2em] flex items-center hover:opacity-80 transition-opacity"
          >
            MI
            <span className="mx-1 md:mx-1.5 w-6 h-6 md:w-9 md:h-9 bg-black flex items-center justify-center relative shadow-sm rounded-sm shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full text-white opacity-90 p-[5px] md:p-[7px]"
                stroke="currentColor"
                strokeWidth="1.75"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6L12 18L20 6" />
              </svg>
            </span>
            RA
          </Link>

          <div className="md:w-1/3 flex justify-center">
            <ul className="flex flex-col gap-2 text-xs font-semibold tracking-widest uppercase text-gray-600 text-center">
              <li>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors">
                  INSTAGRAM
                </a>
              </li>
              <li>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors">
                  TWITTER / X
                </a>
              </li>
              <li>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors">
                  FACEBOOK
                </a>
              </li>
            </ul>
          </div>

          <div className="md:w-1/3 flex flex-col items-center md:items-end gap-2">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Currency selector"
              className="bg-transparent border border-gray-300 rounded-sm px-2.5 py-1 text-[10px] font-semibold tracking-widest uppercase text-gray-700 focus:outline-none focus:border-black cursor-pointer"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
            <p className="text-[10px] font-medium text-gray-500">
              © 2026 {settings.storeName}. All rights reserved
            </p>
            {settings.supportEmail && (
              <a
                href={`mailto:${settings.supportEmail}`}
                className="text-[10px] text-gray-400 hover:text-black transition-colors"
              >
                {settings.supportEmail}
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
