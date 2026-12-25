"use client";

import { useEffect, useState } from "react";
import { X, ChevronRight, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categoryApi } from "@/lib/api";
import { Category } from "@/types/category";
import { useAuth } from "@/context/AuthContext";

export default function MenuDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    categoryApi
      .getCategories({ limit: 8 })
      .then((res) => {
        if (isMounted && res?.data) {
          setCategories(res.data.filter((c) => !c.isDelete));
        }
      })
      .catch((err) => console.error("MenuDrawer categories error:", err));

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const links = [
    { name: "SHOP ALL", href: "/shop" },
    { name: "MAKEUP", href: "/makeup" },
    { name: "SKIN ANALYSIS", href: "/skin-analysis" },
    { name: "BRAND", href: "/brand" },
    { name: "SERVICES", href: "/services" },
    { name: "WHERE TO BUY", href: "/where-to-buy" },
    { name: "BLOG", href: "/blog" },
  ];

  const handleLogout = async () => {
    await logout();
    onClose();
    router.push("/login");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-start">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-[420px] bg-white h-full shadow-2xl flex flex-col pt-8 pb-10 px-8 animate-in slide-in-from-left duration-300 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-800">MENU</span>
          <button type="button" onClick={onClose} className="p-1 hover:opacity-70 transition-opacity cursor-pointer" aria-label="Close menu">
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex flex-col gap-5 mb-8">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={onClose}
              className="flex items-center justify-between group border-b border-gray-100 pb-3"
            >
              <span className="font-cormorant font-normal text-2xl md:text-3xl group-hover:opacity-70 transition-opacity">
                {link.name}
              </span>
              <ChevronRight
                className="w-4 h-4 opacity-0 group-hover:opacity-100 transform -translate-x-3 group-hover:translate-x-0 transition-all text-gray-400"
                strokeWidth={1.5}
              />
            </Link>
          ))}
        </nav>

        {categories.length > 0 && (
          <div className="mb-8 pt-4 border-t border-gray-100">
            <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-4">
              SHOP BY CATEGORY
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/shop?category=${encodeURIComponent(cat.slug || cat._id)}`}
                  onClick={onClose}
                  className="text-xs px-3.5 py-1.5 rounded-full border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all uppercase tracking-wide"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-6 border-t border-gray-100 flex flex-col gap-3">
          {isAuthenticated ? (
            <>
              <span className="text-[10px] text-gray-400 tracking-widest uppercase">
                Signed in as {user?.firstName || user?.email}
              </span>
              <Link
                href="/account"
                onClick={onClose}
                className="text-xs font-semibold tracking-widest uppercase hover:text-gray-500 transition-colors"
              >
                MY ACCOUNT
              </Link>
              <Link
                href="/account/wishlist"
                onClick={onClose}
                className="text-xs font-semibold tracking-widest uppercase hover:text-gray-500 transition-colors"
              >
                WISHLIST
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-red-600 hover:opacity-70 transition-opacity text-left cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                LOG OUT
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={onClose}
                className="text-xs font-semibold tracking-widest uppercase hover:text-gray-500 transition-colors"
              >
                SIGN IN
              </Link>
              <Link
                href="/signup"
                onClick={onClose}
                className="text-xs font-semibold tracking-widest uppercase hover:text-gray-500 transition-colors"
              >
                CREATE ACCOUNT
              </Link>
              <Link
                href="/account/wishlist"
                onClick={onClose}
                className="text-xs font-semibold tracking-widest uppercase hover:text-gray-500 transition-colors"
              >
                WISHLIST
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
