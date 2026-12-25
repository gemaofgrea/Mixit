"use client";

import { useState } from "react";
import { Menu, Search, User, ShoppingBag } from "lucide-react";
import Link from "next/link";
import CartDrawer from "./CartDrawer";
import CheckoutModal from "./CheckoutModal";
import MenuDrawer from "./MenuDrawer";
import SearchDrawer from "./SearchDrawer";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export default function Header() {
  const { isAuthenticated, user } = useAuth();
  const { totalItems, isCartOpen, openCart, closeCart, isCheckoutOpen, openCheckout, closeCheckout } = useCart();
  const { settings } = useStoreSettings();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const announcement = settings.announcementText;

  return (
    <>
      <div className="w-full bg-[#111111] text-white text-[9px] md:text-[10px] tracking-[0.22em] uppercase text-center py-2 px-4">
        {announcement}
      </div>

      <header className="relative z-40 flex items-center justify-between px-6 md:px-12 py-5 w-full bg-white/80 backdrop-blur-sm border-b border-gray-100/80">
        {/* Left Side */}
        <div className="flex items-center gap-6 md:gap-8 text-[11px] font-medium tracking-[0.18em] text-[#222] uppercase">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="flex items-center gap-2 hover:opacity-60 transition-opacity cursor-pointer"
          >
            <Menu className="w-4 h-4 md:w-[18px] md:h-[18px]" strokeWidth={1.5} />
            <span className="hidden sm:inline">MENU</span>
          </button>
          <Link href="/shop" className="hover:opacity-60 transition-opacity hidden sm:block">
            SHOP
          </Link>
          <Link href="/brand" className="hover:opacity-60 transition-opacity hidden sm:block">
            BRAND
          </Link>
        </div>

        {/* Center Logo */}
        <Link
          href="/"
          className="text-2xl md:text-[34px] font-cormorant font-normal tracking-[0.22em] flex items-center text-black hover:opacity-80 transition-opacity"
        >
          MI
          <span className="mx-1 md:mx-1.5 w-5 h-5 md:w-[22px] md:h-[22px] bg-black flex items-center justify-center relative shadow-sm rounded-[1px] shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-full h-full text-white p-[3px] md:p-[4px]"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6L12 18L20 6" />
            </svg>
          </span>
          RA
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-6 md:gap-8 text-[11px] font-medium tracking-[0.18em] text-[#222] uppercase">
          <Link href="/services" className="hover:opacity-60 transition-opacity hidden md:block">
            SERVICES
          </Link>
          <Link href="/where-to-buy" className="hover:opacity-60 transition-opacity hidden md:block">
            WHERE TO BUY
          </Link>
          <div className="flex items-center gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-1 hover:opacity-60 transition-opacity text-black cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.4} />
            </button>
            <Link
              href={isAuthenticated ? "/account" : "/login"}
              title={isAuthenticated ? `Account (${user?.firstName || user?.email || "User"})` : "Sign In"}
              className="p-1 hover:opacity-60 transition-opacity text-black relative"
              aria-label="Account"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.4} />
              {isAuthenticated && (
                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-black rounded-full" />
              )}
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="p-1 hover:opacity-60 transition-opacity text-black relative cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.4} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 bg-black text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} onCheckout={openCheckout} />
      <CheckoutModal isOpen={isCheckoutOpen} onClose={closeCheckout} />
      <MenuDrawer isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <SearchDrawer isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
