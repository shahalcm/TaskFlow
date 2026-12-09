import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type {
  ApiResponse,
  Project,
  Task,
  TeamMember,
  User,
  UserPreferences,
} from "@/types";

export const userService = {
  async getTeamMembers(filters?: {
    search?: string;
    role?: string;
  }): Promise<TeamMember[]> {
    const { data } = await apiClient.get<ApiResponse<TeamMember[]>>(
      API_ENDPOINTS.USERS.BASE,
      {
        params: {
          search: filters?.search || undefined,
          role:
            filters?.role && filters.role !== "all" ? filters.role : undefined,
        },
      }
    );
    return data.data;
  },

  async getTeamMemberById(id: string): Promise<TeamMember> {
    const { data } = await apiClient.get<ApiResponse<TeamMember>>(
      API_ENDPOINTS.USERS.BY_ID(id)
    );
    return data.data;
  },

  async getMemberTasks(id: string): Promise<Task[]> {
    const { data } = await apiClient.get<ApiResponse<Task[]>>(
      API_ENDPOINTS.USERS.TASKS(id)
    );
    return data.data;
  },

  async getMemberProjects(id: string): Promise<Project[]> {
    const { data } = await apiClient.get<ApiResponse<Project[]>>(
      API_ENDPOINTS.USERS.PROJECTS(id)
    );
    return data.data;
  },

  async updateProfile(payload: {
    fullName: string;
    jobTitle?: string;
    department?: string;
    phone?: string;
    bio?: string;
    timezone?: string;
    avatarUrl?: string;
  }): Promise<User> {
    const { data } = await apiClient.patch<ApiResponse<User>>(
      API_ENDPOINTS.USERS.PROFILE,
      payload
    );
    return data.data;
  },

  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append("avatar", file);
    const { data } = await apiClient.post<ApiResponse<{ avatarUrl: string }>>(
      API_ENDPOINTS.USERS.AVATAR,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return data.data;
  },

  async getPreferences(): Promise<UserPreferences> {
    const { data } = await apiClient.get<ApiResponse<UserPreferences>>(
      API_ENDPOINTS.USERS.PREFERENCES
    );
    return data.data;
  },

  async updatePreferences(
    payload: Partial<UserPreferences>
  ): Promise<UserPreferences> {
    const { data } = await apiClient.patch<ApiResponse<UserPreferences>>(
      API_ENDPOINTS.USERS.PREFERENCES,
      payload
    );
    return data.data;
  },
};
