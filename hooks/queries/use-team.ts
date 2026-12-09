import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { userService } from "@/services/user.service";
import { useAppDispatch } from "@/store/hooks";
import { updateUserProfile } from "@/store/slices/auth.slice";
import type { UserPreferences } from "@/types";

export function useTeamMembers(
  filters?: { search?: string; role?: string },
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.users.team(filters),
    queryFn: () => userService.getTeamMembers(filters),
    enabled,
  });
}

export function useTeamMemberDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => userService.getTeamMemberById(id),
    enabled: Boolean(id),
  });
}

export function useTeamMemberTasks(id: string) {
  return useQuery({
    queryKey: queryKeys.users.tasks(id),
    queryFn: () => userService.getMemberTasks(id),
    enabled: Boolean(id),
  });
}

export function useTeamMemberProjects(id: string) {
  return useQuery({
    queryKey: queryKeys.users.projects(id),
    queryFn: () => userService.getMemberProjects(id),
    enabled: Boolean(id),
  });
}

export function useUpdateProfile() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      fullName: string;
      jobTitle?: string;
      department?: string;
      phone?: string;
      bio?: string;
      timezone?: string;
      avatarUrl?: string;
    }) => userService.updateProfile(payload),
    onSuccess: (updatedUser) => {
      dispatch(updateUserProfile(updatedUser));
      queryClient.setQueryData(queryKeys.auth.me, updatedUser);
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update profile."));
    },
  });
}

export function useUploadAvatar() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => userService.uploadAvatar(file),
    onSuccess: ({ avatarUrl }) => {
      dispatch(updateUserProfile({ avatarUrl }));
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      toast.success("Profile photo updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to upload avatar."));
    },
  });
}

export function useUserPreferences(enabled = true) {
  return useQuery({
    queryKey: queryKeys.users.preferences,
    queryFn: () => userService.getPreferences(),
    enabled,
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<UserPreferences>) =>
      userService.updatePreferences(payload),
    onSuccess: (prefs) => {
      queryClient.setQueryData(queryKeys.users.preferences, prefs);
      toast.success("Settings saved");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to save settings."));
    },
  });
}
