import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type {
  ActivityItem,
  ApiResponse,
  DashboardAnalytics,
  DashboardStats,
  Task,
} from "@/types";

export const dashboardService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await apiClient.get<ApiResponse<DashboardStats>>(
      API_ENDPOINTS.DASHBOARD.STATS
    );
    return data.data;
  },

  async getDashboardAnalytics(): Promise<DashboardAnalytics> {
    const { data } = await apiClient.get<ApiResponse<DashboardAnalytics>>(
      API_ENDPOINTS.DASHBOARD.ANALYTICS
    );
    return data.data;
  },

  async getRecentActivities(limit = 15): Promise<ActivityItem[]> {
    const { data } = await apiClient.get<ApiResponse<ActivityItem[]>>(
      API_ENDPOINTS.DASHBOARD.ACTIVITIES,
      { params: { limit } }
    );
    return data.data;
  },

  async getMyAssignedTasks(): Promise<Task[]> {
    const { data } = await apiClient.get<ApiResponse<Task[]>>(
      API_ENDPOINTS.DASHBOARD.MY_ASSIGNED
    );
    return data.data;
  },
};
