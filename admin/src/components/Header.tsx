"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Store, ShieldCheck, LogOut, Settings, Menu, X } from "lucide-react";
import { useAuth } from "@/context/authProvider";
import { adminApi } from "@/features/admin/api/adminApi";
import apiClient from "@/api/client";
import { navItems } from "@/components/Sidebar";

interface AlertItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export default function Header() {
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const { logout, user } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getOrders({ status: "pending", limit: 4 }).catch(() => null),
      apiClient.get<{ data?: { outOfStock?: number } }>("/product/stats").catch(() => null),
    ]).then(([ordersRes, statsRes]) => {
      if (!active) return;
      const next: AlertItem[] = [];
      (ordersRes?.data || []).forEach((o) => {
        next.push({
          id: `ord-${o._id}`,
          title: `Pending Order #${o._id.slice(-6)}`,
          subtitle: `${o.recipient?.name || "Customer"} • $${Number(o.amount).toFixed(2)}`,
          href: "/orders",
        });
      });
      const oos = statsRes?.data?.data?.outOfStock ?? 0;
      if (oos > 0) {
        next.push({
          id: "oos",
          title: `${oos} product${oos === 1 ? "" : "s"} out of stock`,
          subtitle: "Review inventory to restock",
          href: "/products",
        });
      }
      setAlerts(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex w-full bg-white border-b border-zinc-200/80 h-16 items-center shadow-xs">
        <div className="flex flex-grow items-center justify-between px-4 sm:px-6 py-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-2 rounded-lg text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            {/* Live Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {alerts.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-zinc-200 py-3 z-50">
                  <div className="px-4 pb-2 border-b border-zinc-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider">Alerts</span>
                    <span className="text-[10px] font-semibold bg-[#d4ff59] text-zinc-900 px-2 py-0.5 rounded-full">
                      {alerts.length} Live
                    </span>
                  </div>
                  <div className="divide-y divide-zinc-50 max-h-64 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <p className="p-4 text-xs text-zinc-400 text-center">All caught up!</p>
                    ) : (
                      alerts.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setShowNotifications(false)}
                          className="block p-3 hover:bg-zinc-50/80 transition-colors"
                        >
                          <p className="text-xs font-semibold text-zinc-800">{n.title}</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">{n.subtitle}</p>
                        </Link>
                      ))
                    )}
                  </div>
                  <div className="px-4 pt-2 border-t border-zinc-100 text-center">
                    <Link
                      href="/orders"
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-bold text-zinc-700 hover:text-black"
                    >
                      View Orders →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="h-5 w-px bg-zinc-200" />

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <div className="h-9 w-9 rounded-full bg-[#1f2120] text-[#d4ff59] flex items-center justify-center font-black text-xs shadow-sm uppercase">
                  {user?.firstName && user?.lastName
                    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
                    : user?.email?.charAt(0) || "AD"}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-zinc-900 leading-tight">
                      {user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user?.email || "Admin"}
                    </span>
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-50" />
                  </div>
                  <span className="text-[10px] text-zinc-400 font-medium">{user?.email}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-zinc-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-zinc-100">
                    <p className="text-xs font-bold text-zinc-900">
                      {user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user?.email || "Admin"}
                    </p>
                    <p className="text-[10px] text-zinc-400 font-medium">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link href="/settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 font-medium">
                      <Settings className="w-3.5 h-3.5 text-zinc-400" /> Store Settings
                    </Link>
                    <Link href="/products" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 font-medium">
                      <Store className="w-3.5 h-3.5 text-zinc-400" /> Products &amp; Stock
                    </Link>
                  </div>
                  <div className="border-t border-zinc-100 pt-1">
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-500" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <nav className="relative z-10 w-72 max-w-[85vw] bg-[#1f2120] text-[#a1a1aa] h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 py-5 border-b border-[#292b2a]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#d4ff59] flex items-center justify-center text-[#1f2120] font-black text-sm">
                  M
                </div>
                <span className="font-extrabold text-base text-white">MIVRA Admin</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="text-zinc-400 hover:text-white p-1 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${
                      isActive
                        ? "bg-[#d4ff59] text-[#121314] font-extrabold"
                        : "text-zinc-300 hover:bg-[#282a29] font-semibold"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
            <div className="p-3 border-t border-[#292b2a]">
              <Link
                href="/settings"
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${
                  pathname.startsWith("/settings")
                    ? "bg-[#d4ff59] text-[#121314] font-extrabold"
                    : "text-zinc-300 hover:bg-[#282a29] font-bold"
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Store Settings</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
