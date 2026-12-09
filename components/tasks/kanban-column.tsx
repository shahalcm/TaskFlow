"use client";

import { Plus } from "lucide-react";
import { useState, type DragEvent } from "react";
import { TASK_STATUS_META } from "@/constants";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";
import { TaskCard } from "./task-card";

export interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  description: string;
  tasks: Task[];
  draggingTaskId: string | null;
  onDropTask: (taskId: string, targetStatus: TaskStatus) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, task: Task) => void;
  onDragEnd: () => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAddTask?: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

export function KanbanColumn({
  status,
  title,
  description,
  tasks,
  draggingTaskId,
  onDropTask,
  onDragStart,
  onDragEnd,
  onStatusChange,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const statusMeta = TASK_STATUS_META[status];

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      onDropTask(taskId, status);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-surface-subtle/50 p-3.5 min-h-[460px] transition-all duration-150",
        isDragOver
          ? "ring-2 ring-primary bg-primary-soft/25 border-primary/50"
          : ""
      )}
    >
      <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: statusMeta.dotColor }}
            />
            <h3 className="text-sm font-semibold text-main-text">{title}</h3>
            <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-secondary-text border border-border">
              {tasks.length}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-secondary-text">{description}</p>
        </div>

        {onAddTask && (
          <button
            type="button"
            onClick={() => onAddTask(status)}
            aria-label={`Add task to ${title}`}
            className="rounded-lg p-1.5 text-secondary-text hover:bg-surface hover:text-primary transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3">
        {tasks.length === 0 ? (
          <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border/90 bg-surface/50 px-4 text-center">
            <p className="text-xs text-secondary-text">
              {isDragOver
                ? `Drop task to move to ${title}`
                : `No tasks in ${title}`}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              variant="kanban"
              draggable
              isDragging={draggingTaskId === task.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onStatusChange={onStatusChange}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
