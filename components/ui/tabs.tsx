"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  variant?: "underline" | "pills";
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeTab,
  onChange,
  variant = "underline",
  className,
}: TabsProps<T>) {
  if (variant === "pills") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1 rounded-xl border border-border bg-surface-subtle/70 p-1 overflow-x-auto max-w-full",
          className
        )}
      >
        {items.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-surface text-main-text shadow-xs"
                  : "text-secondary-text hover:text-main-text"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    isActive
                      ? "bg-primary-soft text-primary"
                      : "bg-border/70 text-secondary-text"
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-5 border-b border-border overflow-x-auto",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex items-center gap-2 pb-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
              isActive
                ? "text-primary"
                : "text-secondary-text hover:text-main-text"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  isActive
                    ? "bg-primary-soft text-primary"
                    : "bg-surface-subtle text-secondary-text"
                )}
              >
                {item.count}
              </span>
            )}
            {isActive && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
}
