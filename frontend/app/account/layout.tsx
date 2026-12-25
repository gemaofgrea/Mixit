"use client";

import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User as UserIcon, Package, Heart, MessageSquare, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const navItems = [
    { name: "PERSONAL INFO", href: "/account", icon: UserIcon },
    { name: "MY ORDERS", href: "/account/orders", icon: Package },
    { name: "WISHLIST", href: "/account/wishlist", icon: Heart },
    { name: "MY REQUESTS", href: "/account/requests", icon: MessageSquare },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-[#111111] flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] uppercase tracking-widest text-gray-400">Loading Account...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const displayNameFirst = user?.firstName?.toUpperCase() || user?.email?.split("@")[0]?.toUpperCase() || "USER";
  const displayNameLast = user?.lastName?.toUpperCase() || "";

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <Header />

      <main className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar */}
          <div className="w-full md:w-1/4 flex flex-col">
            <div className="flex items-center gap-4 mb-12">
              <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0 text-xl font-serif">
                {displayNameFirst.charAt(0)}
                {displayNameLast ? displayNameLast.charAt(0) : ""}
              </div>
              <div className="font-serif text-xl leading-tight">
                {displayNameFirst}
                {displayNameLast && (
                  <>
                    <br />
                    {displayNameLast}
                  </>
                )}
              </div>
            </div>

            <nav className="flex flex-col border-t border-gray-100">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-4 py-5 border-b border-gray-100 transition-colors ${
                      isActive ? "text-black font-semibold" : "text-gray-400 hover:text-black"
                    }`}
                  >
                    <item.icon className="w-5 h-5" strokeWidth={1.5} />
                    <span className="text-[11px] tracking-widest uppercase">{item.name}</span>
                  </Link>
                );
              })}

              {/* Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-4 py-5 border-b border-gray-100 text-gray-400 hover:text-red-600 transition-colors text-left"
              >
                <LogOut className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-[11px] tracking-widest uppercase">LOG OUT</span>
              </button>
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="w-full md:w-3/4">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
