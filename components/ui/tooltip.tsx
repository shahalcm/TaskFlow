"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: string;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  enabled?: boolean;
  className?: string;
}

const sidePositionClasses: Record<
  NonNullable<TooltipProps["side"]>,
  string
> = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2.5",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2.5",
};

export function Tooltip({
  content,
  children,
  side = "right",
  enabled = true,
  className,
}: TooltipProps) {
  if (!enabled) return <>{children}</>;

  return (
    <div className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-slate-900 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg opacity-0 scale-95 transition-all duration-150 group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100",
          sidePositionClasses[side]
        )}
      >
        {content}
      </span>
    </div>
  );
}
