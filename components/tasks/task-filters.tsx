"use client";

import { RotateCcw, Search } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import type { Project, TaskFilters, TeamMember } from "@/types";

export interface TaskFiltersBarProps {
  filters: TaskFilters;
  projects: Project[];
  members: TeamMember[];
  onChange: (next: Partial<TaskFilters>) => void;
  onReset: () => void;
  hideAssignee?: boolean;
}

export function TaskFiltersBar({
  filters,
  projects,
  members,
  onChange,
  onReset,
  hideAssignee = false,
}: TaskFiltersBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.projectId && filters.projectId !== "all") ||
      (filters.status && filters.status !== "all") ||
      (filters.priority && filters.priority !== "all") ||
      (filters.assigneeId && filters.assigneeId !== "all") ||
      (filters.deadline && filters.deadline !== "all") ||
      filters.startDate ||
      filters.endDate
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-2xs space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search tasks by title or description..."
            leftIcon={<Search className="h-4 w-4" />}
            value={filters.search ?? ""}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
          />
        </div>

        <Select
          value={filters.projectId ?? "all"}
          onChange={(e) => onChange({ projectId: e.target.value, page: 1 })}
          options={[
            { value: "all", label: "All Projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />

        <Select
          value={filters.status ?? "all"}
          onChange={(e) =>
            onChange({
              status: e.target.value as TaskFilters["status"],
              page: 1,
            })
          }
          options={[
            { value: "all", label: "All Statuses" },
            { value: "todo", label: "To Do" },
            { value: "pending", label: "Pending" },
            { value: "in_progress", label: "In Progress" },
            { value: "completed", label: "Completed" },
          ]}
        />

        <Select
          value={filters.priority ?? "all"}
          onChange={(e) =>
            onChange({
              priority: e.target.value as TaskFilters["priority"],
              page: 1,
            })
          }
          options={[
            { value: "all", label: "All Priorities" },
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
            { value: "urgent", label: "Urgent" },
          ]}
        />

        {!hideAssignee && (
          <Select
            value={filters.assigneeId ?? "all"}
            onChange={(e) =>
              onChange({ assigneeId: e.target.value, page: 1 })
            }
            options={[
              { value: "all", label: "All Assignees" },
              ...members.map((m) => ({ value: m.id, label: m.fullName })),
            ]}
          />
        )}

        <Select
          value={filters.deadline ?? "all"}
          onChange={(e) =>
            onChange({
              deadline: e.target.value as TaskFilters["deadline"],
              page: 1,
            })
          }
          options={[
            { value: "all", label: "Any Deadline" },
            { value: "overdue", label: "Overdue" },
            { value: "today", label: "Due Today" },
            { value: "this_week", label: "This Week" },
            { value: "upcoming", label: "Upcoming" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
        <div className="flex flex-wrap items-center gap-3 text-xs text-secondary-text">
          <div className="flex items-center gap-2">
            <span>Sort by:</span>
            <Select
              className="h-8 text-xs min-w-[140px]"
              value={filters.sortBy ?? "dueDate"}
              onChange={(e) =>
                onChange({
                  sortBy: e.target.value as TaskFilters["sortBy"],
                })
              }
              options={[
                { value: "dueDate", label: "Due Date" },
                { value: "priority", label: "Priority" },
                { value: "newest", label: "Newest First" },
                { value: "title", label: "Title (A-Z)" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span>Due range:</span>
            <input
              type="date"
              aria-label="Filter from date"
              value={filters.startDate ?? ""}
              onChange={(e) =>
                onChange({ startDate: e.target.value || undefined, page: 1 })
              }
              className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs text-main-text focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <span>to</span>
            <input
              type="date"
              aria-label="Filter to date"
              value={filters.endDate ?? ""}
              onChange={(e) =>
                onChange({ endDate: e.target.value || undefined, page: 1 })
              }
              className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs text-main-text focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Reset Filters
          </Button>
        )}
      </div>
    </div>
  );
}
