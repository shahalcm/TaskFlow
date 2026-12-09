import { ArrowRight, Calendar, CheckSquare } from "lucide-react";
import Link from "next/link";
import { Avatar, Badge, EmptyState } from "@/components/ui";
import { TASK_PRIORITY_META, TASK_STATUS_META } from "@/constants";
import { formatDate, isTaskOverdue } from "@/lib/utils";
import type { Task } from "@/types";

export function RecentTasks({ tasks }: { tasks: Task[] }) {
  if (!tasks || tasks.length === 0) {
    return (
      <EmptyState
        icon={<CheckSquare className="h-5 w-5" />}
        title="No assigned tasks"
        description="Tasks assigned to you will appear here with quick access to deadlines and status."
        action={
          <Link
            href="/tasks"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Browse all tasks
          </Link>
        }
      />
    );
  }

  return (
    <div className="divide-y divide-border">
      {tasks.map((task) => {
        const statusMeta = TASK_STATUS_META[task.status];
        const priorityMeta = TASK_PRIORITY_META[task.priority];
        const overdue = isTaskOverdue(task.dueDate, task.status);

        return (
          <Link
            key={task.id}
            href={`/tasks/${task.id}`}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-1 hover:bg-surface-subtle/50 rounded-xl transition-colors group"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-main-text group-hover:text-primary transition-colors truncate">
                  {task.title}
                </span>
              </div>
              <p className="text-xs text-secondary-text truncate">
                {task.project?.name ?? "General Workspace"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Badge variant={priorityMeta.variant}>
                {priorityMeta.label}
              </Badge>
              <Badge variant={statusMeta.variant} dot>
                {statusMeta.label}
              </Badge>
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  overdue ? "text-danger" : "text-secondary-text"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(task.dueDate, { month: "short", day: "numeric" })}
              </span>
              {task.assignee && (
                <Avatar
                  name={task.assignee.fullName}
                  src={task.assignee.avatarUrl}
                  size="xs"
                />
              )}
              <ArrowRight className="h-3.5 w-3.5 text-secondary-text opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
