"use client";

import {
  Activity,
  ArrowLeft,
  Calendar,
  Edit3,
  FolderKanban,
  MessageSquare,
  Paperclip,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { ActivityTimeline } from "@/components/dashboard";
import {
  TaskAttachments,
  TaskComments,
  TaskFormModal,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "@/components/tasks";
import {
  Avatar,
  Button,
  ConfirmDialog,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import {
  useDeleteTask,
  usePermissions,
  useTaskActivities,
  useTaskDetails,
  useUpdateTaskStatus,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatDate, isTaskOverdue } from "@/lib/utils";
import type { TaskStatus } from "@/types";

function TaskDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const taskId = params?.id ?? "";
  const { can } = usePermissions();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const taskQuery = useTaskDetails(taskId);
  const activitiesQuery = useTaskActivities(taskId);
  const updateStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();

  if (taskQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <ErrorState
        title="Unable to load task details"
        message={getApiErrorMessage(taskQuery.error)}
        onRetry={taskQuery.refetch}
      />
    );
  }

  const task = taskQuery.data;
  const activities = activitiesQuery.data ?? [];
  const overdue = isTaskOverdue(task.dueDate, task.status);

  const handleDelete = () => {
    deleteTask.mutate(task.id, {
      onSuccess: () => router.push("/tasks"),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Link
        href="/tasks"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-text hover:text-main-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to All Tasks
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Column: Information, Description, Comments, Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Task Information & 2. Task Description */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TaskStatusBadge status={task.status} size="md" />
                  <TaskPriorityBadge priority={task.priority} size="md" />
                  {overdue && (
                    <span className="rounded-full bg-red-50 dark:bg-red-950/60 px-2.5 py-0.5 text-xs font-semibold text-danger">
                      Overdue
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-main-text">
                  {task.title}
                </h1>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {can("task:edit") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditModalOpen(true)}
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                  >
                    Edit Task
                  </Button>
                )}
                {can("task:delete") && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteDialogOpen(true)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary-text mb-2">
                Description
              </h2>
              <p className="text-sm text-main-text whitespace-pre-wrap leading-relaxed">
                {task.description || "No description provided."}
              </p>
            </div>
          </div>

          {/* Attachments */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Paperclip className="h-4 w-4 text-primary" />
              <h2 className="text-base font-semibold text-main-text">
                Attachments
              </h2>
            </div>
            <TaskAttachments taskId={task.id} />
          </div>

          {/* 9. Comments */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <h2 className="text-base font-semibold text-main-text">
                Comments
              </h2>
            </div>
            <TaskComments taskId={task.id} />
          </div>

          {/* 10. Activity History */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="text-base font-semibold text-main-text">
                Activity History
              </h2>
            </div>
            {activitiesQuery.isLoading ? (
              <Skeleton className="h-32 rounded-xl" />
            ) : activitiesQuery.isError ? (
              <ErrorState
                title="Unable to load task activity"
                message={getApiErrorMessage(activitiesQuery.error)}
                onRetry={activitiesQuery.refetch}
              />
            ) : (
              <ActivityTimeline activities={activities} />
            )}
          </div>
        </div>

        {/* Sidebar Metadata: Project, Assignee, Priority, Status, Start Date, Due Date */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-5">
          <h2 className="text-sm font-semibold text-main-text border-b border-border pb-3">
            Task Properties
          </h2>

          {/* 6. Status */}
          <div className="space-y-1.5">
            <label
              htmlFor="detail-task-status"
              className="block text-xs font-semibold text-secondary-text"
            >
              Status
            </label>
            <select
              id="detail-task-status"
              value={task.status}
              onChange={(e) =>
                updateStatus.mutate({
                  id: task.id,
                  status: e.target.value as TaskStatus,
                })
              }
              className="w-full h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-main-text focus:outline-none focus:ring-3 focus:ring-primary/15 focus:border-primary cursor-pointer"
            >
              <option value="todo">To Do</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* 5. Priority */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-secondary-text">Priority</p>
            <div>
              <TaskPriorityBadge priority={task.priority} size="md" />
            </div>
          </div>

          {/* 3. Project Information */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-secondary-text">Project</p>
            <Link
              href={`/projects/${task.project.id}`}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2.5 text-sm font-semibold text-main-text hover:border-primary/40 hover:text-primary transition-colors"
            >
              <FolderKanban className="h-4 w-4 text-primary shrink-0" />
              <span className="truncate">{task.project.name}</span>
            </Link>
          </div>

          {/* 4. Assigned Team Member */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-secondary-text">
              Assigned Team Member
            </p>
            {task.assignee ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2.5">
                <Avatar
                  name={task.assignee.fullName}
                  src={task.assignee.avatarUrl}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-main-text truncate">
                    {task.assignee.fullName}
                  </p>
                  <p className="text-[11px] text-secondary-text truncate">
                    {task.assignee.email}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-secondary-text">Unassigned</p>
            )}
          </div>

          {/* 7. Start Date & 8. Due Date */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-secondary-text">
                Start Date
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-main-text">
                <Calendar className="h-3.5 w-3.5 text-secondary-text" />
                {formatDate(task.startDate)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-secondary-text">
                Due Date
              </p>
              <p
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  overdue ? "text-danger" : "text-main-text"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(task.dueDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <TaskFormModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        task={task}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleteTask.isPending}
        title="Delete Task"
        description={`Are you sure you want to delete "${task.title}"?`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}

export default function TaskDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      }
    >
      <TaskDetailsContent />
    </Suspense>
  );
}
