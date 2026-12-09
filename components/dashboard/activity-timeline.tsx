import {
  Activity,
  CalendarClock,
  CheckCircle2,
  FolderPlus,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Avatar, EmptyState } from "@/components/ui";
import { formatRelativeTime } from "@/lib/utils";
import type { ActivityItem, ActivityType } from "@/types";

const ACTIVITY_ICON_MAP: Record<
  ActivityType,
  { icon: LucideIcon; bg: string; text: string }
> = {
  project_created: {
    icon: FolderPlus,
    bg: "bg-indigo-50 dark:bg-indigo-950/60",
    text: "text-primary",
  },
  project_updated: {
    icon: RefreshCw,
    bg: "bg-sky-50 dark:bg-sky-950/60",
    text: "text-info",
  },
  task_created: {
    icon: PlusCircle,
    bg: "bg-indigo-50 dark:bg-indigo-950/60",
    text: "text-primary",
  },
  task_assigned: {
    icon: UserPlus,
    bg: "bg-sky-50 dark:bg-sky-950/60",
    text: "text-info",
  },
  task_completed: {
    icon: CheckCircle2,
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-success",
  },
  status_updated: {
    icon: RefreshCw,
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-warning",
  },
  priority_changed: {
    icon: Activity,
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-warning",
  },
  deadline_modified: {
    icon: CalendarClock,
    bg: "bg-rose-50 dark:bg-rose-950/60",
    text: "text-danger",
  },
  comment_added: {
    icon: MessageSquare,
    bg: "bg-violet-50 dark:bg-violet-950/60",
    text: "text-violet-600 dark:text-violet-300",
  },
  member_added: {
    icon: UserPlus,
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-success",
  },
};

export function ActivityTimeline({
  activities,
  emptyTitle = "No activity recorded yet",
  emptyDescription = "Recent updates across projects, tasks, and team discussions will appear here.",
}: {
  activities: ActivityItem[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (!activities || activities.length === 0) {
    return (
      <EmptyState
        icon={<Activity className="h-5 w-5" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="relative space-y-5 pl-5 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-border">
      {activities.map((item) => {
        const meta = ACTIVITY_ICON_MAP[item.type] ?? {
          icon: Activity,
          bg: "bg-surface-subtle",
          text: "text-secondary-text",
        };
        const Icon = meta.icon;

        return (
          <div key={item.id} className="relative flex items-start gap-3.5 pl-4">
            <span
              className={`absolute -left-5 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-surface shadow-2xs ${meta.bg} ${meta.text}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Avatar
                  name={item.actor?.fullName}
                  src={item.actor?.avatarUrl}
                  size="xs"
                />
                <span className="font-semibold text-main-text">
                  {item.actor?.fullName ?? "Team Member"}
                </span>
                <span className="text-secondary-text">{item.description}</span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-secondary-text">
                <span>{formatRelativeTime(item.createdAt)}</span>
                {item.project && (
                  <>
                    <span>&bull;</span>
                    <Link
                      href={`/projects/${item.project.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {item.project.name}
                    </Link>
                  </>
                )}
                {item.task && (
                  <>
                    <span>&bull;</span>
                    <Link
                      href={`/tasks/${item.task.id}`}
                      className="font-medium text-main-text hover:text-primary hover:underline truncate max-w-[220px]"
                    >
                      {item.task.title}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
