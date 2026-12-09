"use client";

import {
  Activity,
  ArrowLeft,
  Calendar,
  Edit3,
  ListTodo,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { ActivityTimeline } from "@/components/dashboard";
import { ProjectFormModal, ProjectProgress } from "@/components/projects";
import { TaskCard, TaskFormModal } from "@/components/tasks";
import {
  Avatar,
  Badge,
  Button,
  CardSkeleton,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Select,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { PROJECT_STATUS_META, ROLE_LABELS } from "@/constants";
import {
  useAddProjectMembers,
  useDeleteProject,
  useDeleteTask,
  usePermissions,
  useProjectActivities,
  useProjectDetails,
  useProjectTasks,
  useRemoveProjectMember,
  useTeamMembers,
  useUpdateTaskStatus,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { Task } from "@/types";

type ProjectTab = "overview" | "tasks" | "team" | "activity";

function ProjectDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = params?.id ?? "";
  const { can } = usePermissions();

  const [activeTab, setActiveTab] = useState<ProjectTab>("overview");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [selectedMemberToAdd, setSelectedMemberToAdd] = useState("");

  const projectQuery = useProjectDetails(projectId);
  const tasksQuery = useProjectTasks(projectId);
  const activitiesQuery = useProjectActivities(projectId);
  const teamMembersQuery = useTeamMembers(undefined, can("project:edit"));
  const addMembers = useAddProjectMembers(projectId);
  const removeMember = useRemoveProjectMember(projectId);
  const deleteProject = useDeleteProject();
  const deleteTask = useDeleteTask();
  const updateTaskStatus = useUpdateTaskStatus();

  if (projectQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <CardSkeleton />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <ErrorState
        title="Unable to load project details"
        message={getApiErrorMessage(projectQuery.error)}
        onRetry={projectQuery.refetch}
      />
    );
  }

  const project = projectQuery.data;
  const tasks = tasksQuery.data ?? [];
  const activities = activitiesQuery.data ?? [];
  const statusMeta = PROJECT_STATUS_META[project.status];

  const handleDeleteProject = () => {
    deleteProject.mutate(project.id, {
      onSuccess: () => router.push("/projects"),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-text hover:text-main-text mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-main-text">
                  {project.name}
                </h1>
                <Badge variant={statusMeta.variant} size="md" dot>
                  {statusMeta.label}
                </Badge>
              </div>
              <p className="text-sm text-secondary-text leading-relaxed">
                {project.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {can("task:create") && (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingTask(null);
                    setTaskModalOpen(true);
                  }}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Add Task
                </Button>
              )}
              {can("project:edit") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditModalOpen(true)}
                  leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                >
                  Edit
                </Button>
              )}
              {can("project:delete") && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Delete
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3">
              <Avatar
                name={project.manager?.fullName}
                src={project.manager?.avatarUrl}
                size="md"
              />
              <div>
                <p className="text-[11px] font-medium text-secondary-text">
                  Project Manager
                </p>
                <p className="text-sm font-semibold text-main-text">
                  {project.manager?.fullName ?? "Unassigned"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-secondary-text">
                  Project Timeline
                </p>
                <p className="text-sm font-semibold text-main-text">
                  {formatDate(project.startDate, {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  &rarr;{" "}
                  {formatDate(project.endDate, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <ProjectProgress
                completedTasks={project.completedTasks}
                totalTasks={project.totalTasks}
                progress={project.progress}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs<ProjectTab>
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "overview", label: "Overview" },
          {
            id: "tasks",
            label: "Tasks",
            count: tasks.length,
            icon: <ListTodo className="h-4 w-4" />,
          },
          {
            id: "team",
            label: "Team",
            count: project.members?.length ?? 0,
            icon: <Users className="h-4 w-4" />,
          },
          {
            id: "activity",
            label: "Activity",
            count: activities.length,
            icon: <Activity className="h-4 w-4" />,
          },
        ]}
      />

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-main-text">
                Associated Tasks
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("tasks")}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                View all tasks
              </button>
            </div>
            {tasksQuery.isLoading ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : tasks.length === 0 ? (
              <EmptyState
                icon={<ListTodo className="h-5 w-5" />}
                title="No tasks in this project yet"
                description="Add tasks to track milestones and assign work to team members."
              />
            ) : (
              <div className="space-y-3">
                {tasks.slice(0, 5).map((task) => (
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
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4 h-fit">
            <h2 className="text-base font-semibold text-main-text">
              Recent Activity
            </h2>
            {activitiesQuery.isLoading ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : (
              <ActivityTimeline activities={activities.slice(0, 6)} />
            )}
          </div>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-4">
          {tasksQuery.isLoading ? (
            <Skeleton className="h-56 rounded-2xl" />
          ) : tasksQuery.isError ? (
            <ErrorState
              title="Unable to load project tasks"
              message={getApiErrorMessage(tasksQuery.error)}
              onRetry={tasksQuery.refetch}
            />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={<ListTodo className="h-6 w-6" />}
              title="No tasks yet"
              description="Create the first task for this project."
              action={
                can("task:create") ? (
                  <Button
                    onClick={() => {
                      setEditingTask(null);
                      setTaskModalOpen(true);
                    }}
                    leftIcon={<Plus className="h-4 w-4" />}
                  >
                    Create Task
                  </Button>
                ) : undefined
              }
            />
          ) : (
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
        </div>
      )}

      {activeTab === "team" && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-5">
          {can("project:edit") && (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-border">
              <div className="flex-1 max-w-md">
                <Select
                  label="Add Team Member"
                  placeholder="Select a teammate to add..."
                  value={selectedMemberToAdd}
                  onChange={(e) => setSelectedMemberToAdd(e.target.value)}
                  options={(teamMembersQuery.data ?? [])
                    .filter(
                      (u) => !project.members?.some((m) => m.id === u.id)
                    )
                    .map((u) => ({
                      value: u.id,
                      label: `${u.fullName} (${u.email})`,
                    }))}
                />
              </div>
              <Button
                size="md"
                disabled={!selectedMemberToAdd}
                isLoading={addMembers.isPending}
                onClick={() => {
                  if (!selectedMemberToAdd) return;
                  addMembers.mutate([selectedMemberToAdd], {
                    onSuccess: () => setSelectedMemberToAdd(""),
                  });
                }}
                leftIcon={<UserPlus className="h-4 w-4" />}
              >
                Add Member
              </Button>
            </div>
          )}

          {!project.members || project.members.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No team members assigned"
              description="Add team members above or edit this project to assign teammates."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.members.map((member) => {
                const isLeadOrOwner = member.id === project.manager?.id;
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 bg-surface-subtle/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        name={member.fullName}
                        src={member.avatarUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-main-text truncate">
                          {member.fullName}
                        </p>
                        <p className="text-xs text-secondary-text truncate">
                          {member.email}
                        </p>
                        <Badge variant="primary" className="mt-1.5">
                          {ROLE_LABELS[member.role]}
                        </Badge>
                      </div>
                    </div>

                    {can("project:edit") && !isLeadOrOwner && (
                      <button
                        type="button"
                        onClick={() => removeMember.mutate(member.id)}
                        disabled={removeMember.isPending}
                        aria-label={`Remove ${member.fullName}`}
                        className="rounded-lg p-1.5 text-secondary-text hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/40 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div className="rounded-2xl border border-border bg-surface p-6">
          {activitiesQuery.isLoading ? (
            <Skeleton className="h-56 rounded-xl" />
          ) : activitiesQuery.isError ? (
            <ErrorState
              title="Unable to load project activity"
              message={getApiErrorMessage(activitiesQuery.error)}
              onRetry={activitiesQuery.refetch}
            />
          ) : (
            <ActivityTimeline activities={activities} />
          )}
        </div>
      )}

      <ProjectFormModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        project={project}
      />

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        defaultProjectId={project.id}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteProject}
        isLoading={deleteProject.isPending}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${project.name}"?`}
        confirmLabel="Delete Project"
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
        description={`Delete "${deletingTask?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}

export default function ProjectDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <CardSkeleton />
        </div>
      }
    >
      <ProjectDetailsContent />
    </Suspense>
  );
}
