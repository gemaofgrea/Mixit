"use client";

import { useEffect, useState } from "react";
import { X, Search as SearchIcon, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categoryApi, productApi } from "@/lib/api";
import { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function SearchDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen || popularSearches.length > 0) return;
    let active = true;
    categoryApi
      .getCategories({ limit: 6 })
      .then((res) => {
        if (active && res?.data) {
          setPopularSearches(res.data.filter((c) => !c.isDelete).map((c) => c.name));
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [isOpen, popularSearches.length]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await productApi.getProducts({ name: trimmed, limit: 8 });
        setResults(res?.data || []);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (results.length > 0) {
      onClose();
      router.push(`/product?id=${results[0]._id}`);
    } else {
      onClose();
      router.push(`/makeup?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white animate-in fade-in duration-200 overflow-y-auto">
      <div className="flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto">
        <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400">SEARCH MIVRA</span>
        <button
          type="button"
          onClick={onClose}
          className="p-2 hover:bg-[#F5F5F5] rounded-full transition-colors flex items-center justify-center cursor-pointer"
          aria-label="Close search"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-grow flex flex-col items-center w-full max-w-5xl mx-auto px-6 md:px-8 pt-6 pb-20">
        {/* Search Input */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-4xl flex items-center border-b-2 border-gray-200 focus-within:border-black transition-colors pb-4 mb-10 relative group"
        >
          <SearchIcon
            className="w-7 h-7 md:w-10 md:h-10 mr-4 md:mr-6 text-gray-300 group-focus-within:text-black transition-colors shrink-0"
            strokeWidth={1}
          />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full bg-transparent outline-none font-cormorant font-normal text-3xl md:text-6xl placeholder-gray-200"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-[10px] font-bold tracking-widest uppercase text-gray-400 hover:text-black ml-4 cursor-pointer"
            >
              Clear
            </button>
          )}
        </form>

        {/* Trending Searches (live categories) */}
        {popularSearches.length > 0 && (
          <div className="flex flex-col items-center mb-12">
            <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-4">
              EXPLORE CATEGORIES
            </span>
            <div className="flex gap-2.5 flex-wrap justify-center max-w-2xl">
              {popularSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="text-[10px] font-semibold tracking-widest uppercase border border-gray-200 bg-[#FAFAFA] rounded-full px-5 py-2.5 hover:border-black hover:bg-black hover:text-white transition-all cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Results */}
        {query.trim() && (
          <div className="w-full">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
              <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500">
                {isLoading ? "SEARCHING..." : `${results.length} RESULT${results.length === 1 ? "" : "S"}`}
              </span>
              <Link
                href={`/makeup?search=${encodeURIComponent(query.trim())}`}
                onClick={onClose}
                className="text-[10px] font-bold tracking-widest uppercase border-b border-black pb-0.5 hover:opacity-60"
              >
                VIEW ALL IN CATALOG
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="aspect-square bg-gray-100 rounded-sm mb-3" />
                    <div className="h-3 bg-gray-100 w-3/4 mb-2" />
                    <div className="h-3 bg-gray-100 w-1/3" />
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-12">
                No products matched &ldquo;{query}&rdquo;. Try another keyword.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {results.map((prod) => (
                  <div key={prod._id} className="group flex flex-col">
                    <Link
                      href={`/product?id=${prod._id}`}
                      onClick={onClose}
                      className="aspect-square bg-[#F5F5F5] rounded-sm overflow-hidden mb-3 relative block"
                    >
                      {prod.images?.[0] ? (
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 font-serif">
                          {prod.name}
                        </div>
                      )}
                    </Link>
                    <div className="flex items-start justify-between gap-2 mt-auto">
                      <div>
                        <Link
                          href={`/product?id=${prod._id}`}
                          onClick={onClose}
                          className="text-xs font-medium line-clamp-1 hover:opacity-70"
                        >
                          {prod.name}
                        </Link>
                        <p className="text-xs font-semibold mt-1">{formatPrice(prod.sellingPrice)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addItem(
                            {
                              id: prod._id,
                              name: prod.name,
                              price: prod.sellingPrice,
                              mrpPrice: prod.mrpPrice,
                              image: prod.images?.[0],
                            },
                            1,
                            true
                          );
                          onClose();
                        }}
                        className="p-2 border border-gray-200 rounded-full hover:border-black transition-colors cursor-pointer"
                        aria-label="Add to bag"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
