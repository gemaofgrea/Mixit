"use client";

import { ShoppingBag, Heart, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function Wishlist() {
  const { items, isLoading, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();

  return (
    <div className="w-full h-full">
      <h1 className="font-cormorant font-normal text-3xl md:text-4xl mb-8">WISHLIST</h1>

      <div className="flex items-center gap-8 border-b border-gray-200 mb-12">
        <span className="text-xs font-semibold tracking-widest uppercase whitespace-nowrap text-black border-b border-black pb-2">
          ALL ITEMS ({items.length})
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <div className="w-full aspect-square bg-gray-100 rounded-sm mb-4" />
              <div className="h-4 bg-gray-100 w-2/3 mb-2" />
              <div className="h-3 bg-gray-100 w-1/4" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((product) => (
            <div key={product._id} className="group flex flex-col h-full">
              <Link
                href={`/product?id=${product._id}`}
                className="w-full aspect-square bg-[#F5F5F5] mb-4 rounded-sm relative overflow-hidden flex items-center justify-center"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(product);
                  }}
                  aria-label="Remove from wishlist"
                  className="absolute top-4 right-4 z-10 text-red-500 hover:text-gray-400 hover:scale-110 transition-all bg-white/80 hover:bg-white rounded-full p-2 backdrop-blur-sm shadow-sm cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-red-500" strokeWidth={1.5} />
                </button>
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="text-gray-400 font-serif text-xs uppercase tracking-widest">
                    {product.name}
                  </div>
                )}
              </Link>
              <div className="flex justify-between items-start mt-auto">
                <div>
                  <Link
                    href={`/product?id=${product._id}`}
                    className="text-sm font-medium mb-1 line-clamp-1 hover:opacity-70 block"
                  >
                    {product.name}
                  </Link>
                  <div className="flex items-center gap-1 mb-2 mt-1">
                    <Star className="w-3 h-3 fill-[#111111] text-[#111111]" />
                    <span className="text-[11px] font-semibold text-[#111111] leading-none">
                      {product.ratings ?? 0}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium leading-none ml-1">
                      ({product.numReviews ?? 0})
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{formatPrice(product.sellingPrice)}</p>
                </div>
                <button
                  type="button"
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
                  aria-label={`Add ${product.name} to bag`}
                  className="text-black hover:bg-black hover:text-white p-2 border border-gray-200 rounded-full hover:border-black transition-colors self-end mt-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 border border-gray-100 bg-[#FBFBFB] rounded-sm text-center flex flex-col items-center">
          <Heart className="w-8 h-8 text-gray-300 mb-4" strokeWidth={1.5} />
          <h3 className="font-cormorant text-2xl mb-2">YOUR WISHLIST IS EMPTY</h3>
          <p className="text-xs text-gray-500 mb-6">Save your favorite rituals to revisit anytime.</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#1D1D1D] text-white px-8 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors"
          >
            EXPLORE SHOP <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
