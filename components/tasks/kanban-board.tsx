"use client";

import { useState, type DragEvent } from "react";
import { KANBAN_COLUMNS } from "@/constants";
import { useUpdateTaskStatus } from "@/hooks";
import type { Task, TaskStatus } from "@/types";
import { KanbanColumn } from "./kanban-column";

export interface KanbanBoardProps {
  tasks: Task[];
  onAddTask?: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

export function KanbanBoard({
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: KanbanBoardProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const updateStatus = useUpdateTaskStatus();

  const handleDragStart = (e: DragEvent<HTMLDivElement>, task: Task) => {
    setDraggingTaskId(task.id);
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
  };

  const handleStatusTransition = (taskId: string, targetStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;
    updateStatus.mutate({ id: taskId, status: targetStatus });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {KANBAN_COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);
        return (
          <KanbanColumn
            key={col.id}
            status={col.id}
            title={col.title}
            description={col.description}
            tasks={columnTasks}
            draggingTaskId={draggingTaskId}
            onDropTask={handleStatusTransition}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onStatusChange={handleStatusTransition}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        );
      })}
    </div>
  );
}
