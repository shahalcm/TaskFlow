"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  FolderPlus,
  ListTodo,
  Loader,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  ActivityTimeline,
  CompletionOverviewChart,
  RecentTasks,
  StatCard,
  TaskDistributionChart,
  WeeklyProductivityChart,
} from "@/components/dashboard";
import { ProjectFormModal } from "@/components/projects";
import { TaskFormModal } from "@/components/tasks";
import {
  Button,
  ErrorState,
  Skeleton,
  StatCardSkeleton,
} from "@/components/ui";
import {
  useDashboardAnalytics,
  useDashboardStats,
  useMyAssignedTasks,
  usePermissions,
  useRecentActivities,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

export default function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const { can } = usePermissions();

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const statsQuery = useDashboardStats();
  const analyticsQuery = useDashboardAnalytics();
  const activitiesQuery = useRecentActivities(8);
  const myTasksQuery = useMyAssignedTasks();

  const todayFormatted = formatDate(new Date(), {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const stats = statsQuery.data;
  const totalTasksCount = stats?.totalTasks.value ?? 0;
  const ratioOf = (val: number) =>
    totalTasksCount > 0 ? Math.round((val / totalTasksCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {todayFormatted}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-main-text">
              Welcome back, {user?.fullName?.split(" ")[0] ?? "Teammate"}
            </h1>
            <p className="text-sm text-secondary-text">
              {stats
                ? `You have ${stats.pendingTasks.value} pending and ${stats.inProgressTasks.value} in-progress tasks across your workspace.`
                : "Monitor project momentum, review upcoming deadlines, and coordinate deliverables."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {can("project:create") && (
              <Button
                variant="outline"
                onClick={() => setProjectModalOpen(true)}
                leftIcon={<FolderPlus className="h-4 w-4" />}
              >
                Create Project
              </Button>
            )}
            {can("task:create") && (
              <Button
                onClick={() => setTaskModalOpen(true)}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Create Task
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Six Statistics Cards */}
      <section>
        {statsQuery.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <StatCardSkeleton key={idx} />
            ))}
          </div>
        ) : statsQuery.isError ? (
          <ErrorState
            title="Unable to load workspace metrics"
            message={getApiErrorMessage(statsQuery.error)}
            onRetry={statsQuery.refetch}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              label="Total Projects"
              value={stats?.totalProjects.value ?? 0}
              changePercent={stats?.totalProjects.changePercent}
              icon={FolderKanban}
              tone="primary"
              indicatorPercent={100}
            />
            <StatCard
              label="Total Tasks"
              value={stats?.totalTasks.value ?? 0}
              changePercent={stats?.totalTasks.changePercent}
              icon={ListTodo}
              tone="neutral"
              indicatorPercent={100}
            />
            <StatCard
              label="Pending Tasks"
              value={stats?.pendingTasks.value ?? 0}
              changePercent={stats?.pendingTasks.changePercent}
              icon={Clock}
              tone="warning"
              indicatorPercent={ratioOf(stats?.pendingTasks.value ?? 0)}
            />
            <StatCard
              label="In Progress Tasks"
              value={stats?.inProgressTasks.value ?? 0}
              changePercent={stats?.inProgressTasks.changePercent}
              icon={Loader}
              tone="info"
              indicatorPercent={ratioOf(stats?.inProgressTasks.value ?? 0)}
            />
            <StatCard
              label="Completed Tasks"
              value={stats?.completedTasks.value ?? 0}
              changePercent={stats?.completedTasks.changePercent}
              icon={CheckCircle2}
              tone="success"
              indicatorPercent={ratioOf(stats?.completedTasks.value ?? 0)}
            />
            <StatCard
              label="Overdue Tasks"
              value={stats?.overdueTasks.value ?? 0}
              changePercent={stats?.overdueTasks.changePercent}
              icon={AlertTriangle}
              tone="danger"
              indicatorPercent={ratioOf(stats?.overdueTasks.value ?? 0)}
            />
          </div>
        )}
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-main-text">
              Task Completion Overview
            </h2>
            <p className="text-xs text-secondary-text">
              Completed vs. pending tasks across recent intervals
            </p>
          </div>
          {analyticsQuery.isLoading ? (
            <Skeleton className="h-72 rounded-xl" />
          ) : analyticsQuery.isError ? (
            <ErrorState
              title="Analytics unavailable"
              message={getApiErrorMessage(analyticsQuery.error)}
              onRetry={analyticsQuery.refetch}
            />
          ) : (
            <CompletionOverviewChart
              data={analyticsQuery.data?.completionOverview ?? []}
            />
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-main-text">
              Task Distribution
            </h2>
            <p className="text-xs text-secondary-text">
              Breakdown by Pending, In Progress, and Completed
            </p>
          </div>
          {analyticsQuery.isLoading ? (
            <Skeleton className="h-72 rounded-xl" />
          ) : analyticsQuery.isError ? (
            <ErrorState
              title="Distribution unavailable"
              message={getApiErrorMessage(analyticsQuery.error)}
              onRetry={analyticsQuery.refetch}
            />
          ) : (
            <TaskDistributionChart
              data={analyticsQuery.data?.taskDistribution ?? []}
            />
          )}
        </div>
      </section>

      {/* Weekly Productivity + My Assigned Tasks + Recent Activities */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-5">
          {/* Weekly Productivity */}
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-main-text">
                Weekly Productivity
              </h2>
              <p className="text-xs text-secondary-text">
                Tasks completed each day this week
              </p>
            </div>
            {analyticsQuery.isLoading ? (
              <Skeleton className="h-64 rounded-xl" />
            ) : analyticsQuery.isError ? (
              <ErrorState
                title="Productivity chart unavailable"
                message={getApiErrorMessage(analyticsQuery.error)}
                onRetry={analyticsQuery.refetch}
              />
            ) : (
              <WeeklyProductivityChart
                data={analyticsQuery.data?.weeklyProductivity ?? []}
              />
            )}
          </div>

          {/* My Assigned Tasks */}
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-main-text">
                  My Assigned Tasks
                </h2>
                <p className="text-xs text-secondary-text">
                  Action items assigned directly to you
                </p>
              </div>
              <Link
                href="/my-tasks"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View All Tasks
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {myTasksQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 rounded-xl" />
                <Skeleton className="h-14 rounded-xl" />
                <Skeleton className="h-14 rounded-xl" />
              </div>
            ) : myTasksQuery.isError ? (
              <ErrorState
                title="Could not load assigned tasks"
                message={getApiErrorMessage(myTasksQuery.error)}
                onRetry={myTasksQuery.refetch}
              />
            ) : (
              <RecentTasks tasks={myTasksQuery.data ?? []} />
            )}
          </div>
        </div>

        {/* Recent Activities Timeline */}
        <div className="xl:col-span-5 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs h-fit">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-main-text">
                Recent Activities
              </h2>
              <p className="text-xs text-secondary-text">
                Latest events across projects and tasks
              </p>
            </div>
            <Link
              href="/activity"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View feed
            </Link>
          </div>

          {activitiesQuery.isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          ) : activitiesQuery.isError ? (
            <ErrorState
              title="Could not load activity feed"
              message={getApiErrorMessage(activitiesQuery.error)}
              onRetry={activitiesQuery.refetch}
            />
          ) : (
            <ActivityTimeline activities={activitiesQuery.data ?? []} />
          )}
        </div>
      </section>

      <ProjectFormModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
      />
      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
      />
    </div>
  );
}
