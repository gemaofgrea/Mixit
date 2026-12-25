"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { bannerApi, Banner } from "@/lib/api";

const DEFAULT_HERO_BANNERS: Banner[] = [
  {
    _id: "1",
    image:
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=85",
    name: "Golden Shell Hair Accessory",
  },
  {
    _id: "2",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
    name: "Green Tea Essence Lotion",
  },
  {
    _id: "3",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
    name: "Hydrating Mask Ritual",
  },
  {
    _id: "4",
    image:
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=85",
    name: "Gourmet Whipped Face Cream",
  },
  {
    _id: "5",
    image:
      "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=800&q=85",
    name: "Botanical Elixir Dropper Serums",
  },
];

const FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22800%22%20viewBox%3D%220%200%20600%20800%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23e8dfd5%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20fill%3D%22url(%23g)%22%20width%3D%22600%22%20height%3D%22800%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%23a89f91%22%20font-family%3D%22serif%22%20font-size%3D%2222%22%20letter-spacing%3D%222%22%3EMIVRA%3C%2Ftext%3E%3C%2Fsvg%3E";

export default function Hero() {
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_HERO_BANNERS);

  useEffect(() => {
    let isMounted = true;
    async function loadBanners() {
      try {
        const res = await bannerApi.getBanners();
        if (isMounted && res?.data && res.data.length > 0) {
          const activeOnly = res.data.filter((b) => b.isActive !== false);
          if (activeOnly.length > 0) {
            setBanners(activeOnly);
          }
        }
      } catch (err) {
        console.warn("Using fallback hero banners:", err);
      }
    }
    loadBanners();
    return () => {
      isMounted = false;
    };
  }, []);

  const displayBanners = Array.from({ length: 5 }, (_, i) => {
    return banners[i] || DEFAULT_HERO_BANNERS[i];
  });

  return (
    <main className="relative w-full bg-white pt-8 sm:pt-12 md:pt-14 pb-16 md:pb-24 overflow-hidden">
      {/* Background Decorative Curves matching reference */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <svg
          viewBox="0 0 1000 680"
          className="w-full h-full opacity-60"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Left sweeping curve passing down and curving under center */}
          <path
            d="M 160 -40 C 110 240, 200 520, 520 680"
            stroke="#d8d8d8"
            strokeWidth="0.9"
          />
          {/* Right sweeping curve arching across right side */}
          <path
            d="M 800 -40 C 750 200, 830 460, 1020 560"
            stroke="#d8d8d8"
            strokeWidth="0.9"
          />
        </svg>
      </div>

      {/* Hero Headline & Subtitle */}
      <div className="flex flex-col items-center text-center px-4 relative z-10">
        {/* 20 (arc) 14 element */}
        <div className="flex items-center justify-center gap-2 mb-6 md:mb-7">
          <span className="text-[11px] font-normal tracking-[0.18em] text-[#999]">20</span>
          <svg width="30" height="12" viewBox="0 0 30 12" className="text-[#bbb]">
            <path
              d="M 2 11 C 3 3, 27 3, 28 11"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </svg>
          <span className="text-[11px] font-normal tracking-[0.18em] text-[#999]">14</span>
        </div>

        {/* Main Headline */}
        <h1 className="font-cormorant font-normal text-[36px] sm:text-[48px] md:text-[58px] lg:text-[66px] leading-[1.08] tracking-[-0.01em] text-[#111] mb-5 md:mb-6">
          WE&apos;LL GIVE YOU 15% <br />
          BACK IN BONUSES<sup className="text-xl sm:text-2xl md:text-3xl font-light -top-4 md:-top-6 ml-0.5">+</sup>
        </h1>

        {/* SHOPPING Link with subtle underline */}
        <Link
          href="/makeup"
          className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] text-[#222] border-b border-[#222] pb-[3px] hover:text-gray-600 hover:border-gray-600 transition-colors uppercase inline-block mb-3 sm:mb-5 md:mb-7"
        >
          SHOPPING
        </Link>
      </div>

      {/* ── 5 Cards Fan Section (Reduced Image Height) ── */}
      <section className="relative w-full max-w-[1440px] h-[230px] sm:h-[290px] md:h-[360px] lg:h-[420px] xl:h-[450px] mx-auto overflow-hidden">
        {/* Card 1 — Far Left (Tilted -12°, bleeds slightly off left edge) */}
        <Link
          href="/makeup"
          className="group absolute w-[18.5%] left-[-2%] top-[28%] aspect-[160/170] bg-[#f5f1ed] shadow-[0_6px_20px_rgba(0,0,0,0.09)] overflow-hidden z-10 transition-transform duration-300 hover:scale-[1.03]"
          style={{ transform: "rotate(-12deg)" }}
        >
          <img
            src={displayBanners[0]?.image}
            alt={displayBanners[0]?.name || "Product 1"}
            loading="eager"
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = FALLBACK_SVG;
            }}
          />
        </Link>

        {/* Card 2 — Mid Left (Tilted +10°, overlaps Card 1) */}
        <Link
          href="/makeup"
          className="group absolute w-[23.5%] left-[10.5%] top-[22%] aspect-[205/195] bg-[#f5f1ed] shadow-[0_7px_22px_rgba(0,0,0,0.10)] overflow-hidden z-20 transition-transform duration-300 hover:scale-[1.03]"
          style={{ transform: "rotate(10deg)" }}
        >
          <img
            src={displayBanners[1]?.image}
            alt={displayBanners[1]?.name || "Product 2"}
            loading="eager"
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = FALLBACK_SVG;
            }}
          />
        </Link>

        {/* Card 3 — Center Hero (Tilted -12°, largest card, on top of Cards 2 & 4) */}
        <Link
          href="/makeup"
          className="group absolute w-[32.8%] left-[31%] top-[6%] aspect-[285/275] bg-[#f5f1ed] shadow-[0_10px_30px_rgba(0,0,0,0.12)] overflow-hidden z-30 transition-transform duration-300 hover:scale-[1.03]"
          style={{ transform: "rotate(-12deg)" }}
        >
          <img
            src={displayBanners[2]?.image}
            alt={displayBanners[2]?.name || "Product 3"}
            loading="eager"
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = FALLBACK_SVG;
            }}
          />
        </Link>

        {/* Card 4 — Mid Right (Tilted +10°, behind Card 3) */}
        <Link
          href="/makeup"
          className="group absolute w-[23.5%] right-[14%] top-[21%] aspect-[205/195] bg-[#f5f1ed] shadow-[0_7px_22px_rgba(0,0,0,0.10)] overflow-hidden z-20 transition-transform duration-300 hover:scale-[1.03]"
          style={{ transform: "rotate(10deg)" }}
        >
          <img
            src={displayBanners[3]?.image}
            alt={displayBanners[3]?.name || "Product 4"}
            loading="eager"
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = FALLBACK_SVG;
            }}
          />
        </Link>

        {/* Card 5 — Far Right (Tilted -12°, overlaps Card 4, bleeds slightly off right edge) */}
        <Link
          href="/makeup"
          className="group absolute w-[18.5%] right-[-2%] top-[28%] aspect-[160/175] bg-[#f5f1ed] shadow-[0_6px_20px_rgba(0,0,0,0.09)] overflow-hidden z-20 transition-transform duration-300 hover:scale-[1.03]"
          style={{ transform: "rotate(-12deg)" }}
        >
          <img
            src={displayBanners[4]?.image}
            alt={displayBanners[4]?.name || "Product 5"}
            loading="eager"
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = FALLBACK_SVG;
            }}
          />
        </Link>
      </section>
    </main>
  );
}
