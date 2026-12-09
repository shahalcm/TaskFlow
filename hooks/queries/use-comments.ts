import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { commentService } from "@/services/comment.service";

export function useTaskComments(taskId: string) {
  return useQuery({
    queryKey: queryKeys.tasks.comments(taskId),
    queryFn: () => commentService.getTaskComments(taskId),
    enabled: Boolean(taskId),
  });
}

export function useCreateTaskComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) =>
      commentService.createTaskComment(taskId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.activities(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      toast.success("Comment posted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to post comment."));
    },
  });
}

export function useDeleteTaskComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) =>
      commentService.deleteTaskComment(taskId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      toast.success("Comment removed");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to remove comment."));
    },
  });
}
