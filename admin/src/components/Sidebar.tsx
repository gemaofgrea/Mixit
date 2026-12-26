"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  FileText,
  Tag,
  Percent,
  Settings,
  Sparkles,
  MessageSquare,
  HelpCircle,
  Briefcase,
  Globe,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar,
  Star,
  Image as ImageIcon,
  Scan,
  MapPin,
} from "lucide-react";

export const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Orders", href: "/orders", icon: ShoppingBag },
  { name: "Products & Stock", href: "/products", icon: Tag },
  { name: "Promo Codes", href: "/promos", icon: Percent },
  { name: "Hero Banners", href: "/hero-banners", icon: ImageIcon },
  { name: "Services & Spa", href: "/services", icon: Sparkles },
  { name: "Skin Analysis AI", href: "/skin-analysis", icon: Scan },
  { name: "Customers & Loyalty", href: "/customers", icon: Users },
  { name: "Loyalty Club", href: "/loyalty", icon: Star },
  { name: "CMS / Blog", href: "/blog", icon: FileText },
  { name: "FAQ Center", href: "/faq", icon: HelpCircle },
  { name: "Careers & Jobs", href: "/careers", icon: Briefcase },
  { name: "Distributors", href: "/distributors", icon: MapPin },
  { name: "Reviews & Ratings", href: "/reviews", icon: Star },
  { name: "Support Tickets", href: "/tickets", icon: MessageSquare },
  { name: "Spa Calendar", href: "/calendar", icon: Calendar },
  { name: "Messages Inbox", href: "/messages", icon: Globe },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const settingsActive = pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <aside
      className={`hidden lg:flex flex-col ${
        collapsed ? "w-20" : "w-68"
      } h-screen bg-[#1f2120] text-[#a1a1aa] border-r border-[#2a2c2b] shadow-xl z-50 select-none flex-shrink-0 transition-all duration-200`}
    >
      <div className="flex items-center justify-between px-4 py-5 border-b border-[#292b2a]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-[#d4ff59] flex items-center justify-center text-[#1f2120] font-black text-sm tracking-wider shadow-sm shrink-0">
            M
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="font-extrabold text-base tracking-tight text-white block leading-tight">
                MIVRA Admin
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#d4ff59] block">
                Seller Hub
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="text-zinc-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5 cursor-pointer shrink-0"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-1.5 no-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              title={collapsed ? item.name : undefined}
              className={`flex items-center ${collapsed ? "justify-center px-2" : "gap-3.5 px-4"} py-3 rounded-xl text-sm transition-all duration-200 ${
                isActive
                  ? "bg-[#d4ff59] text-[#121314] shadow-md shadow-[#d4ff59]/20 font-extrabold tracking-tight"
                  : "text-zinc-300 hover:bg-[#282a29] hover:text-white font-semibold"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#121314]" : "text-zinc-400"}`} />
              {!collapsed && <span className="leading-none truncate">{item.name}</span>}
            </Link>
          );
        })}
      </div>

      <div className="p-3 border-t border-[#292b2a]">
        <Link
          href="/settings"
          title={collapsed ? "Store Settings" : undefined}
          className={`flex items-center ${collapsed ? "justify-center px-2" : "gap-3.5 px-4"} py-3 rounded-xl text-sm transition-colors ${
            settingsActive
              ? "bg-[#d4ff59] text-[#121314] shadow-md shadow-[#d4ff59]/20 font-extrabold"
              : "text-zinc-300 hover:bg-[#282a29] hover:text-white font-bold"
          }`}
        >
          <Settings className={`w-4 h-4 shrink-0 ${settingsActive ? "text-[#121314]" : "text-zinc-400"}`} />
          {!collapsed && <span>Store Settings</span>}
        </Link>
      </div>
    </aside>
  );
}
