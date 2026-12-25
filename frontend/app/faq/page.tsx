"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Plus, Minus } from "lucide-react";
import { apiRequest } from "@/lib/api";

const DEFAULT_FAQS = [
  {
    q: "Are your products cruelty-free?",
    a: "Yes, all MIVRA products are certified cruelty-free and vegan. We never test on animals at any stage of development.",
  },
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes 3–5 business days (free on orders over $50). Express 1–2 business day shipping is available at checkout.",
  },
  {
    q: "What is your return policy?",
    a: "We accept returns within 30 days of purchase for unused or gently tried products in their original packaging. Open a support request from your account to begin.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes, we ship to the United States, Canada, United Kingdom, France, India, and Kazakhstan. International transit times range from 7–14 business days.",
  },
  {
    q: "Are the ingredients natural?",
    a: "We combine cold-pressed botanical extracts with clinically validated, dermatologist-tested actives for maximum safety and visible results.",
  },
  {
    q: "How do I reset my password?",
    a: "Visit the Sign In page and click 'Forgot?' to receive a 6-digit password reset code via email.",
  },
];

export default function FAQPage() {
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    apiRequest<{ data?: Array<{ title: string; data?: { answer?: string } }> }>("/content/cms/faq")
      .then((res) => {
        if (active && res?.data && res.data.length > 0) {
          setFaqs(res.data.map((item) => ({ q: item.title, a: item.data?.answer || "" })));
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide text-center mb-4">
          FAQ
        </h1>
        <p className="text-center text-[10px] font-semibold text-gray-400 tracking-widest uppercase mb-16">
          Frequently Asked Questions
        </p>

        <div className="border-t border-black">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={`${faq.q}-${i}`} className="border-b border-gray-200">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full py-6 flex justify-between items-center text-left gap-4 hover:opacity-70 transition-opacity cursor-pointer"
                >
                  <h3 className="font-cormorant text-2xl md:text-3xl">{faq.q}</h3>
                  {isOpen ? (
                    <Minus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} />
                  ) : (
                    <Plus className="w-5 h-5 text-gray-400 shrink-0" strokeWidth={1.5} />
                  )}
                </button>
                {isOpen && (
                  <div className="pb-6 text-sm text-gray-600 max-w-2xl leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
