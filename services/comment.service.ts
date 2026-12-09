import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type { ApiResponse, Comment } from "@/types";

export const commentService = {
  async getTaskComments(taskId: string): Promise<Comment[]> {
    const { data } = await apiClient.get<ApiResponse<Comment[]>>(
      API_ENDPOINTS.TASKS.COMMENTS(taskId)
    );
    return data.data;
  },

  async createTaskComment(taskId: string, content: string): Promise<Comment> {
    const { data } = await apiClient.post<ApiResponse<Comment>>(
      API_ENDPOINTS.TASKS.COMMENTS(taskId),
      { content }
    );
    return data.data;
  },

  async deleteTaskComment(taskId: string, commentId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.TASKS.DELETE_COMMENT(taskId, commentId)
    );
  },
};
