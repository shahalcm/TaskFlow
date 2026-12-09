import type {
  ProjectStatus,
  TaskPriority,
  TaskStatus,
  UserRole,
} from "@/types";

export const APP_NAME = "TaskFlow";
export const APP_DESCRIPTION =
  "Modern SaaS project and task management platform for high-velocity teams.";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
    ME: "/auth/me",
    REFRESH: "/auth/refresh",
    CHANGE_PASSWORD: "/auth/change-password",
  },
  PROJECTS: {
    BASE: "/projects",
    BY_ID: (id: string) => `/projects/${id}`,
    MEMBERS: (id: string) => `/projects/${id}/members`,
    REMOVE_MEMBER: (id: string, userId: string) =>
      `/projects/${id}/members/${userId}`,
    TASKS: (id: string) => `/projects/${id}/tasks`,
    ACTIVITIES: (id: string) => `/projects/${id}/activities`,
  },
  TASKS: {
    BASE: "/tasks",
    MY_TASKS: "/tasks/my-tasks",
    BY_ID: (id: string) => `/tasks/${id}`,
    STATUS: (id: string) => `/tasks/${id}/status`,
    ACTIVITIES: (id: string) => `/tasks/${id}/activities`,
    COMMENTS: (id: string) => `/tasks/${id}/comments`,
    DELETE_COMMENT: (taskId: string, commentId: string) =>
      `/tasks/${taskId}/comments/${commentId}`,
    ATTACHMENTS: (id: string) => `/tasks/${id}/attachments`,
    ATTACHMENT_DOWNLOAD: (taskId: string, attachmentId: string) =>
      `/tasks/${taskId}/attachments/${attachmentId}/download`,
    DELETE_ATTACHMENT: (taskId: string, attachmentId: string) =>
      `/tasks/${taskId}/attachments/${attachmentId}`,
  },
  USERS: {
    BASE: "/users",
    BY_ID: (id: string) => `/users/${id}`,
    TASKS: (id: string) => `/users/${id}/tasks`,
    PROJECTS: (id: string) => `/users/${id}/projects`,
    PROFILE: "/users/profile",
    PREFERENCES: "/users/preferences",
    AVATAR: "/users/profile/avatar",
  },
  DASHBOARD: {
    STATS: "/dashboard/stats",
    ANALYTICS: "/dashboard/analytics",
    ACTIVITIES: "/dashboard/activities",
    MY_ASSIGNED: "/dashboard/my-tasks",
  },
  NOTIFICATIONS: {
    BASE: "/notifications",
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: "/notifications/read-all",
  },
} as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  project_manager: "Project Manager",
  team_member: "Team Member",
};

export type Permission =
  | "project:create"
  | "project:edit"
  | "project:delete"
  | "task:create"
  | "task:edit"
  | "task:delete"
  | "task:assign"
  | "team:manage";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    "project:create",
    "project:edit",
    "project:delete",
    "task:create",
    "task:edit",
    "task:delete",
    "task:assign",
    "team:manage",
  ],
  project_manager: [
    "project:create",
    "project:edit",
    "task:create",
    "task:edit",
    "task:delete",
    "task:assign",
  ],
  team_member: ["task:create", "task:edit"],
};

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; variant: "info" | "success" | "warning" | "primary" | "neutral" }
> = {
  planning: { label: "Planning", variant: "info" },
  active: { label: "Active", variant: "primary" },
  on_hold: { label: "On Hold", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  archived: { label: "Archived", variant: "neutral" },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; variant: "neutral" | "warning" | "info" | "success"; dotColor: string }
> = {
  todo: { label: "To Do", variant: "neutral", dotColor: "#64748B" },
  pending: { label: "Pending", variant: "warning", dotColor: "#F59E0B" },
  in_progress: { label: "In Progress", variant: "info", dotColor: "#0EA5E9" },
  completed: { label: "Completed", variant: "success", dotColor: "#16A34A" },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; variant: "neutral" | "info" | "warning" | "danger"; calendarBg: string; calendarText: string }
> = {
  low: {
    label: "Low",
    variant: "neutral",
    calendarBg: "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
    calendarText: "text-slate-700 dark:text-slate-300",
  },
  medium: {
    label: "Medium",
    variant: "info",
    calendarBg: "bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
    calendarText: "text-sky-700 dark:text-sky-300",
  },
  high: {
    label: "High",
    variant: "warning",
    calendarBg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    calendarText: "text-amber-700 dark:text-amber-300",
  },
  urgent: {
    label: "Urgent",
    variant: "danger",
    calendarBg: "bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800",
    calendarText: "text-red-700 dark:text-red-300",
  },
};

export const KANBAN_COLUMNS: Array<{
  id: TaskStatus;
  title: string;
  description: string;
}> = [
  { id: "todo", title: "To Do", description: "Backlog ready to schedule" },
  { id: "pending", title: "Pending", description: "Queued or awaiting review" },
  { id: "in_progress", title: "In Progress", description: "Actively being worked on" },
  { id: "completed", title: "Completed", description: "Finished and verified" },
];

export const TASK_MODAL_STATUS_OPTIONS: TaskStatus[] = [
  "todo",
  "pending",
  "in_progress",
  "completed",
];

export const TASK_PRIORITY_OPTIONS: TaskPriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];
