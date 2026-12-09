import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL } from "@/constants";
import type { ApiError } from "@/types";

interface AxiosAuthHandlers {
  getAccessToken: () => string | null;
  tryRefreshToken: () => Promise<string | null>;
  onSessionExpired: () => void;
  onForbidden: () => void;
}

let authHandlers: AxiosAuthHandlers = {
  getAccessToken: () => null,
  tryRefreshToken: async () => null,
  onSessionExpired: () => {},
  onForbidden: () => {},
};

let inflightRefreshPromise: Promise<string | null> | null = null;

export function registerAxiosAuthHandlers(handlers: AxiosAuthHandlers): void {
  authHandlers = handlers;
}

interface BackendErrorPayload {
  message?: string;
  error?: string;
  code?: string;
  errors?: Record<string, string[]>;
  fieldErrors?: Record<string, string[]>;
}

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<BackendErrorPayload>;
    const statusCode = axiosError.response?.status ?? 0;
    const payload = axiosError.response?.data;

    if (!axiosError.response) {
      return {
        message:
          "Unable to connect to the TaskFlow server. Please verify the API server is running.",
        statusCode: 0,
        code: axiosError.code ?? "NETWORK_ERROR",
      };
    }

    return {
      message:
        payload?.message ||
        payload?.error ||
        axiosError.message ||
        "An unexpected API error occurred.",
      statusCode,
      code: payload?.code,
      fieldErrors: payload?.fieldErrors ?? payload?.errors,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      statusCode: 500,
    };
  }

  return {
    message: "An unexpected error occurred.",
    statusCode: 500,
  };
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

const PUBLIC_AUTH_ROUTES = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/refresh",
  "/auth/logout",
  "/auth/me",
];

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authHandlers.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<BackendErrorPayload>) => {
    const status = error.response?.status;
    const originalConfig = error.config as RetriableRequestConfig | undefined;
    const requestUrl = originalConfig?.url ?? "";
    const isPublicAuthRequest = PUBLIC_AUTH_ROUTES.some((route) =>
      requestUrl.includes(route)
    );

    if (
      status === 401 &&
      !isPublicAuthRequest &&
      originalConfig &&
      !originalConfig._retry
    ) {
      originalConfig._retry = true;
      try {
        if (!inflightRefreshPromise) {
          inflightRefreshPromise = authHandlers
            .tryRefreshToken()
            .finally(() => {
              inflightRefreshPromise = null;
            });
        }
        const refreshedToken = await inflightRefreshPromise;
        if (refreshedToken) {
          if (originalConfig.headers) {
            originalConfig.headers.Authorization = `Bearer ${refreshedToken}`;
          }
          return apiClient.request(originalConfig);
        }
      } catch {
        // Fall through to session expiration handler
      }
      authHandlers.onSessionExpired();
    } else if (status === 401 && !isPublicAuthRequest) {
      authHandlers.onSessionExpired();
    } else if (
      status === 403 &&
      !isPublicAuthRequest &&
      originalConfig?.method?.toUpperCase() === "GET"
    ) {
      authHandlers.onForbidden();
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

export default apiClient;
