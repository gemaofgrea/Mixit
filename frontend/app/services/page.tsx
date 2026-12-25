"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SpaService } from "@/lib/data";
import { apiRequest } from "@/lib/api";

const CARD_COLORS = ["bg-[#F3EFEA]", "bg-[#EAEFF3]", "bg-[#F3EAEB]"];

export default function ServicesPage() {
  const [services, setServices] = useState<SpaService[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{
        slug?: string;
        title: string;
        data?: { time?: string; price?: string; desc?: string; image?: string; color?: string };
      }>;
    }>("/content/cms/service")
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        const mapped: SpaService[] = list.map((item, idx) => ({
          slug: item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
          title: item.title.toUpperCase(),
          desc: item.data?.desc || "",
          longDesc: item.data?.desc || "",
          time: item.data?.time || "60 MIN",
          price: item.data?.price || "FREE",
          priceNumeric: Number(String(item.data?.price || "0").replace(/[^\d.]/g, "")) || 0,
          color: item.data?.color || CARD_COLORS[idx % CARD_COLORS.length],
          image: item.data?.image || "",
          highlights: [],
        }));
        setServices(mapped);
      })
      .catch(() => {
        if (active) setServices([]);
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
      <main className="flex-grow max-w-[1200px] mx-auto w-full px-4 md:px-8 pt-24 pb-24">
        <div className="text-center mb-20">
          <h1 className="font-cormorant font-normal text-5xl md:text-7xl mb-6 tracking-wide">SERVICES</h1>
          <p className="text-[10px] text-gray-500 font-semibold tracking-widest uppercase">
            Elevate your self-care routine
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-16 text-xs tracking-widest uppercase text-gray-400">
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-16 border border-gray-200 rounded-sm">
            <p className="text-sm text-gray-500">
              No services published yet. Add treatments in Admin → Services.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {services.map((srv) => (
              <Link
                href={`/services/${srv.slug}`}
                key={srv.slug}
                className={`w-full ${srv.color} rounded-sm p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 group cursor-pointer hover:shadow-md transition-shadow`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-[10px] font-semibold tracking-widest uppercase bg-white/60 px-3 py-1 rounded-full">
                      {srv.time}
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest uppercase">{srv.price}</span>
                  </div>
                  <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-4 text-[#1a1a1a] tracking-wide">
                    {srv.title}
                  </h2>
                  <p className="text-sm text-gray-600 max-w-lg leading-relaxed">{srv.desc}</p>
                </div>
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <ArrowRight
                    className="w-4 h-4 md:w-5 md:h-5 text-black transform group-hover:-rotate-45 transition-transform duration-300"
                    strokeWidth={1}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
