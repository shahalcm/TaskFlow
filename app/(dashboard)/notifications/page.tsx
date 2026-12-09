"use client";

import {
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  Tabs,
} from "@/components/ui";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatRelativeTime } from "@/lib/utils";
import type { NotificationType } from "@/types";

const NOTIF_ICON_MAP: Record<
  NotificationType,
  { icon: LucideIcon; tone: string }
> = {
  task_assigned: {
    icon: UserPlus,
    tone: "bg-sky-50 text-info dark:bg-sky-950/60",
  },
  deadline_approaching: {
    icon: CalendarClock,
    tone: "bg-amber-50 text-warning dark:bg-amber-950/60",
  },
  task_completed: {
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-success dark:bg-emerald-950/60",
  },
  task_comment: {
    icon: MessageSquare,
    tone: "bg-indigo-50 text-primary dark:bg-indigo-950/60",
  },
  project_member_added: {
    icon: UserPlus,
    tone: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
  },
};

export default function NotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const {
    data: notifications = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useNotifications(false);

  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const displayed =
    filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-main-text">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge variant="primary" size="md">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-secondary-text">
            Stay up to date with assignments, approaching deadlines, and task
            discussions.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={() => markAllRead.mutate()}
            isLoading={markAllRead.isPending}
            leftIcon={<CheckCheck className="h-4 w-4" />}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <Tabs<"all" | "unread">
        variant="pills"
        activeTab={filter}
        onChange={setFilter}
        items={[
          { id: "all", label: "All", count: notifications.length },
          { id: "unread", label: "Unread", count: unreadCount },
        ]}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load notifications"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={
            filter === "unread"
              ? "All caught up!"
              : "No notifications yet"
          }
          description={
            filter === "unread"
              ? "You have read every notification in your workspace."
              : "Notifications for task assignments, comments, and deadlines will show up here."
          }
          action={
            filter === "unread" && notifications.length > 0 ? (
              <Button variant="outline" onClick={() => setFilter("all")}>
                View All Notifications
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-surface divide-y divide-border overflow-hidden shadow-2xs">
          {displayed.map((item) => {
            const meta = NOTIF_ICON_MAP[item.type] ?? {
              icon: Bell,
              tone: "bg-surface-subtle text-secondary-text",
            };
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 transition-colors ${
                  !item.isRead
                    ? "bg-primary-soft/30"
                    : "hover:bg-surface-subtle/40"
                }`}
              >
                <div
                  onClick={() => {
                    if (!item.isRead) markRead.mutate(item.id);
                    if (item.actionUrl) router.push(item.actionUrl);
                  }}
                  className="flex items-start gap-3.5 min-w-0 flex-1 cursor-pointer"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-main-text">
                        {item.title}
                      </p>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-secondary-text leading-relaxed">
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-[11px] text-secondary-text/80">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </div>

                {!item.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markRead.mutate(item.id)}
                    leftIcon={<Check className="h-3.5 w-3.5" />}
                    className="self-end sm:self-center shrink-0"
                  >
                    Mark as read
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
