import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type { ApiResponse, NotificationItem } from "@/types";

export const notificationService = {
  async getNotifications(unreadOnly = false): Promise<NotificationItem[]> {
    const { data } = await apiClient.get<ApiResponse<NotificationItem[]>>(
      API_ENDPOINTS.NOTIFICATIONS.BASE,
      { params: unreadOnly ? { unreadOnly: true } : undefined }
    );
    return data.data;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const { data } = await apiClient.patch<ApiResponse<NotificationItem>>(
      API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id)
    );
    return data.data;
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
  },
};
