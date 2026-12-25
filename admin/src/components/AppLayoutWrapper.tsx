"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/authProvider";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Loader2 } from "lucide-react";
import { Toaster } from "sonner";

const PUBLIC_PATHS = ["/login"];

export default function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const isPublicPage = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated && !isPublicPage) {
        router.replace("/login");
      } else if (isAuthenticated && isPublicPage) {
        router.replace("/");
      }
    }
  }, [isLoading, isAuthenticated, isPublicPage, router]);

  // Initial session verification loader
  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#141615] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#d4ff59] text-[#1f2120] font-black text-2xl flex items-center justify-center shadow-lg shadow-[#d4ff59]/20 animate-pulse">
            M
          </div>
          <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#d4ff59]" />
            <span>Verifying session...</span>
          </div>
        </div>
      </div>
    );
  }

  // Prevent flash of protected dashboard if not authenticated
  if (!isAuthenticated && !isPublicPage) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#141615]">
        <Loader2 className="w-6 h-6 animate-spin text-[#d4ff59]" />
      </div>
    );
  }

  // Prevent flash of login screen if already authenticated
  if (isAuthenticated && isPublicPage) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#141615]">
        <Loader2 className="w-6 h-6 animate-spin text-[#d4ff59]" />
      </div>
    );
  }

  // Unprotected / Auth pages (e.g. /login)
  if (isPublicPage) {
    return <main className="min-h-screen w-full bg-[#181a19]">{children}</main>;
  }

  // Protected Dashboard layout
  return (
    <div className="flex h-screen overflow-hidden">
      <Toaster position="top-right" richColors />
      <Sidebar />
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header />
        <main className="grow">
          <div className="mx-auto w-full max-w-screen-2xl px-8 py-6 space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
