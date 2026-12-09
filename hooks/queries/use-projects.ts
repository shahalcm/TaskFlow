import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { projectService } from "@/services/project.service";
import type {
  CreateProjectPayload,
  ProjectFilters,
  UpdateProjectPayload,
} from "@/types";

export function useProjects(filters?: ProjectFilters, enabled = true) {
  return useQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: () => projectService.getProjects(filters),
    enabled,
  });
}

export function useProjectDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => projectService.getProjectById(id),
    enabled: Boolean(id),
  });
}

export function useProjectTasks(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.tasks(id),
    queryFn: () => projectService.getProjectTasks(id),
    enabled: Boolean(id),
  });
}

export function useProjectActivities(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.activities(id),
    queryFn: () => projectService.getProjectActivities(id),
    enabled: Boolean(id),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProjectPayload) =>
      projectService.createProject(payload),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.activities(),
      });
      toast.success(`Project "${project.name}" created`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create project."));
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProjectPayload;
    }) => projectService.updateProject(id, payload),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(project.id),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success(`Project "${project.name}" updated`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update project."));
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => projectService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      toast.success("Project deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to delete project."));
    },
  });
}

export function useAddProjectMembers(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberIds: string[]) =>
      projectService.addProjectMembers(projectId, memberIds),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(project.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.activities(project.id),
      });
      toast.success("Team member added to project");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to add project member."));
    },
  });
}

export function useRemoveProjectMember(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      projectService.removeProjectMember(projectId, userId),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(project.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.activities(project.id),
      });
      toast.success("Member removed from project");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove project member."));
    },
  });
}
