import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { authService } from "@/services/auth.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearAuth,
  setAuthInitialized,
  setCredentials,
  setUser,
} from "@/store/slices/auth.slice";
import type { LoginPayload, RegisterPayload } from "@/types";

export function useCurrentUser() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        const user = await authService.getCurrentUser();
        dispatch(setUser(user));
        return user;
      } catch (error) {
        dispatch(setAuthInitialized(true));
        throw error;
      }
    },
    enabled: !isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin(redirectPath?: string | null) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();

  const safeRedirect =
    redirectPath &&
    redirectPath.startsWith("/") &&
    !redirectPath.startsWith("//")
      ? redirectPath
      : "/dashboard";

  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (result) => {
      dispatch(
        setCredentials({
          user: result.user,
          accessToken: result.accessToken,
        })
      );
      queryClient.setQueryData(queryKeys.auth.me, result.user);
      toast.success(`Welcome back, ${result.user.fullName}`);
      router.push(safeRedirect);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Invalid email or password."));
    },
  });
}

export function useRegister() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (result) => {
      dispatch(
        setCredentials({
          user: result.user,
          accessToken: result.accessToken,
        })
      );
      queryClient.setQueryData(queryKeys.auth.me, result.user);
      toast.success("Account created successfully. Welcome to TaskFlow!");
      router.push("/dashboard");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Unable to create account. Please try again.")
      );
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onSuccess: (res) => {
      toast.success(res.message || "Password reset instructions sent.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Failed to send password reset link.")
      );
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      authService.changePassword(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Password updated successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update password."));
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      dispatch(clearAuth());
      queryClient.clear();
      toast.success("Signed out of TaskFlow");
      router.push("/login");
    },
  });
}
