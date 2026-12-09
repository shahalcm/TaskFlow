"use client";

import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { TaskPriorityBadge, TaskStatusBadge } from "@/components/tasks";
import { Badge, Button, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { PROJECT_STATUS_META, TASK_PRIORITY_META } from "@/constants";
import { useProjects, useTasks } from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { cn, formatDate } from "@/lib/utils";
import type { Project, Task } from "@/types";

type CalendarView = "month" | "week" | "day";

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(iso?: string | null): string | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return toDateKey(dt);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const [view, setView] = useState<CalendarView>("month");
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());

  const tasksQuery = useTasks({ limit: 150 });
  const projectsQuery = useProjects({ limit: 50 });

  const tasks = useMemo(
    () => tasksQuery.data?.data ?? [],
    [tasksQuery.data?.data]
  );
  const projects = useMemo(
    () => projectsQuery.data?.data ?? [],
    [projectsQuery.data?.data]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, { tasks: Task[]; projects: Project[] }>();
    const ensure = (key: string) => {
      if (!map.has(key)) map.set(key, { tasks: [], projects: [] });
      return map.get(key)!;
    };

    for (const task of tasks) {
      const key = parseDateKey(task.dueDate);
      if (key) ensure(key).tasks.push(task);
    }

    for (const project of projects) {
      const key = parseDateKey(project.endDate);
      if (key) ensure(key).projects.push(project);
    }

    return map;
  }, [projects, tasks]);

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const navigate = (direction: -1 | 1) => {
    const next = new Date(cursorDate);
    if (view === "month") next.setMonth(next.getMonth() + direction);
    if (view === "week") next.setDate(next.getDate() + direction * 7);
    if (view === "day") next.setDate(next.getDate() + direction);
    setCursorDate(next);
  };

  const headerTitle =
    view === "month"
      ? formatDate(cursorDate, { month: "long", year: "numeric" })
      : view === "week"
        ? `Week of ${formatDate(weekDays[0], { month: "short", day: "numeric" })} - ${formatDate(weekDays[6], { month: "short", day: "numeric", year: "numeric" })}`
        : formatDate(cursorDate, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          });

  const todayKey = toDateKey(new Date());
  const isLoading = tasksQuery.isLoading || projectsQuery.isLoading;
  const hasError = tasksQuery.isError || projectsQuery.isError;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-main-text">
            Schedule &amp; Deadlines
          </h1>
          <p className="mt-1 text-sm text-secondary-text">
            Track task due dates and project milestones across monthly, weekly,
            and daily timelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Priority Color Legend */}
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-[11px]">
            <span className="text-secondary-text font-medium">Priority:</span>
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Low</span>
            <span className="text-sky-600 dark:text-sky-300 font-semibold">Medium</span>
            <span className="text-amber-600 dark:text-amber-300 font-semibold">High</span>
            <span className="text-red-600 dark:text-red-300 font-semibold">Urgent</span>
          </div>

          {/* View Switcher */}
          <div className="inline-flex items-center rounded-xl border border-border bg-surface p-1 shadow-2xs">
            {(["month", "week", "day"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  view === v
                    ? "bg-primary text-white"
                    : "text-secondary-text hover:text-main-text"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar Navigation Bar */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCursorDate(new Date())}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(1)}
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <h2 className="text-base sm:text-lg font-bold text-main-text">
          {headerTitle}
        </h2>

        <div className="text-xs text-secondary-text flex items-center gap-1.5">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <span>{tasks.length} tasks &bull; {projects.length} projects</span>
        </div>
      </div>

      {/* Calendar Body */}
      {isLoading ? (
        <Skeleton className="h-[540px] rounded-2xl" />
      ) : hasError ? (
        <ErrorState
          title="Unable to load calendar deadlines"
          message={getApiErrorMessage(tasksQuery.error || projectsQuery.error)}
          onRetry={() => {
            tasksQuery.refetch();
            projectsQuery.refetch();
          }}
        />
      ) : view === "month" ? (
        <div className="rounded-2xl border border-border bg-surface shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <div className="grid grid-cols-7 border-b border-border bg-surface-subtle/60">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2.5 px-3 text-xs font-semibold text-secondary-text text-center"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-border">
                {monthDays.map((dayDate) => {
                  const key = toDateKey(dayDate);
                  const isCurrentMonth =
                    dayDate.getMonth() === cursorDate.getMonth();
                  const isToday = key === todayKey;
                  const entry = eventsByDate.get(key);

                  return (
                    <div
                      key={key}
                      className={cn(
                        "min-h-[118px] p-2 space-y-1.5 transition-colors",
                        !isCurrentMonth
                          ? "bg-surface-subtle/35 text-secondary-text/60"
                          : "bg-surface"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setCursorDate(dayDate);
                            setView("day");
                          }}
                          className={cn(
                            "h-6 w-6 rounded-full text-xs font-semibold inline-flex items-center justify-center cursor-pointer transition-colors",
                            isToday
                              ? "bg-primary text-white"
                              : "hover:bg-surface-subtle text-main-text"
                          )}
                        >
                          {dayDate.getDate()}
                        </button>
                      </div>

                      <div className="space-y-1">
                        {entry?.projects.map((proj) => (
                          <Link
                            key={`p-${proj.id}`}
                            href={`/projects/${proj.id}`}
                            className="flex items-center gap-1 rounded-md border border-indigo-200 dark:border-indigo-800 bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary truncate hover:opacity-90"
                          >
                            <FolderKanban className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{proj.name}</span>
                          </Link>
                        ))}
                        {entry?.tasks.slice(0, 3).map((task) => {
                          const pMeta = TASK_PRIORITY_META[task.priority];
                          return (
                            <Link
                              key={`t-${task.id}`}
                              href={`/tasks/${task.id}`}
                              className={cn(
                                "block rounded-md border px-1.5 py-0.5 text-[10px] font-medium truncate hover:opacity-90",
                                pMeta.calendarBg,
                                pMeta.calendarText
                              )}
                            >
                              {task.title}
                            </Link>
                          );
                        })}
                        {entry && entry.tasks.length > 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCursorDate(dayDate);
                              setView("day");
                            }}
                            className="text-[10px] font-semibold text-primary hover:underline px-1 cursor-pointer"
                          >
                            +{entry.tasks.length - 3} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : view === "week" ? (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((dayDate) => {
            const key = toDateKey(dayDate);
            const isToday = key === todayKey;
            const entry = eventsByDate.get(key);

            return (
              <div
                key={key}
                className={cn(
                  "rounded-2xl border bg-surface p-3.5 space-y-3 min-h-[260px]",
                  isToday ? "border-primary ring-1 ring-primary/30" : "border-border"
                )}
              >
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-semibold text-secondary-text">
                    {formatDate(dayDate, { weekday: "short" })}
                  </span>
                  <span
                    className={cn(
                      "h-6 w-6 rounded-full text-xs font-bold inline-flex items-center justify-center",
                      isToday
                        ? "bg-primary text-white"
                        : "text-main-text bg-surface-subtle"
                    )}
                  >
                    {dayDate.getDate()}
                  </span>
                </div>

                <div className="space-y-2">
                  {entry?.projects.map((proj) => (
                    <Link
                      key={proj.id}
                      href={`/projects/${proj.id}`}
                      className="flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-primary-soft px-2 py-1.5 text-xs font-semibold text-primary"
                    >
                      <FolderKanban className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{proj.name}</span>
                    </Link>
                  ))}

                  {entry?.tasks.map((task) => {
                    const pMeta = TASK_PRIORITY_META[task.priority];
                    return (
                      <Link
                        key={task.id}
                        href={`/tasks/${task.id}`}
                        className={cn(
                          "block rounded-lg border p-2 text-xs space-y-1 transition-opacity hover:opacity-90",
                          pMeta.calendarBg,
                          pMeta.calendarText
                        )}
                      >
                        <p className="font-semibold line-clamp-2">{task.title}</p>
                        <p className="text-[10px] opacity-80 truncate">
                          {task.project.name}
                        </p>
                      </Link>
                    );
                  })}

                  {!entry && (
                    <p className="text-[11px] text-secondary-text/70 pt-4 text-center">
                      No deadlines
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Day View */
        (() => {
          const key = toDateKey(cursorDate);
          const entry = eventsByDate.get(key);
          const hasItems =
            (entry?.tasks.length ?? 0) > 0 || (entry?.projects.length ?? 0) > 0;

          if (!hasItems) {
            return (
              <EmptyState
                icon={<CalendarIcon className="h-6 w-6" />}
                title="No deadlines scheduled for this day"
                description="Select another date or switch to Monthly/Weekly view to inspect upcoming milestones."
              />
            );
          }

          return (
            <div className="space-y-4">
              {entry?.projects.map((proj) => {
                const statusMeta = PROJECT_STATUS_META[proj.status];
                return (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.id}`}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-primary-soft/40 p-5 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                        <FolderKanban className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-primary">
                          Project Deadline
                        </p>
                        <p className="text-base font-bold text-main-text">
                          {proj.name}
                        </p>
                      </div>
                    </div>
                    <Badge variant={statusMeta.variant} size="md">
                      {statusMeta.label}
                    </Badge>
                  </Link>
                );
              })}

              {entry?.tasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5 hover:border-primary/40 hover:shadow-sm transition-all"
                >
                  <div>
                    <p className="text-xs font-medium text-primary">
                      {task.project.name}
                    </p>
                    <p className="text-base font-semibold text-main-text mt-0.5">
                      {task.title}
                    </p>
                    <p className="text-xs text-secondary-text mt-1 line-clamp-1">
                      {task.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <TaskPriorityBadge priority={task.priority} size="md" />
                    <TaskStatusBadge status={task.status} size="md" />
                  </div>
                </Link>
              ))}
            </div>
          );
        })()
      )}
    </div>
  );
}
