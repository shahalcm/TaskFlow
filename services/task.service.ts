import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type {
  ActivityItem,
  ApiResponse,
  CreateTaskPayload,
  PaginatedResponse,
  Task,
  TaskAttachment,
  TaskFilters,
  TaskStatus,
  UpdateTaskPayload,
} from "@/types";

function buildTaskParams(filters?: TaskFilters) {
  return {
    search: filters?.search || undefined,
    projectId:
      filters?.projectId && filters.projectId !== "all"
        ? filters.projectId
        : undefined,
    status:
      filters?.status && filters.status !== "all" ? filters.status : undefined,
    priority:
      filters?.priority && filters.priority !== "all"
        ? filters.priority
        : undefined,
    assigneeId:
      filters?.assigneeId && filters.assigneeId !== "all"
        ? filters.assigneeId
        : undefined,
    deadline:
      filters?.deadline && filters.deadline !== "all"
        ? filters.deadline
        : undefined,
    startDate: filters?.startDate || undefined,
    endDate: filters?.endDate || undefined,
    sortBy: filters?.sortBy || undefined,
    sortOrder: filters?.sortOrder || undefined,
    page: filters?.page ?? 1,
    limit: filters?.limit ?? 20,
  };
}

export const taskService = {
  async getTasks(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const { data } = await apiClient.get<PaginatedResponse<Task>>(
      API_ENDPOINTS.TASKS.BASE,
      { params: buildTaskParams(filters) }
    );
    return data;
  },

  async getMyTasks(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const { data } = await apiClient.get<PaginatedResponse<Task>>(
      API_ENDPOINTS.TASKS.MY_TASKS,
      { params: buildTaskParams(filters) }
    );
    return data;
  },

  async getTaskById(id: string): Promise<Task> {
    const { data } = await apiClient.get<ApiResponse<Task>>(
      API_ENDPOINTS.TASKS.BY_ID(id)
    );
    return data.data;
  },

  async createTask(payload: CreateTaskPayload): Promise<Task> {
    const { data } = await apiClient.post<ApiResponse<Task>>(
      API_ENDPOINTS.TASKS.BASE,
      payload
    );
    return data.data;
  },

  async updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
    const { data } = await apiClient.patch<ApiResponse<Task>>(
      API_ENDPOINTS.TASKS.BY_ID(id),
      payload
    );
    return data.data;
  },

  async updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    const { data } = await apiClient.patch<ApiResponse<Task>>(
      API_ENDPOINTS.TASKS.STATUS(id),
      { status }
    );
    return data.data;
  },

  async deleteTask(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.TASKS.BY_ID(id));
  },

  async getTaskActivities(id: string): Promise<ActivityItem[]> {
    const { data } = await apiClient.get<ApiResponse<ActivityItem[]>>(
      API_ENDPOINTS.TASKS.ACTIVITIES(id)
    );
    return data.data;
  },

  async getTaskAttachments(id: string): Promise<TaskAttachment[]> {
    const { data } = await apiClient.get<ApiResponse<TaskAttachment[]>>(
      API_ENDPOINTS.TASKS.ATTACHMENTS(id)
    );
    return data.data;
  },

  async uploadTaskAttachment(id: string, file: File): Promise<TaskAttachment> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post<ApiResponse<TaskAttachment>>(
      API_ENDPOINTS.TASKS.ATTACHMENTS(id),
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return data.data;
  },

  async downloadTaskAttachment(
    taskId: string,
    attachmentId: string
  ): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(
      API_ENDPOINTS.TASKS.ATTACHMENT_DOWNLOAD(taskId, attachmentId),
      { responseType: "blob" }
    );
    return data;
  },

  async deleteTaskAttachment(
    taskId: string,
    attachmentId: string
  ): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.TASKS.DELETE_ATTACHMENT(taskId, attachmentId)
    );
  },
};
