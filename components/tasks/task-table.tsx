"use client";

import { Calendar, Edit3, MessageSquare, Trash2 } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui";
import { usePermissions } from "@/hooks";
import { formatDate, isTaskOverdue } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";
import { TaskPriorityBadge } from "./task-badges";

export interface TaskTableProps {
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTable({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskTableProps) {
  const { can } = usePermissions();
  const canEdit = can("task:edit");
  const canDelete = can("task:delete");

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-secondary-text">
              <th className="py-3.5 px-5">Task</th>
              <th className="py-3.5 px-4">Project</th>
              <th className="py-3.5 px-4">Assignee</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-sm">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task.dueDate, task.status);
              return (
                <tr
                  key={task.id}
                  className="hover:bg-surface-subtle/40 transition-colors"
                >
                  <td className="py-3.5 px-5 max-w-xs">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="font-semibold text-main-text hover:text-primary transition-colors block truncate"
                    >
                      {task.title}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-secondary-text">
                      <span className="truncate">{task.description}</span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <MessageSquare className="h-3 w-3" />
                        {task.commentsCount ?? 0}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <Link
                      href={`/projects/${task.project.id}`}
                      className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
                    >
                      {task.project.name}
                    </Link>
                  </td>

                  <td className="py-3.5 px-4">
                    {task.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar
                          name={task.assignee.fullName}
                          src={task.assignee.avatarUrl}
                          size="xs"
                        />
                        <span className="text-xs font-medium text-main-text whitespace-nowrap">
                          {task.assignee.fullName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-secondary-text">
                        Unassigned
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <TaskPriorityBadge priority={task.priority} />
                  </td>

                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Change status for ${task.title}`}
                      value={task.status}
                      onChange={(e) =>
                        onStatusChange(task.id, e.target.value as TaskStatus)
                      }
                      className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-main-text focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    >
                      <option value="todo">To Do</option>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        overdue ? "text-danger" : "text-secondary-text"
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(task.dueDate, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </td>

                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(task)}
                          aria-label="Edit task"
                          className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(task)}
                          aria-label="Delete task"
                          className="rounded-lg p-1.5 text-secondary-text hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
