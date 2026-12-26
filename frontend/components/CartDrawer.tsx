"use client";

import { useState } from "react";
import { X, ShoppingBag, Tag } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export default function CartDrawer({
  isOpen,
  onClose,
  onCheckout,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}) {
  const {
    items,
    totalItems,
    subtotal,
    discount,
    promoCode,
    promoError,
    total,
    updateQuantity,
    removeItem,
    applyPromo,
    clearPromo,
  } = useCart();

  const { formatPrice } = useCurrency();
  const { settings } = useStoreSettings();
  const [promoInput, setPromoInput] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);

  if (!isOpen) return null;

  const threshold = Number(settings.freeShippingThreshold ?? 50);
  const remainingForFreeShipping = Math.max(0, Math.round((threshold - total) * 100) / 100);
  const freeShippingProgress = threshold > 0 ? Math.min(100, Math.round((total / threshold) * 100)) : 100;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyingPromo(true);
    try {
      const ok = await applyPromo(promoInput);
      if (ok) setPromoInput("");
    } finally {
      setApplyingPromo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-full max-w-[420px] bg-white h-full shadow-2xl flex flex-col pt-8 pb-10 px-8 animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between mb-6">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-800">
            YOUR ORDER ({totalItems})
          </span>
          <button type="button" onClick={onClose} className="p-1 hover:opacity-70 transition-opacity cursor-pointer" aria-label="Close cart">
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <h2 className="font-cormorant font-normal text-5xl mb-5">CART</h2>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="mb-6 pb-5 border-b border-gray-100">
            <p className="text-[10px] font-semibold tracking-widest uppercase text-gray-600 mb-2">
              {remainingForFreeShipping === 0
                ? "You unlocked complimentary shipping!"
                : `Add ${formatPrice(remainingForFreeShipping)} more for free shipping`}
            </p>
            <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-black transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center py-12">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-4 text-gray-300">
              <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h3 className="font-cormorant text-2xl mb-2">Your bag is empty</h3>
            <p className="text-xs text-gray-400 mb-8 max-w-[220px]">
              Discover our curated skincare and makeup rituals.
            </p>
            <Link
              href="/shop"
              onClick={onClose}
              className="bg-[#1D1D1D] text-white px-8 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black transition-colors"
            >
              SHOP NOW
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-6 overflow-y-auto flex-grow pr-2">
              {items.map((item) => (
                <div key={`${item.id}-${item.shade || ""}-${item.size || ""}`} className="flex gap-5">
                  <Link
                    href={`/product?id=${item.id}`}
                    onClick={onClose}
                    className="w-24 h-24 bg-[#F5F5F5] rounded-sm flex items-center justify-center p-2 flex-shrink-0 overflow-hidden"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover mix-blend-multiply"
                      />
                    ) : (
                      <span className="text-[10px] font-serif text-gray-400 text-center">{item.name}</span>
                    )}
                  </Link>
                  <div className="flex flex-col flex-grow py-0.5">
                    <Link
                      href={`/product?id=${item.id}`}
                      onClick={onClose}
                      className="text-xs font-semibold mb-1 line-clamp-2 hover:opacity-70 transition-opacity"
                    >
                      {item.name}
                    </Link>
                    {(item.shade || item.size) && (
                      <div className="flex items-center gap-2 text-[10px] text-gray-400 uppercase tracking-wider mb-2">
                        {item.shade && (
                          <span className="flex items-center gap-1">
                            {item.shade.startsWith("#") && (
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-gray-300 inline-block"
                                style={{ backgroundColor: item.shade }}
                              />
                            )}
                            {item.shade}
                          </span>
                        )}
                        {item.size && <span>{item.size}</span>}
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 tracking-widest mt-auto">
                      <span className="uppercase text-[10px]">QTY:</span>
                      <div className="flex items-center gap-3 text-black border border-gray-200 rounded-full px-2.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.shade, item.size)}
                          className="hover:opacity-60 cursor-pointer px-1"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="min-w-[14px] text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.shade, item.size)}
                          className="hover:opacity-60 cursor-pointer px-1"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-end justify-between mt-3">
                      <span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.shade, item.size)}
                        className="text-[10px] uppercase tracking-widest border-b border-black font-semibold hover:text-gray-500 hover:border-gray-500 transition-colors pb-0.5 cursor-pointer"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="mb-4">
                {promoCode ? (
                  <div className="flex items-center justify-between bg-[#F6F9F6] border border-emerald-200 rounded-sm px-3 py-2 text-[10px] uppercase tracking-widest">
                    <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                      <Tag className="w-3 h-3" /> {promoCode} (-{formatPrice(discount)})
                    </span>
                    <button
                      type="button"
                      onClick={clearPromo}
                      className="text-gray-500 hover:text-black underline cursor-pointer"
                    >
                      REMOVE
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 border-b border-gray-200 focus-within:border-black pb-1.5">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="PROMO CODE"
                      className="w-full bg-transparent outline-none text-[10px] tracking-widest uppercase placeholder:text-gray-400"
                    />
                    <button
                      type="submit"
                      disabled={applyingPromo}
                      className="text-[10px] font-bold tracking-widest uppercase hover:opacity-60 cursor-pointer shrink-0 disabled:opacity-40"
                    >
                      {applyingPromo ? "..." : "APPLY"}
                    </button>
                  </div>
                )}
                {promoError && <p className="text-[10px] text-red-600 mt-1.5">{promoError}</p>}
              </form>

              <div className="flex items-center justify-between mb-1.5 text-[11px] text-gray-500">
                <span className="tracking-widest uppercase">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between mb-1.5 text-[11px] text-emerald-700">
                  <span className="tracking-widest uppercase">Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between mb-2 mt-2">
                <span className="text-[10px] font-bold tracking-widest uppercase">TOTAL:</span>
                <span className="text-base font-bold">{formatPrice(total)}</span>
              </div>
              <p className="text-[10px] text-gray-400 mb-6">
                *shipping and taxes calculated at checkout.
              </p>

              <button
                type="button"
                onClick={onCheckout}
                className="w-full bg-[#1D1D1D] text-white py-4 rounded-full text-[10px] font-bold tracking-widest hover:bg-black transition-colors uppercase cursor-pointer"
              >
                CONTINUE TO CHECKOUT
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
