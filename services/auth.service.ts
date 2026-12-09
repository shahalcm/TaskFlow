import apiClient from "@/lib/axios";
import { API_ENDPOINTS } from "@/constants";
import type {
  ApiResponse,
  AuthResult,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResult> {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );
    return data.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResult> {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>(
      API_ENDPOINTS.AUTH.REGISTER,
      payload
    );
    return data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      { email }
    );
    return { message: data.message ?? data.data?.message ?? "Reset link sent." };
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>(
      API_ENDPOINTS.AUTH.ME
    );
    return data.data;
  },

  async refreshToken(): Promise<{ accessToken: string; user?: User }> {
    const { data } = await apiClient.post<
      ApiResponse<{ accessToken: string; user?: User }>
    >(API_ENDPOINTS.AUTH.REFRESH);
    return data.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const { data } = await apiClient.post<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      payload
    );
    return {
      message: data.message ?? "Password updated successfully.",
    };
  },
};
