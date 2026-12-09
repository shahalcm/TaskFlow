"use client";

import {
  Calendar,
  Edit3,
  GripVertical,
  MessageSquare,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import type { DragEvent } from "react";
import { Avatar, Dropdown } from "@/components/ui";
import { KANBAN_COLUMNS } from "@/constants";
import { usePermissions } from "@/hooks";
import { cn, formatDate, isTaskOverdue } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import type { Task, TaskStatus } from "@/types";
import { TaskPriorityBadge, TaskStatusBadge } from "./task-badges";

export interface TaskCardProps {
  task: Task;
  variant?: "list" | "kanban";
  draggable?: boolean;
  isDragging?: boolean;
  onDragStart?: (e: DragEvent<HTMLDivElement>, task: Task) => void;
  onDragEnd?: () => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function TaskCard({
  task,
  variant = "list",
  draggable = false,
  isDragging = false,
  onDragStart,
  onDragEnd,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const { can, isAdmin, isProjectManager } = usePermissions();
  const currentUser = useAppSelector((state) => state.auth.user);
  const canModifyThisTask =
    isAdmin ||
    isProjectManager ||
    task.assignee?.id === currentUser?.id ||
    task.reporter?.id === currentUser?.id;
  const canEdit = can("task:edit") && canModifyThisTask;
  const canDelete = can("task:delete");
  const canDrag = draggable && canEdit;
  const canChangeStatus = Boolean(onStatusChange) && canModifyThisTask;
  const overdue = isTaskOverdue(task.dueDate, task.status);

  if (variant === "list") {
    return (
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs transition-all hover:shadow-md hover:border-primary/30">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/tasks/${task.id}`}
              className="text-sm font-semibold text-main-text hover:text-primary transition-colors truncate"
            >
              {task.title}
            </Link>
            <TaskPriorityBadge priority={task.priority} />
            <TaskStatusBadge status={task.status} />
          </div>
          <p className="text-xs text-secondary-text line-clamp-1">
            {task.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-secondary-text">
            <Link
              href={`/projects/${task.project.id}`}
              className="font-medium text-primary hover:underline"
            >
              {task.project.name}
            </Link>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {task.commentsCount ?? 0}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium",
              overdue
                ? "bg-red-50 text-danger dark:bg-red-950/50"
                : "bg-surface-subtle text-secondary-text"
            )}
          >
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(task.dueDate, { month: "short", day: "numeric" })}
          </span>

          {task.assignee ? (
            <div className="flex items-center gap-2">
              <Avatar
                name={task.assignee.fullName}
                src={task.assignee.avatarUrl}
                size="xs"
              />
              <span className="text-xs font-medium text-main-text hidden sm:inline">
                {task.assignee.fullName}
              </span>
            </div>
          ) : (
            <span className="text-xs text-secondary-text">Unassigned</span>
          )}

          {(canEdit || canDelete || canChangeStatus) && (
            <Dropdown
              align="right"
              trigger={
                <button
                  type="button"
                  aria-label="Task actions"
                  className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              }
            >
              {(close) => (
                <>
                  {canChangeStatus && onStatusChange && (
                    <div className="px-2 py-1">
                      <p className="px-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-text">
                        Move to
                      </p>
                      {KANBAN_COLUMNS.filter((c) => c.id !== task.status).map(
                        (col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => {
                              close();
                              onStatusChange(task.id, col.id);
                            }}
                            className="flex w-full items-center rounded-lg px-2 py-1.5 text-xs text-main-text hover:bg-surface-subtle cursor-pointer"
                          >
                            {col.title}
                          </button>
                        )
                      )}
                      <div className="my-1 border-t border-border" />
                    </div>
                  )}
                  {canEdit && onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onEdit(task);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-secondary-text" />
                      Edit Task
                    </button>
                  )}
                  {canDelete && onDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onDelete(task);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Task
                    </button>
                  )}
                </>
              )}
            </Dropdown>
          )}
        </div>
      </div>
    );
  }

  // Kanban Card
  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => canDrag && onDragStart?.(e, task)}
      onDragEnd={onDragEnd}
      className={cn(
        "group rounded-xl border border-border bg-surface p-3.5 shadow-2xs transition-all duration-150 hover:shadow-md hover:border-primary/35",
        canDrag ? "cursor-grab active:cursor-grabbing" : "",
        isDragging ? "opacity-45 scale-[0.98] ring-2 ring-primary/40" : ""
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <TaskPriorityBadge priority={task.priority} />
          <Link
            href={`/projects/${task.project.id}`}
            className="text-[11px] font-medium text-secondary-text hover:text-primary truncate max-w-[130px]"
          >
            {task.project.name}
          </Link>
        </div>

        <div className="flex items-center gap-1">
          {canDrag && (
            <GripVertical className="h-3.5 w-3.5 text-secondary-text/50 opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
          {(canEdit || canDelete || canChangeStatus) && (
            <Dropdown
              align="right"
              trigger={
                <button
                  type="button"
                  aria-label="Kanban task options"
                  className="rounded-md p-1 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              }
            >
              {(close) => (
                <>
                  {canChangeStatus && onStatusChange && (
                    <div className="px-2 py-1">
                      <p className="px-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-text">
                        Move to column
                      </p>
                      {KANBAN_COLUMNS.filter((c) => c.id !== task.status).map(
                        (col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => {
                              close();
                              onStatusChange(task.id, col.id);
                            }}
                            className="flex w-full items-center rounded-lg px-2 py-1.5 text-xs text-main-text hover:bg-surface-subtle cursor-pointer"
                          >
                            {col.title}
                          </button>
                        )
                      )}
                      <div className="my-1 border-t border-border" />
                    </div>
                  )}
                  {canEdit && onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onEdit(task);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-secondary-text" />
                      Edit
                    </button>
                  )}
                  {canDelete && onDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onDelete(task);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </>
              )}
            </Dropdown>
          )}
        </div>
      </div>

      <Link
        href={`/tasks/${task.id}`}
        className="mt-2.5 block text-sm font-semibold text-main-text hover:text-primary transition-colors line-clamp-2"
      >
        {task.title}
      </Link>

      {task.description && (
        <p className="mt-1.5 text-xs text-secondary-text line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-2 pt-3 border-t border-border/70">
        <div className="flex items-center gap-2.5 text-[11px]">
          <span
            className={cn(
              "inline-flex items-center gap-1 font-medium",
              overdue ? "text-danger" : "text-secondary-text"
            )}
          >
            <Calendar className="h-3 w-3" />
            {formatDate(task.dueDate, { month: "short", day: "numeric" })}
          </span>
          <span className="inline-flex items-center gap-1 text-secondary-text">
            <MessageSquare className="h-3 w-3" />
            {task.commentsCount ?? 0}
          </span>
        </div>

        {task.assignee ? (
          <Avatar
            name={task.assignee.fullName}
            src={task.assignee.avatarUrl}
            size="xs"
          />
        ) : (
          <span className="text-[10px] font-medium text-secondary-text">
            Unassigned
          </span>
        )}
      </div>
    </div>
  );
}
