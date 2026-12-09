import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type {
  ActivityItem,
  ApiResponse,
  CreateProjectPayload,
  PaginatedResponse,
  Project,
  ProjectFilters,
  Task,
  UpdateProjectPayload,
} from "@/types";

export const projectService = {
  async getProjects(
    filters?: ProjectFilters
  ): Promise<PaginatedResponse<Project>> {
    const { data } = await apiClient.get<PaginatedResponse<Project>>(
      API_ENDPOINTS.PROJECTS.BASE,
      {
        params: {
          search: filters?.search || undefined,
          status:
            filters?.status && filters.status !== "all"
              ? filters.status
              : undefined,
          sortBy: filters?.sortBy || undefined,
          page: filters?.page ?? 1,
          limit: filters?.limit ?? 12,
        },
      }
    );
    return data;
  },

  async getProjectById(id: string): Promise<Project> {
    const { data } = await apiClient.get<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.BY_ID(id)
    );
    return data.data;
  },

  async createProject(payload: CreateProjectPayload): Promise<Project> {
    const { data } = await apiClient.post<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.BASE,
      payload
    );
    return data.data;
  },

  async updateProject(
    id: string,
    payload: UpdateProjectPayload
  ): Promise<Project> {
    const { data } = await apiClient.patch<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.BY_ID(id),
      payload
    );
    return data.data;
  },

  async deleteProject(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PROJECTS.BY_ID(id));
  },

  async getProjectTasks(id: string): Promise<Task[]> {
    const { data } = await apiClient.get<ApiResponse<Task[]>>(
      API_ENDPOINTS.PROJECTS.TASKS(id)
    );
    return data.data;
  },

  async getProjectActivities(id: string): Promise<ActivityItem[]> {
    const { data } = await apiClient.get<ApiResponse<ActivityItem[]>>(
      API_ENDPOINTS.PROJECTS.ACTIVITIES(id)
    );
    return data.data;
  },

  async addProjectMembers(id: string, memberIds: string[]): Promise<Project> {
    const { data } = await apiClient.post<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.MEMBERS(id),
      { memberIds }
    );
    return data.data;
  },

  async removeProjectMember(id: string, userId: string): Promise<Project> {
    const { data } = await apiClient.delete<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.REMOVE_MEMBER(id, userId)
    );
    return data.data;
  },
};
