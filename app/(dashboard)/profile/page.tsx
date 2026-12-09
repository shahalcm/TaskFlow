"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Briefcase,
  Calendar,
  Camera,
  FolderKanban,
  ListTodo,
  Mail,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { TaskPriorityBadge, TaskStatusBadge } from "@/components/tasks";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  Input,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { PROJECT_STATUS_META, ROLE_LABELS } from "@/constants";
import {
  useMyTasks,
  useTeamMemberProjects,
  useUpdateProfile,
  useUploadAvatar,
} from "@/hooks";
import { formatDate } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  jobTitle: z.string().trim().max(80).optional(),
  department: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  timezone: z.string().trim().max(60).optional(),
  bio: z.string().trim().max(500).optional(),
  avatarUrl: z.string().trim().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const user = useAppSelector((state) => state.auth.user);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const projectsQuery = useTeamMemberProjects(user?.id ?? "");
  const myTasksQuery = useMyTasks({ limit: 6 });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      jobTitle: "",
      department: "",
      phone: "",
      timezone: "",
      bio: "",
      avatarUrl: "",
    },
  });

  useEffect(() => {
    if (!user) return;
    reset({
      fullName: user.fullName ?? "",
      jobTitle: user.jobTitle ?? "",
      department: user.department ?? "",
      phone: user.phone ?? "",
      timezone: user.timezone ?? "",
      bio: user.bio ?? "",
      avatarUrl: user.avatarUrl ?? "",
    });
  }, [reset, user]);

  const handleAvatarFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    uploadAvatar.mutate(file);
  };

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile.mutate(values);
  };

  const assignedProjects = projectsQuery.data ?? [];
  const assignedTasks = myTasksQuery.data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-main-text">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-secondary-text">
          View your workspace identity, assigned work, and keep your personal
          details updated.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Profile Summary Card */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-5">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative">
              <Avatar
                name={user?.fullName}
                src={user?.avatarUrl}
                size="xl"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile photo"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-main-text shadow-sm hover:bg-primary hover:text-white transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarFile}
              />
            </div>

            <div>
              <h2 className="text-lg font-bold text-main-text">
                {user?.fullName ?? "Workspace Member"}
              </h2>
              <p className="text-xs text-secondary-text">{user?.email}</p>
            </div>

            <Badge variant="primary" size="md">
              {user?.role ? ROLE_LABELS[user.role] : "Team Member"}
            </Badge>
          </div>

          <div className="space-y-3 border-t border-border pt-4 text-xs">
            <div className="flex items-center justify-between text-secondary-text">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email
              </span>
              <span className="font-medium text-main-text truncate max-w-[180px]">
                {user?.email ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between text-secondary-text">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" /> Role
              </span>
              <span className="font-medium text-main-text">
                {user?.role ? ROLE_LABELS[user.role] : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between text-secondary-text">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Joined
              </span>
              <span className="font-medium text-main-text">
                {formatDate(user?.joinedAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Editable Profile Information */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-6 shadow-2xs">
          <h2 className="text-base font-semibold text-main-text mb-4">
            Personal Information
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
              <Input
                label="Email Address"
                value={user?.email ?? ""}
                disabled
                hint="Managed by workspace authentication"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Job Title"
                placeholder="e.g. Senior Product Engineer"
                error={errors.jobTitle?.message}
                {...register("jobTitle")}
              />
              <Input
                label="Department"
                placeholder="e.g. Product & Engineering"
                error={errors.department?.message}
                {...register("department")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                placeholder="+1 (555) 000-0000"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label="Timezone"
                placeholder="e.g. America/New_York"
                error={errors.timezone?.message}
                {...register("timezone")}
              />
            </div>

            <Input
              label="Profile Image URL"
              placeholder="https://..."
              error={errors.avatarUrl?.message}
              {...register("avatarUrl")}
            />

            <Textarea
              label="Bio"
              rows={3}
              placeholder="Share a brief summary about your role and focus areas..."
              error={errors.bio?.message}
              {...register("bio")}
            />

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                isLoading={updateProfile.isPending}
                disabled={!isDirty && !updateProfile.isPending}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Profile
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Assigned Projects & Assigned Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-main-text">
              Assigned Projects
            </h2>
            <Link
              href="/projects"
              className="text-xs font-semibold text-primary hover:underline"
            >
              All Projects
            </Link>
          </div>
          {projectsQuery.isLoading ? (
            <Skeleton className="h-36 rounded-xl" />
          ) : assignedProjects.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="h-5 w-5" />}
              title="No assigned projects"
              description="Projects you lead or participate in will appear here."
            />
          ) : (
            <div className="space-y-2.5">
              {assignedProjects.map((project) => {
                const statusMeta = PROJECT_STATUS_META[project.status];
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5 hover:bg-surface-subtle/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-main-text truncate">
                        {project.name}
                      </p>
                      <p className="text-xs text-secondary-text">
                        Due {formatDate(project.endDate)}
                      </p>
                    </div>
                    <Badge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-main-text">
              Assigned Tasks
            </h2>
            <Link
              href="/my-tasks"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View My Tasks
            </Link>
          </div>
          {myTasksQuery.isLoading ? (
            <Skeleton className="h-36 rounded-xl" />
          ) : assignedTasks.length === 0 ? (
            <EmptyState
              icon={<ListTodo className="h-5 w-5" />}
              title="No assigned tasks"
              description="Tasks assigned to you will appear here."
            />
          ) : (
            <div className="space-y-2.5">
              {assignedTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-main-text truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-secondary-text">
                      {task.project.name} &bull; Due {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <TaskPriorityBadge priority={task.priority} />
                    <TaskStatusBadge status={task.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
