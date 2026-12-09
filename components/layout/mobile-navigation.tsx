"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setMobileSidebarOpen } from "@/store/slices/ui.slice";
import { BrandLogo } from "./brand-logo";
import { SidebarNavContent } from "./sidebar";

export function MobileNavigation() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.mobileSidebarOpen);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch(setMobileSidebarOpen(false));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, dispatch]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={() => dispatch(setMobileSidebarOpen(false))}
      />
      <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-surface border-r border-border shadow-2xl animate-fade-in">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <BrandLogo />
          <button
            type="button"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <SidebarNavContent
            collapsed={false}
            onNavigate={() => dispatch(setMobileSidebarOpen(false))}
          />
        </div>
      </aside>
    </div>
  );
}
