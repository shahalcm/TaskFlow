"use client";

import {
  Kanban,
  LayoutList,
  ListTodo,
  Plus,
  Table2,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  KanbanBoard,
  TaskCard,
  TaskFiltersBar,
  TaskFormModal,
  TaskTable,
} from "@/components/tasks";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  TableSkeleton,
} from "@/components/ui";
import {
  useDebounce,
  useDeleteTask,
  usePermissions,
  useProjects,
  useTasks,
  useTeamMembers,
  useUpdateTaskStatus,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import type { Task, TaskFilters, TaskStatus } from "@/types";

type TaskViewMode = "list" | "kanban" | "table";

function TasksWorkspace({ initialSearch }: { initialSearch: string }) {
  const { can } = usePermissions();

  const [viewMode, setViewMode] = useState<TaskViewMode>("kanban");
  const [filters, setFilters] = useState<TaskFilters>({
    search: initialSearch,
    projectId: "all",
    status: "all",
    priority: "all",
    assigneeId: "all",
    deadline: "all",
    sortBy: "dueDate",
    sortOrder: "asc",
    page: 1,
    limit: 15,
  });

  const debouncedSearch = useDebounce(filters.search ?? "", 300);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [defaultModalStatus, setDefaultModalStatus] =
    useState<TaskStatus>("pending");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const queryFilters: TaskFilters = {
    ...filters,
    search: debouncedSearch || undefined,
    limit: viewMode === "kanban" ? 100 : filters.limit,
  };

  const tasksQuery = useTasks(queryFilters);
  const projectsQuery = useProjects({ limit: 50 });
  const membersQuery = useTeamMembers();
  const updateTaskStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();

  const tasks = tasksQuery.data?.data ?? [];
  const pagination = tasksQuery.data?.pagination;

  const handleResetFilters = () => {
    setFilters({
      search: "",
      projectId: "all",
      status: "all",
      priority: "all",
      assigneeId: "all",
      deadline: "all",
      startDate: undefined,
      endDate: undefined,
      sortBy: "dueDate",
      sortOrder: "asc",
      page: 1,
      limit: 15,
    });
  };

  const openCreateModal = (status: TaskStatus = "pending") => {
    setEditingTask(null);
    setDefaultModalStatus(status);
    setTaskModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-main-text">
            All Tasks
          </h1>
          <p className="mt-1 text-sm text-secondary-text">
            Plan, prioritize, and track execution across list, Kanban board, and
            table views.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Switcher */}
          <div className="inline-flex items-center rounded-xl border border-border bg-surface p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-primary text-white"
                  : "text-secondary-text hover:text-main-text"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "kanban"
                  ? "bg-primary text-white"
                  : "text-secondary-text hover:text-main-text"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-primary text-white"
                  : "text-secondary-text hover:text-main-text"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Table
            </button>
          </div>

          {can("task:create") && (
            <Button
              onClick={() => openCreateModal("pending")}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Create Task
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <TaskFiltersBar
        filters={filters}
        projects={projectsQuery.data?.data ?? []}
        members={membersQuery.data ?? []}
        onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
        onReset={handleResetFilters}
      />

      {/* Task Views */}
      {tasksQuery.isLoading ? (
        viewMode === "table" ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-96 rounded-2xl" />
            ))}
          </div>
        )
      ) : tasksQuery.isError ? (
        <ErrorState
          title="Unable to load tasks"
          message={getApiErrorMessage(tasksQuery.error)}
          onRetry={tasksQuery.refetch}
        />
      ) : tasks.length === 0 && viewMode !== "kanban" ? (
        <EmptyState
          icon={<ListTodo className="h-6 w-6" />}
          title="No tasks match your current filters"
          description="Try resetting your filters or create a new task to get started."
          action={
            <div className="flex items-center gap-2.5">
              <Button variant="outline" onClick={handleResetFilters}>
                Reset Filters
              </Button>
              {can("task:create") && (
                <Button
                  onClick={() => openCreateModal("pending")}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Create Task
                </Button>
              )}
            </div>
          }
        />
      ) : (
        <>
          {viewMode === "kanban" && (
            <KanbanBoard
              tasks={tasks}
              onAddTask={
                can("task:create") ? (s) => openCreateModal(s) : undefined
              }
              onEditTask={(t) => {
                setEditingTask(t);
                setTaskModalOpen(true);
              }}
              onDeleteTask={(t) => setDeletingTask(t)}
            />
          )}

          {viewMode === "list" && (
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  variant="list"
                  onStatusChange={(id, status) =>
                    updateTaskStatus.mutate({ id, status })
                  }
                  onEdit={(t) => {
                    setEditingTask(t);
                    setTaskModalOpen(true);
                  }}
                  onDelete={(t) => setDeletingTask(t)}
                />
              ))}
            </div>
          )}

          {viewMode === "table" && (
            <TaskTable
              tasks={tasks}
              onStatusChange={(id, status) =>
                updateTaskStatus.mutate({ id, status })
              }
              onEdit={(t) => {
                setEditingTask(t);
                setTaskModalOpen(true);
              }}
              onDelete={(t) => setDeletingTask(t)}
            />
          )}

          {viewMode !== "kanban" && pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(page) =>
                setFilters((prev) => ({ ...prev, page }))
              }
            />
          )}
        </>
      )}

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        defaultStatus={defaultModalStatus}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (!deletingTask) return;
          deleteTask.mutate(deletingTask.id, {
            onSuccess: () => setDeletingTask(null),
          });
        }}
        isLoading={deleteTask.isPending}
        title="Delete Task"
        description={`Are you sure you want to delete "${deletingTask?.title}"? All comments and activity on this task will be removed.`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}

function TasksPageContent() {
  const searchParams = useSearchParams();
  const paramSearch = searchParams.get("search") ?? "";
  return <TasksWorkspace key={paramSearch} initialSearch={paramSearch} />;
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-24 rounded-2xl" />
          <TableSkeleton rows={6} />
        </div>
      }
    >
      <TasksPageContent />
    </Suspense>
  );
}
