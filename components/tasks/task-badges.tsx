import { Badge } from "@/components/ui";
import { TASK_PRIORITY_META, TASK_STATUS_META } from "@/constants";
import type { TaskPriority, TaskStatus } from "@/types";

export function TaskStatusBadge({
  status,
  size = "sm",
}: {
  status: TaskStatus;
  size?: "sm" | "md";
}) {
  const meta = TASK_STATUS_META[status] ?? TASK_STATUS_META.pending;
  return (
    <Badge variant={meta.variant} size={size} dot>
      {meta.label}
    </Badge>
  );
}

export function TaskPriorityBadge({
  priority,
  size = "sm",
}: {
  priority: TaskPriority;
  size?: "sm" | "md";
}) {
  const meta = TASK_PRIORITY_META[priority] ?? TASK_PRIORITY_META.medium;
  return (
    <Badge variant={meta.variant} size={size}>
      {meta.label}
    </Badge>
  );
}
