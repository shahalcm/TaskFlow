"use client";

import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  TaskComments,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "@/components/tasks";
import {
  Button,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Modal,
  Pagination,
  Tabs,
} from "@/components/ui";
import { useMyTasks, useUpdateTaskStatus } from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatDate, isTaskOverdue } from "@/lib/utils";
import type { Task, TaskFilters, TaskStatus } from "@/types";

type MyTasksTab =
  | "all"
  | "pending"
  | "in_progress"
  | "completed"
  | "overdue"
  | "upcoming";

export default function MyTasksPage() {
  const [activeTab, setActiveTab] = useState<MyTasksTab>("all");
  const [page, setPage] = useState(1);
  const [commentModalTask, setCommentModalTask] = useState<Task | null>(null);

  const filters: TaskFilters = useMemo(() => {
    const base: TaskFilters = { page, limit: 12, sortBy: "dueDate" };
    if (activeTab === "pending") base.status = "pending";
    if (activeTab === "in_progress") base.status = "in_progress";
    if (activeTab === "completed") base.status = "completed";
    if (activeTab === "overdue") base.deadline = "overdue";
    if (activeTab === "upcoming") base.deadline = "this_week";
    return base;
  }, [activeTab, page]);

  const { data, isLoading, isError, error, refetch } = useMyTasks(filters);
  const updateStatus = useUpdateTaskStatus();

  const tasks = data?.data ?? [];
  const pagination = data?.pagination;

  const getDeadlineText = (dueDate: string, status: TaskStatus) => {
    if (status === "completed") return "Completed";
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.round(
      (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    return `${diffDays}d left`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-main-text">
          My Tasks
        </h1>
        <p className="mt-1 text-sm text-secondary-text">
          Focus on work assigned directly to you, track upcoming deadlines, and
          post quick status updates.
        </p>
      </div>

      <Tabs<MyTasksTab>
        variant="pills"
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          setPage(1);
        }}
        items={[
          { id: "all", label: "All Assigned" },
          { id: "pending", label: "Pending" },
          { id: "in_progress", label: "In Progress" },
          { id: "completed", label: "Completed" },
          {
            id: "overdue",
            label: "Overdue",
            icon: <AlertTriangle className="h-3.5 w-3.5 text-danger" />,
          },
          {
            id: "upcoming",
            label: "Upcoming Deadlines",
            icon: <Clock className="h-3.5 w-3.5 text-primary" />,
          },
        ]}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load your tasks"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="No tasks in this queue"
          description={
            activeTab === "all"
              ? "You currently have no tasks assigned to you."
              : "No assigned tasks match the selected status or deadline filter."
          }
          action={
            activeTab !== "all" ? (
              <Button variant="outline" onClick={() => setActiveTab("all")}>
                Show All My Tasks
              </Button>
            ) : (
              <Link
                href="/tasks"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Explore All Workspace Tasks
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task.dueDate, task.status);
              const deadlineHint = getDeadlineText(task.dueDate, task.status);

              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all hover:shadow-md hover:border-primary/30"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/projects/${task.project.id}`}
                        className="text-xs font-semibold text-primary hover:underline truncate"
                      >
                        {task.project.name}
                      </Link>
                      <TaskPriorityBadge priority={task.priority} />
                    </div>

                    <div>
                      <Link
                        href={`/tasks/${task.id}`}
                        className="text-base font-semibold text-main-text hover:text-primary transition-colors line-clamp-2"
                      >
                        {task.title}
                      </Link>
                      <p className="mt-1.5 text-xs text-secondary-text line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 pt-4 border-t border-border/80">
                    <div className="flex items-center justify-between gap-2">
                      <TaskStatusBadge status={task.status} />
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          overdue ? "text-danger" : "text-secondary-text"
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(task.dueDate, {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        ({deadlineHint})
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <select
                        aria-label={`Update status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          updateStatus.mutate({
                            id: task.id,
                            status: e.target.value as TaskStatus,
                          })
                        }
                        className="h-8 flex-1 rounded-lg border border-border bg-surface-subtle/50 px-2.5 text-xs font-medium text-main-text focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        <option value="todo">To Do</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCommentModalTask(task)}
                        leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
                      >
                        {task.commentsCount ?? 0}
                      </Button>

                      <Link
                        href={`/tasks/${task.id}`}
                        aria-label="Open task details"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {/* Quick Comments Modal */}
      <Modal
        open={Boolean(commentModalTask)}
        onClose={() => setCommentModalTask(null)}
        size="lg"
        title={commentModalTask?.title ?? "Task Discussion"}
        description={
          commentModalTask
            ? `Project: ${commentModalTask.project.name}`
            : undefined
        }
      >
        {commentModalTask && <TaskComments taskId={commentModalTask.id} />}
      </Modal>
    </div>
  );
}
