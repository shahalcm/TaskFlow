"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  Avatar,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { commentSchema, type CommentFormValues } from "@/features/tasks/schemas";
import {
  useCreateTaskComment,
  useDeleteTaskComment,
  useTaskComments,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatRelativeTime } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

export function TaskComments({ taskId }: { taskId: string }) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const {
    data: comments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTaskComments(taskId);
  const createComment = useCreateTaskComment(taskId);
  const deleteComment = useDeleteTaskComment(taskId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: "" },
  });

  const onSubmit = (values: CommentFormValues) => {
    createComment.mutate(values.content, {
      onSuccess: () => reset(),
    });
  };

  return (
    <div className="space-y-5">
      {/* Comment Composer */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="flex items-start gap-3">
          <Avatar
            name={currentUser?.fullName}
            src={currentUser?.avatarUrl}
            size="sm"
            className="mt-1"
          />
          <div className="flex-1 space-y-2">
            <Textarea
              rows={3}
              placeholder="Write a comment or status update for your team..."
              error={errors.content?.message}
              {...register("content")}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                isLoading={createComment.isPending}
                rightIcon={<Send className="h-3.5 w-3.5" />}
              >
                Send Comment
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Comment List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load comments"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="No comments yet"
          description="Start the conversation by posting an update or question above."
        />
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const canDelete =
              currentUser?.id === comment.author?.id ||
              currentUser?.role === "admin";

            return (
              <div
                key={comment.id}
                className="rounded-xl border border-border bg-surface-subtle/35 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={comment.author?.fullName}
                      src={comment.author?.avatarUrl}
                      size="sm"
                    />
                    <div>
                      <p className="text-xs font-semibold text-main-text">
                        {comment.author?.fullName ?? "Team Member"}
                      </p>
                      <p className="text-[11px] text-secondary-text">
                        {formatRelativeTime(comment.createdAt)}
                      </p>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteComment.mutate(comment.id)}
                      aria-label="Delete comment"
                      className="rounded-lg p-1 text-secondary-text hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-2.5 text-sm text-main-text whitespace-pre-wrap leading-relaxed">
                  {comment.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
