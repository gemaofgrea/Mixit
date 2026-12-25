"use client";

import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { categoryApi } from "@/lib/api";
import { Category } from "@/types/category";

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const res = await categoryApi.getCategories({ limit: 12 });
        if (isMounted && res?.data) {
          setCategories(res.data.filter((c) => !c.isDelete));
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 320;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-8 py-20 border-t border-gray-100">
      <div className="flex items-end justify-between mb-12">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
            CURATED RITUALS
          </span>
          <h2 className="font-cormorant font-normal text-4xl md:text-5xl">CATEGORIES</h2>
        </div>

        <div className="flex items-center gap-8">
          <Link
            href="/shop"
            className="hidden md:block text-xs font-semibold tracking-widest border-b border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors uppercase"
          >
            VIEW ALL
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleScroll("left")}
              aria-label="Scroll left"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:border-black transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => handleScroll("right")}
              aria-label="Scroll right"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:border-black transition-colors"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="w-full aspect-square bg-gray-100 rounded-sm mb-4"></div>
              <div className="h-6 bg-gray-100 rounded w-2/3 mb-2"></div>
              <div className="h-3 bg-gray-100 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-xs uppercase tracking-widest">
          No categories found.
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="grid grid-flow-col auto-cols-[80%] sm:auto-cols-[45%] lg:auto-cols-[23.5%] gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-4"
          style={{ scrollbarWidth: "none" }}
        >
          {categories.map((cat) => {
            const categoryHref = `/shop?category=${encodeURIComponent(cat.slug || cat._id)}`;

            return (
              <Link
                key={cat._id}
                href={categoryHref}
                className="group cursor-pointer flex flex-col"
              >
                <div className="w-full aspect-square bg-[#F5F5F5] rounded-sm overflow-hidden relative mb-4">
                  {cat.img_url ? (
                    <img
                      src={cat.img_url}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-stone-100 text-gray-400 font-serif text-2xl">
                      {cat.name.charAt(0)}
                    </div>
                  )}

                  {/* Dark subtle vignette on hover */}
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Bottom link prompt */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-[10px] font-bold tracking-widest uppercase bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-black">
                      EXPLORE
                    </span>
                    <div className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5 text-black" strokeWidth={1.5} />
                    </div>
                  </div>
                </div>

                <h3 className="text-xl font-cormorant font-normal tracking-wide uppercase group-hover:opacity-70 transition-opacity">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="text-[11px] text-gray-400 line-clamp-1 mt-1 font-light">
                    {cat.description}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
