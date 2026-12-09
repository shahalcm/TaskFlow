"use client";

import {
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";
import { useState } from "react";
import { ProjectCard, ProjectFormModal } from "@/components/projects";
import {
  Button,
  CardSkeleton,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
} from "@/components/ui";
import {
  useDebounce,
  useDeleteProject,
  usePermissions,
  useProjects,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import type { Project, ProjectFilters } from "@/types";

export default function ProjectsPage() {
  const { can } = usePermissions();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);

  const [filters, setFilters] = useState<ProjectFilters>({
    status: "all",
    sortBy: "newest",
    page: 1,
    limit: 9,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const activeFilters: ProjectFilters = {
    ...filters,
    search: debouncedSearch || undefined,
  };

  const { data, isLoading, isError, error, refetch } =
    useProjects(activeFilters);
  const deleteProject = useDeleteProject();

  const projects = data?.data ?? [];
  const pagination = data?.pagination;

  const openCreateModal = () => {
    setEditingProject(null);
    setModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingProject) return;
    deleteProject.mutate(deletingProject.id, {
      onSuccess: () => setDeletingProject(null),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-main-text">
            Projects
          </h1>
          <p className="mt-1 text-sm text-secondary-text">
            Manage roadmaps, assign project leads, and track milestone progress
            across teams.
          </p>
        </div>

        {can("project:create") && (
          <Button
            onClick={openCreateModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Project
          </Button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-3">
          <Input
            placeholder="Search projects..."
            leftIcon={<Search className="h-4 w-4" />}
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setFilters((prev) => ({ ...prev, page: 1 }));
            }}
            containerClassName="flex-1 max-w-md"
          />

          <Select
            value={filters.status ?? "all"}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value as ProjectFilters["status"],
                page: 1,
              }))
            }
            options={[
              { value: "all", label: "All Statuses" },
              { value: "planning", label: "Planning" },
              { value: "active", label: "Active" },
              { value: "on_hold", label: "On Hold" },
              { value: "completed", label: "Completed" },
              { value: "archived", label: "Archived" },
            ]}
            containerClassName="sm:w-44"
          />

          <Select
            value={filters.sortBy ?? "newest"}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                sortBy: e.target.value as ProjectFilters["sortBy"],
              }))
            }
            options={[
              { value: "newest", label: "Sort: Newest" },
              { value: "deadline", label: "Sort: Deadline" },
              { value: "progress", label: "Sort: Progress" },
              { value: "name", label: "Sort: Name (A-Z)" },
            ]}
            containerClassName="sm:w-44"
          />
        </div>

        {/* Grid/List Toggle */}
        <div className="inline-flex items-center rounded-xl border border-border bg-surface-subtle/60 p-1 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-surface text-main-text shadow-2xs"
                : "text-secondary-text hover:text-main-text"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === "list"
                ? "bg-surface text-main-text shadow-2xs"
                : "text-secondary-text hover:text-main-text"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load projects"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title={
            debouncedSearch || filters.status !== "all"
              ? "No matching projects found"
              : "No projects created yet"
          }
          description={
            debouncedSearch || filters.status !== "all"
              ? "Try clearing or adjusting your search query and status filter."
              : "Launch your first project to organize team members, timelines, and deliverables."
          }
          action={
            debouncedSearch || filters.status !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setFilters((prev) => ({ ...prev, status: "all", page: 1 }));
                }}
              >
                Reset Filters
              </Button>
            ) : can("project:create") ? (
              <Button
                onClick={openCreateModal}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Create First Project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
                : "space-y-3"
            }
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                view={viewMode}
                onEdit={(p) => {
                  setEditingProject(p);
                  setModalOpen(true);
                }}
                onDelete={(p) => setDeletingProject(p)}
              />
            ))}
          </div>

          {pagination && (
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

      <ProjectFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        project={editingProject}
      />

      <ConfirmDialog
        open={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteProject.isPending}
        title="Delete Project"
        description={`Are you sure you want to delete "${deletingProject?.name}"? Associated tasks and timeline history may be removed permanently.`}
        confirmLabel="Delete Project"
      />
    </div>
  );
}
