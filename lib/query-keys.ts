import type { ProjectFilters, TaskFilters } from "@/types";

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  dashboard: {
    stats: ["dashboard", "stats"] as const,
    analytics: ["dashboard", "analytics"] as const,
    activities: (limit?: number) =>
      ["dashboard", "activities", limit ?? "default"] as const,
    myAssigned: ["dashboard", "my-assigned"] as const,
  },
  projects: {
    all: ["projects"] as const,
    list: (filters?: ProjectFilters) => ["projects", "list", filters ?? {}] as const,
    detail: (id: string) => ["projects", "detail", id] as const,
    tasks: (id: string) => ["projects", "detail", id, "tasks"] as const,
    activities: (id: string) =>
      ["projects", "detail", id, "activities"] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (filters?: TaskFilters) => ["tasks", "list", filters ?? {}] as const,
    myTasks: (filters?: TaskFilters) =>
      ["tasks", "my-tasks", filters ?? {}] as const,
    detail: (id: string) => ["tasks", "detail", id] as const,
    comments: (id: string) => ["tasks", "detail", id, "comments"] as const,
    attachments: (id: string) => ["tasks", "detail", id, "attachments"] as const,
    activities: (id: string) => ["tasks", "detail", id, "activities"] as const,
  },
  users: {
    all: ["users"] as const,
    team: (filters?: { search?: string; role?: string }) =>
      ["users", "team", filters ?? {}] as const,
    detail: (id: string) => ["users", "detail", id] as const,
    tasks: (id: string) => ["users", "detail", id, "tasks"] as const,
    projects: (id: string) => ["users", "detail", id, "projects"] as const,
    preferences: ["users", "preferences"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (unreadOnly?: boolean) =>
      ["notifications", "list", unreadOnly ?? false] as const,
  },
};
