"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categoryApi } from "@/lib/api";
import { Category } from "@/types/category";

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category");

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (selectedCategory) {
      router.replace(`/makeup?category=${encodeURIComponent(selectedCategory)}`);
      return;
    }

    async function loadCategories() {
      try {
        const res = await categoryApi.getCategories({ limit: 50 });
        if (res?.data) {
          setCategories(res.data.filter((c) => !c.isDelete));
        }
      } catch (err) {
        console.error("Failed to load shop categories:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCategories();
  }, [selectedCategory, router]);

  return (
    <div className="min-h-screen bg-[#F6F9F6] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-[1400px] mx-auto w-full px-4 md:px-8 pt-24 pb-24">
        <div className="text-center mb-16">
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-3">
            COLLECTIONS &amp; ESSENTIALS
          </span>
          <h1 className="font-cormorant font-normal text-5xl md:text-7xl tracking-wide">SHOP</h1>
        </div>

        {isLoading || selectedCategory ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="w-full aspect-square md:aspect-[4/5] bg-gray-200/60 rounded-sm animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-xs tracking-widest uppercase">
            No categories available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {categories.map((cat) => {
              const categoryHref = `/makeup?category=${encodeURIComponent(cat.slug || cat._id)}`;
              return (
                <Link
                  href={categoryHref}
                  key={cat._id}
                  className="group relative w-full aspect-square md:aspect-[4/5] rounded-sm overflow-hidden flex flex-col justify-end p-8 shadow-sm hover:shadow-xl transition-all cursor-pointer bg-stone-200"
                >
                  {cat.img_url && (
                    <img
                      src={cat.img_url}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="relative z-10 flex items-end justify-between w-full">
                    <div>
                      <h2 className="font-cormorant font-normal text-3xl md:text-4xl text-white drop-shadow-sm uppercase">
                        {cat.name}
                      </h2>
                      {cat.description && (
                        <p className="text-white/80 text-xs font-light line-clamp-1 mt-1 max-w-xs">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center transform translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 shrink-0">
                      <ArrowRight className="w-5 h-5 text-black" strokeWidth={1.5} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F9F6]" />}>
      <ShopContent />
    </Suspense>
  );
}
