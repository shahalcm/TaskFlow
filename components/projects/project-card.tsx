"use client";

import {
  Calendar,
  Edit3,
  MoreHorizontal,
  Trash2,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarGroup, Badge, Dropdown } from "@/components/ui";
import { PROJECT_STATUS_META } from "@/constants";
import { usePermissions } from "@/hooks";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types";
import { ProjectProgress } from "./project-progress";

export interface ProjectCardProps {
  project: Project;
  view?: "grid" | "list";
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectCard({
  project,
  view = "grid",
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const { can } = usePermissions();
  const canEdit = can("project:edit");
  const canDelete = can("project:delete");
  const statusMeta = PROJECT_STATUS_META[project.status];

  if (view === "list") {
    return (
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all hover:shadow-md hover:border-primary/30">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/projects/${project.id}`}
              className="text-base font-semibold text-main-text hover:text-primary transition-colors truncate"
            >
              {project.name}
            </Link>
            <Badge variant={statusMeta.variant} dot>
              {statusMeta.label}
            </Badge>
          </div>
          <p className="text-xs text-secondary-text line-clamp-1">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 shrink-0">
          <div className="flex items-center gap-2 text-xs text-secondary-text">
            <Avatar
              name={project.manager?.fullName}
              src={project.manager?.avatarUrl}
              size="xs"
            />
            <span className="font-medium text-main-text">
              {project.manager?.fullName ?? "Unassigned"}
            </span>
          </div>

          <AvatarGroup users={project.members ?? []} max={3} size="xs" />

          <div className="w-40">
            <ProjectProgress
              completedTasks={project.completedTasks}
              totalTasks={project.totalTasks}
              progress={project.progress}
            />
          </div>

          <div className="text-xs text-secondary-text whitespace-nowrap">
            <span>{formatDate(project.startDate, { month: "short", day: "numeric" })}</span>
            <span className="mx-1">&rarr;</span>
            <span className="font-medium text-main-text">
              {formatDate(project.endDate, { month: "short", day: "numeric", year: "numeric" })}
            </span>
          </div>

          {(canEdit || canDelete) && (
            <Dropdown
              align="right"
              trigger={
                <button
                  type="button"
                  aria-label="Project actions"
                  className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              }
            >
              {(close) => (
                <>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onEdit(project);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-secondary-text" />
                      Edit Project
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onDelete(project);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Project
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

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all duration-150 hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Badge variant={statusMeta.variant} dot className="mb-2.5">
            {statusMeta.label}
          </Badge>
          <Link
            href={`/projects/${project.id}`}
            className="block text-base font-semibold text-main-text hover:text-primary transition-colors truncate"
          >
            {project.name}
          </Link>
        </div>

        {(canEdit || canDelete) && (
          <Dropdown
            align="right"
            trigger={
              <button
                type="button"
                aria-label="Project options"
                className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text cursor-pointer"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          >
            {(close) => (
              <>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onEdit(project);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-secondary-text" />
                    Edit Project
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onDelete(project);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Project
                  </button>
                )}
              </>
            )}
          </Dropdown>
        )}
      </div>

      <p className="mt-2 text-xs text-secondary-text line-clamp-2 min-h-[34px] leading-relaxed">
        {project.description}
      </p>

      <div className="mt-4">
        <ProjectProgress
          completedTasks={project.completedTasks}
          totalTasks={project.totalTasks}
          progress={project.progress}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-border/70 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <UserCheck className="h-3.5 w-3.5 text-secondary-text shrink-0" />
          <span className="truncate text-secondary-text">
            Lead:{" "}
            <strong className="font-medium text-main-text">
              {project.manager?.fullName ?? "Unassigned"}
            </strong>
          </span>
        </div>
        <AvatarGroup users={project.members ?? []} max={4} size="xs" />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-secondary-text">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          Start: {formatDate(project.startDate, { month: "short", day: "numeric" })}
        </span>
        <span className="font-medium text-main-text">
          Due: {formatDate(project.endDate, { month: "short", day: "numeric", year: "numeric" })}
        </span>
      </div>
    </div>
  );
}
