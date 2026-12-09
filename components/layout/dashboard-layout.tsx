"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { AuthGuard } from "./auth-guard";
import { Header } from "./header";
import { MobileNavigation } from "./mobile-navigation";
import { Sidebar } from "./sidebar";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-main-text overflow-x-hidden">
        <Sidebar />
        <MobileNavigation />
        <div
          className={cn(
            "flex min-h-screen flex-col transition-all duration-200",
            collapsed ? "lg:pl-[74px]" : "lg:pl-64"
          )}
        >
          <Header />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1480px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
