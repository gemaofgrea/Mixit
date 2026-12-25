"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Plus, Minus } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface FaqItem {
  q: string;
  a: string;
}

export default function FAQPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    apiRequest<{ data?: Array<{ title: string; data?: { answer?: string } }> }>("/content/cms/faq")
      .then((res) => {
        if (active) {
          setFaqs((res?.data || []).map((item) => ({ q: item.title, a: item.data?.answer || "" })));
        }
      })
      .catch(() => {
        if (active) setFaqs([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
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

        {isLoading ? (
          <div className="py-16 text-center text-xs uppercase tracking-widest text-gray-400">
            Loading FAQs...
          </div>
        ) : faqs.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400 border-t border-gray-200">
            No FAQs published yet. Add questions in Admin → FAQ Center.
          </div>
        ) : (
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
        )}
      </main>
      <Footer />
    </div>
  );
}
