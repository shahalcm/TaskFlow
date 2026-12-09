"use client";

import {
  CheckCircle2,
  FolderKanban,
  ListTodo,
  Mail,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProjectProgress } from "@/components/projects";
import { TaskPriorityBadge, TaskStatusBadge } from "@/components/tasks";
import {
  Avatar,
  Badge,
  Button,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Select,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { PROJECT_STATUS_META, ROLE_LABELS } from "@/constants";
import {
  useDebounce,
  useTeamMemberProjects,
  useTeamMembers,
  useTeamMemberTasks,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { TeamMember } from "@/types";

function MemberProfileModal({
  member,
  onClose,
}: {
  member: TeamMember | null;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"tasks" | "projects">("tasks");
  const memberId = member?.id ?? "";
  const tasksQuery = useTeamMemberTasks(memberId);
  const projectsQuery = useTeamMemberProjects(memberId);

  return (
    <Modal
      open={Boolean(member)}
      onClose={onClose}
      size="lg"
      title="Team Member Profile"
      description="Inspect assigned tasks and project involvement."
    >
      {member && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border bg-surface-subtle/40 p-4">
            <div className="flex items-center gap-3.5">
              <Avatar
                name={member.fullName}
                src={member.avatarUrl}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-main-text">
                    {member.fullName}
                  </h3>
                  <Badge variant="primary">{ROLE_LABELS[member.role]}</Badge>
                </div>
                <p className="text-xs text-secondary-text mt-0.5">
                  {member.email}
                </p>
                {member.jobTitle && (
                  <p className="text-xs font-medium text-main-text mt-1">
                    {member.jobTitle}
                    {member.department ? ` • ${member.department}` : ""}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-surface px-3 py-2 border border-border">
                <p className="text-sm font-bold text-main-text">
                  {member.assignedProjectsCount}
                </p>
                <p className="text-[10px] text-secondary-text">Projects</p>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2 border border-border">
                <p className="text-sm font-bold text-info">
                  {member.activeTasksCount}
                </p>
                <p className="text-[10px] text-secondary-text">Active</p>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2 border border-border">
                <p className="text-sm font-bold text-success">
                  {member.completedTasksCount}
                </p>
                <p className="text-[10px] text-secondary-text">Done</p>
              </div>
            </div>
          </div>

          <Tabs<"tasks" | "projects">
            activeTab={tab}
            onChange={setTab}
            items={[
              {
                id: "tasks",
                label: "Assigned Tasks",
                count: tasksQuery.data?.length ?? member.activeTasksCount,
              },
              {
                id: "projects",
                label: "Projects",
                count:
                  projectsQuery.data?.length ?? member.assignedProjectsCount,
              },
            ]}
          />

          {tab === "tasks" && (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {tasksQuery.isLoading ? (
                <Skeleton className="h-32 rounded-xl" />
              ) : tasksQuery.isError ? (
                <ErrorState
                  title="Could not load tasks"
                  message={getApiErrorMessage(tasksQuery.error)}
                  onRetry={tasksQuery.refetch}
                />
              ) : (tasksQuery.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<ListTodo className="h-5 w-5" />}
                  title="No tasks assigned"
                  description="This team member does not have any tasks assigned yet."
                />
              ) : (
                (tasksQuery.data ?? []).map((task) => (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 hover:bg-surface-subtle/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-main-text truncate">
                        {task.title}
                      </p>
                      <p className="text-[11px] text-secondary-text">
                        {task.project.name} &bull; Due{" "}
                        {formatDate(task.dueDate, {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <TaskPriorityBadge priority={task.priority} />
                      <TaskStatusBadge status={task.status} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          {tab === "projects" && (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {projectsQuery.isLoading ? (
                <Skeleton className="h-32 rounded-xl" />
              ) : projectsQuery.isError ? (
                <ErrorState
                  title="Could not load projects"
                  message={getApiErrorMessage(projectsQuery.error)}
                  onRetry={projectsQuery.refetch}
                />
              ) : (projectsQuery.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<FolderKanban className="h-5 w-5" />}
                  title="No project involvement"
                  description="This team member is not currently assigned to any projects."
                />
              ) : (
                (projectsQuery.data ?? []).map((proj) => {
                  const pMeta = PROJECT_STATUS_META[proj.status];
                  return (
                    <Link
                      key={proj.id}
                      href={`/projects/${proj.id}`}
                      onClick={onClose}
                      className="block rounded-xl border border-border p-3.5 hover:bg-surface-subtle/60 transition-colors space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-main-text truncate">
                          {proj.name}
                        </span>
                        <Badge variant={pMeta.variant}>{pMeta.label}</Badge>
                      </div>
                      <ProjectProgress
                        completedTasks={proj.completedTasks}
                        totalTasks={proj.totalTasks}
                        progress={proj.progress}
                      />
                    </Link>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default function TeamPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data: members = [], isLoading, isError, error, refetch } =
    useTeamMembers({
      search: debouncedSearch || undefined,
      role: roleFilter !== "all" ? roleFilter : undefined,
    });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-main-text">
            Team Members
          </h1>
          <p className="mt-1 text-sm text-secondary-text">
            Inspect team roles, project participation, and workload balance
            across your workspace.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <Input
          placeholder="Search team members by name or email..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          containerClassName="flex-1 max-w-md"
        />

        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: "all", label: "All Roles" },
            { value: "admin", label: "Admin" },
            { value: "project_manager", label: "Project Manager" },
            { value: "team_member", label: "Team Member" },
          ]}
          containerClassName="sm:w-52"
        />
      </div>

      {/* Team Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load team members"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : members.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No team members found"
          description={
            debouncedSearch || roleFilter !== "all"
              ? "No members matched your search or role filter."
              : "Team members will appear here once provisioned by the backend."
          }
          action={
            debouncedSearch || roleFilter !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {members.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all hover:shadow-md hover:border-primary/30 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    name={member.fullName}
                    src={member.avatarUrl}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-main-text truncate">
                      {member.fullName}
                    </h2>
                    <p className="inline-flex items-center gap-1 text-xs text-secondary-text truncate max-w-full">
                      <Mail className="h-3 w-3 shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </p>
                  </div>
                </div>
                <Badge variant="primary">{ROLE_LABELS[member.role]}</Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-subtle/60 p-3 text-center">
                <div>
                  <p className="text-sm font-bold text-main-text">
                    {member.assignedProjectsCount}
                  </p>
                  <p className="text-[11px] text-secondary-text">Projects</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-info">
                    {member.activeTasksCount}
                  </p>
                  <p className="text-[11px] text-secondary-text">Active Tasks</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-success inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {member.completedTasksCount}
                  </p>
                  <p className="text-[11px] text-secondary-text">Completed</p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setSelectedMember(member)}
              >
                View Profile &amp; Workload
              </Button>
            </div>
          ))}
        </div>
      )}

      <MemberProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
}
