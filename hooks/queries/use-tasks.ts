import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { taskService } from "@/services/task.service";
import type {
  CreateTaskPayload,
  PaginatedResponse,
  Task,
  TaskFilters,
  TaskStatus,
  UpdateTaskPayload,
} from "@/types";

export function useTasks(filters?: TaskFilters, enabled = true) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters),
    queryFn: () => taskService.getTasks(filters),
    enabled,
  });
}

export function useMyTasks(filters?: TaskFilters, enabled = true) {
  return useQuery({
    queryKey: queryKeys.tasks.myTasks(filters),
    queryFn: () => taskService.getMyTasks(filters),
    enabled,
  });
}

export function useTaskDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id),
    queryFn: () => taskService.getTaskById(id),
    enabled: Boolean(id),
  });
}

export function useTaskActivities(id: string) {
  return useQuery({
    queryKey: queryKeys.tasks.activities(id),
    queryFn: () => taskService.getTaskActivities(id),
    enabled: Boolean(id),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskService.createTask(payload),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.tasks(task.project.id),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.analytics,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.activities(),
      });
      toast.success(`Task "${task.title}" created`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create task."));
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      taskService.updateTask(id, payload),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(task.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.activities(task.id),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.analytics,
      });
      toast.success(`Task "${task.title}" updated`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update task."));
    },
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      taskService.updateTaskStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all });

      const previousLists = queryClient.getQueriesData<
        PaginatedResponse<Task>
      >({
        queryKey: queryKeys.tasks.all,
      });

      queryClient.setQueriesData<PaginatedResponse<Task>>(
        { queryKey: queryKeys.tasks.all },
        (old) => {
          if (!old || !Array.isArray(old.data)) return old;
          return {
            ...old,
            data: old.data.map((task) =>
              task.id === id ? { ...task, status } : task
            ),
          };
        }
      );

      const previousDetail = queryClient.getQueryData<Task>(
        queryKeys.tasks.detail(id)
      );
      if (previousDetail) {
        queryClient.setQueryData<Task>(queryKeys.tasks.detail(id), {
          ...previousDetail,
          status,
        });
      }

      return { previousLists, previousDetail };
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        for (const [key, data] of context.previousLists) {
          queryClient.setQueryData(key, data);
        }
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(
          queryKeys.tasks.detail(variables.id),
          context.previousDetail
        );
      }
      toast.error(
        getApiErrorMessage(error, "Could not update task status. Reverted.")
      );
    },
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(task.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.activities(task.id),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.analytics,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      toast.success("Task status updated");
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.analytics,
      });
      toast.success("Task deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to delete task."));
    },
  });
}

export function useTaskAttachments(taskId: string) {
  return useQuery({
    queryKey: queryKeys.tasks.attachments(taskId),
    queryFn: () => taskService.getTaskAttachments(taskId),
    enabled: Boolean(taskId),
  });
}

export function useUploadTaskAttachment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => taskService.uploadTaskAttachment(taskId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.attachments(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.activities(taskId),
      });
      toast.success("Attachment uploaded");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to upload attachment."));
    },
  });
}

export function useDeleteTaskAttachment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attachmentId: string) =>
      taskService.deleteTaskAttachment(taskId, attachmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.attachments(taskId),
      });
      toast.success("Attachment removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove attachment."));
    },
  });
}
