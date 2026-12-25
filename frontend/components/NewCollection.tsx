"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ShoppingBag, Heart, Star } from "lucide-react";
import Link from "next/link";
import { productApi } from "@/lib/api";
import { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function NewCollection() {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    productApi
      .getProducts({ limit: 3, page, sort: "newest" })
      .then((res) => {
        if (isMounted) {
          setProducts(res?.data || []);
          setHasMore(Boolean(res?.pagination?.has_more));
        }
      })
      .catch((err) => console.error("NewCollection error:", err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [page]);

  const featured = products[0];
  const secondary = products.slice(1);

  return (
    <section className="w-full max-w-7xl mx-auto px-8 py-20 border-t border-gray-100">
      <div className="flex items-end justify-between mb-12">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
            LATEST DROPS
          </span>
          <h2 className="font-cormorant font-normal text-4xl md:text-5xl">NEW COLLECTION</h2>
        </div>
        <div className="flex items-center gap-8">
          <Link
            href="/makeup"
            className="hidden md:block text-xs font-semibold tracking-widest border-b border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors uppercase"
          >
            SHOP NOW
          </Link>
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous collection items"
              className="text-black disabled:text-gray-300 hover:opacity-70 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-6 h-6" strokeWidth={1} />
            </button>
            <button
              type="button"
              disabled={!hasMore}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next collection items"
              className="text-black disabled:text-gray-300 hover:opacity-70 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-6 h-6" strokeWidth={1} />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
          <div className="w-full aspect-[4/3] bg-gray-100 rounded-sm" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="w-full aspect-square bg-gray-100 rounded-sm" />
            <div className="w-full aspect-square bg-gray-100 rounded-sm" />
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-xs tracking-widest uppercase">
          New collection items arriving soon.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {featured && (
            <div className="group flex flex-col h-full">
              <Link
                href={`/product?id=${featured._id}`}
                className="w-full aspect-[4/3] bg-[#E8E1DA] mb-4 rounded-sm flex items-center justify-center relative overflow-hidden"
              >
                <button
                  type="button"
                  aria-label="Toggle wishlist"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(featured);
                  }}
                  className="absolute top-4 right-4 z-20 text-gray-400 hover:text-red-500 hover:scale-110 transition-all bg-white/80 hover:bg-white rounded-full p-2 backdrop-blur-sm shadow-sm cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${isWishlisted(featured._id) ? "fill-red-500 text-red-500" : ""}`}
                    strokeWidth={1.5}
                  />
                </button>

                {featured.images?.[0] ? (
                  <img
                    src={featured.images[0]}
                    alt={featured.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                ) : (
                  <div className="text-sm font-serif text-stone-500 uppercase tracking-widest opacity-60">
                    {featured.name}
                  </div>
                )}
              </Link>

              <div className="flex justify-between items-start mt-auto">
                <div>
                  <Link
                    href={`/product?id=${featured._id}`}
                    className="text-base font-medium mb-1 group-hover:opacity-70 transition-opacity line-clamp-1"
                  >
                    {featured.name}
                  </Link>
                  <div className="flex items-center gap-1 mb-2 mt-1">
                    <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                    <span className="text-[11px] font-semibold text-[#111111] leading-none">
                      {featured.ratings ?? 0}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium leading-none ml-1">
                      ({featured.numReviews ?? 0})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(featured.sellingPrice)}</p>
                    {featured.mrpPrice > featured.sellingPrice && (
                      <p className="text-xs text-gray-400 line-through">{formatPrice(featured.mrpPrice)}</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Add ${featured.name} to bag`}
                  onClick={() =>
                    addItem(
                      {
                        id: featured._id,
                        name: featured.name,
                        price: featured.sellingPrice,
                        mrpPrice: featured.mrpPrice,
                        image: featured.images?.[0],
                      },
                      1,
                      true
                    )
                  }
                  className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
            {secondary.map((product) => (
              <div key={product._id} className="group flex flex-col h-full">
                <Link
                  href={`/product?id=${product._id}`}
                  className="w-full aspect-square bg-[#F5F5F5] mb-4 rounded-sm flex items-center justify-center relative overflow-hidden"
                >
                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className="absolute top-4 right-4 z-20 text-gray-400 hover:text-red-500 hover:scale-110 transition-all bg-white/80 hover:bg-white rounded-full p-2 backdrop-blur-sm shadow-sm cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${isWishlisted(product._id) ? "fill-red-500 text-red-500" : ""}`}
                      strokeWidth={1.5}
                    />
                  </button>

                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-xs font-serif text-gray-400">{product.name}</div>
                  )}
                </Link>

                <div className="flex justify-between items-start mt-auto">
                  <div>
                    <Link
                      href={`/product?id=${product._id}`}
                      className="text-sm font-medium mb-1 line-clamp-1 group-hover:opacity-70 transition-opacity"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-[#111111] text-[#111111]" strokeWidth={1} />
                      <span className="text-[11px] font-semibold text-[#111111] leading-none">
                        {product.ratings ?? 0}
                      </span>
                      <span className="text-[10px] text-gray-400 ml-1 font-medium">
                        ({product.numReviews ?? 0})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{formatPrice(product.sellingPrice)}</p>
                      {product.mrpPrice > product.sellingPrice && (
                        <p className="text-xs text-gray-400 line-through">{formatPrice(product.mrpPrice)}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Add ${product.name} to bag`}
                    onClick={() =>
                      addItem(
                        {
                          id: product._id,
                          name: product.name,
                          price: product.sellingPrice,
                          mrpPrice: product.mrpPrice,
                          image: product.images?.[0],
                        },
                        1,
                        true
                      )
                    }
                    className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
