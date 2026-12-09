import { cn } from "@/lib/utils";

export function ProjectProgress({
  completedTasks,
  totalTasks,
  progress,
  showLabel = true,
  className,
}: {
  completedTasks: number;
  totalTasks: number;
  progress?: number;
  showLabel?: boolean;
  className?: string;
}) {
  const computed =
    typeof progress === "number"
      ? Math.min(100, Math.max(0, Math.round(progress)))
      : totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-secondary-text font-medium">
            {completedTasks} / {totalTasks} tasks completed
          </span>
          <span className="font-semibold text-main-text">{computed}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            computed === 100 ? "bg-success" : "bg-primary"
          )}
          style={{ width: `${computed}%` }}
        />
      </div>
    </div>
  );
}
