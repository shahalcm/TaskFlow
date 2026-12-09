export type UserRole = "admin" | "project_manager" | "team_member";

export type ProjectStatus =
  | "planning"
  | "active"
  | "on_hold"
  | "completed"
  | "archived";

export type TaskStatus = "todo" | "pending" | "in_progress" | "completed";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type ActivityType =
  | "project_created"
  | "project_updated"
  | "task_created"
  | "task_assigned"
  | "task_completed"
  | "status_updated"
  | "priority_changed"
  | "deadline_modified"
  | "comment_added"
  | "member_added";

export type NotificationType =
  | "task_assigned"
  | "deadline_approaching"
  | "task_completed"
  | "task_comment"
  | "project_member_added";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  jobTitle?: string;
  department?: string;
  bio?: string;
  phone?: string;
  timezone?: string;
  joinedAt: string;
  isActive?: boolean;
}

export interface TeamMember extends User {
  assignedProjectsCount: number;
  activeTasksCount: number;
  completedTasksCount: number;
  assignedProjects?: Array<{
    id: string;
    name: string;
    status: ProjectStatus;
  }>;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  taskAssigned: boolean;
  taskDeadlineReminder: boolean;
  taskCommentMention: boolean;
  projectUpdates: boolean;
  weeklyDigest: boolean;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  compactMode: boolean;
  language: string;
  timezone: string;
  notifications: NotificationPreferences;
}

export interface ProjectSummary {
  id: string;
  name: string;
  status?: ProjectStatus;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  manager: User;
  members: User[];
  totalTasks: number;
  completedTasks: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedBy: User | null;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate?: string | null;
  dueDate: string;
  project: ProjectSummary;
  assignee?: User | null;
  reporter?: User | null;
  commentsCount: number;
  attachments?: TaskAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt?: string;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  actor: User;
  project?: ProjectSummary;
  task?: {
    id: string;
    title: string;
  };
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string;
  actor?: User;
  createdAt: string;
}

export interface DashboardStatMetric {
  value: number;
  changePercent?: number | null;
}

export interface DashboardStats {
  totalProjects: DashboardStatMetric;
  totalTasks: DashboardStatMetric;
  pendingTasks: DashboardStatMetric;
  inProgressTasks: DashboardStatMetric;
  completedTasks: DashboardStatMetric;
  overdueTasks: DashboardStatMetric;
}

export interface CompletionSeriesPoint {
  date: string;
  label: string;
  completed: number;
  pending: number;
}

export interface TaskDistributionPoint {
  name: string;
  status: TaskStatus;
  value: number;
  color: string;
}

export interface WeeklyProductivityPoint {
  day: string;
  completed: number;
}

export interface DashboardAnalytics {
  completionOverview: CompletionSeriesPoint[];
  taskDistribution: TaskDistributionPoint[];
  weeklyProductivity: WeeklyProductivityPoint[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiError {
  message: string;
  statusCode: number;
  code?: string;
  fieldErrors?: Record<string, string[]>;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
}

export interface ProjectFilters {
  search?: string;
  status?: ProjectStatus | "all";
  sortBy?: "newest" | "deadline" | "progress" | "name";
  page?: number;
  limit?: number;
}

export interface CreateProjectPayload {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  managerId: string;
  memberIds: string[];
}

export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export interface TaskFilters {
  search?: string;
  projectId?: string;
  status?: TaskStatus | "all";
  priority?: TaskPriority | "all";
  assigneeId?: string;
  deadline?: "all" | "overdue" | "today" | "this_week" | "upcoming";
  startDate?: string;
  endDate?: string;
  sortBy?: "dueDate" | "priority" | "newest" | "title";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  projectId: string;
  assigneeId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  startDate?: string;
  dueDate: string;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;
