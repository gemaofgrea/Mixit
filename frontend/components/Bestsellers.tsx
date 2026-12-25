"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, ArrowLeft, ArrowRight, Heart, Star } from "lucide-react";
import Link from "next/link";
import { productApi } from "@/lib/api";
import { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function Bestsellers() {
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
      .getProducts({ limit: 4, page, sort: "rating" })
      .then((res) => {
        if (isMounted) {
          setProducts(res?.data || []);
          setHasMore(Boolean(res?.pagination?.has_more));
        }
      })
      .catch((err) => console.error("Bestsellers load error:", err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [page]);

  return (
    <section className="w-full max-w-7xl mx-auto px-8 py-20 border-t border-gray-100">
      <div className="flex items-end justify-between mb-12">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-2">
            CUSTOMER FAVORITES
          </span>
          <h2 className="text-4xl md:text-5xl font-cormorant font-normal">BESTSELLERS</h2>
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
              aria-label="Previous bestsellers"
              className="text-black disabled:text-gray-300 hover:opacity-70 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-6 h-6" strokeWidth={1} />
            </button>
            <button
              type="button"
              disabled={!hasMore}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next bestsellers"
              className="text-black disabled:text-gray-300 hover:opacity-70 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-6 h-6" strokeWidth={1} />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse flex flex-col">
              <div className="bg-gray-100 w-full aspect-square rounded-sm mb-4" />
              <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/3 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-xs uppercase tracking-widest">
          No products currently available.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((product) => {
            const hasDiscount = product.mrpPrice > product.sellingPrice;
            const primaryImage = product.images?.[0];
            const liked = isWishlisted(product._id);

            return (
              <div key={product._id} className="group flex flex-col h-full">
                <Link
                  href={`/product?id=${product._id}`}
                  className="bg-[#F5F5F5] w-full aspect-square flex items-center justify-center mb-4 rounded-sm relative overflow-hidden"
                >
                  <button
                    type="button"
                    aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className="absolute top-4 right-4 z-20 text-gray-400 hover:text-red-500 hover:scale-110 transition-all bg-white/80 hover:bg-white rounded-full p-2 backdrop-blur-sm shadow-sm cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`}
                      strokeWidth={1.5}
                    />
                  </button>

                  {primaryImage ? (
                    <img
                      src={primaryImage}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-xs font-serif text-gray-400">{product.name}</div>
                  )}

                  {hasDiscount && (
                    <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-[9px] font-bold tracking-widest px-2 py-1 rounded-sm uppercase">
                      SALE
                    </span>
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
                    <div className="flex items-center gap-1 mb-2 mt-1">
                      <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                      <span className="text-[11px] font-normal text-[#111111] leading-none">
                        {product.ratings ?? 0}
                      </span>
                      <span className="text-[10px] text-gray-400 font-normal leading-none ml-1">
                        ({product.numReviews ?? 0})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{formatPrice(product.sellingPrice)}</p>
                      {hasDiscount && (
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
                          image: primaryImage,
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
            );
          })}
        </div>
      )}
    </section>
  );
}
