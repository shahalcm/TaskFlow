import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  changePercent?: number | null;
  tone?: "primary" | "info" | "warning" | "success" | "danger" | "neutral";
  indicatorPercent?: number;
}

const toneClasses: Record<
  NonNullable<StatCardProps["tone"]>,
  { iconBg: string; iconText: string; bar: string }
> = {
  primary: {
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60",
    iconText: "text-primary",
    bar: "bg-primary",
  },
  info: {
    iconBg: "bg-sky-50 dark:bg-sky-950/60",
    iconText: "text-info",
    bar: "bg-info",
  },
  warning: {
    iconBg: "bg-amber-50 dark:bg-amber-950/60",
    iconText: "text-warning",
    bar: "bg-warning",
  },
  success: {
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
    iconText: "text-success",
    bar: "bg-success",
  },
  danger: {
    iconBg: "bg-red-50 dark:bg-red-950/60",
    iconText: "text-danger",
    bar: "bg-danger",
  },
  neutral: {
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconText: "text-secondary-text",
    bar: "bg-slate-400",
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  changePercent,
  tone = "primary",
  indicatorPercent,
}: StatCardProps) {
  const styles = toneClasses[tone];
  const hasChange = typeof changePercent === "number" && !Number.isNaN(changePercent);
  const isPositive = (changePercent ?? 0) >= 0;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all duration-150 hover:shadow-md hover:border-primary/25">
      <div className="flex items-center justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            styles.iconBg,
            styles.iconText
          )}
        >
          <Icon className="h-5 w-5" />
        </div>

        {hasChange && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              isPositive
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
            )}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isPositive ? "+" : ""}
            {changePercent}%
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-2xl font-bold tracking-tight text-main-text">
          {value}
        </p>
        <p className="mt-0.5 text-xs font-medium text-secondary-text">{label}</p>
      </div>

      {typeof indicatorPercent === "number" && (
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          <div
            className={cn("h-full rounded-full transition-all duration-500", styles.bar)}
            style={{
              width: `${Math.min(100, Math.max(4, indicatorPercent))}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}
