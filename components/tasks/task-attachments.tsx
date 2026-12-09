"use client";

import {
  Download,
  FileText,
  Paperclip,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { toast } from "sonner";
import {
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import {
  useDeleteTaskAttachment,
  useTaskAttachments,
  useUploadTaskAttachment,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import { formatRelativeTime } from "@/lib/utils";
import { taskService } from "@/services/task.service";
import { useAppSelector } from "@/store/hooks";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function TaskAttachments({ taskId }: { taskId: string }) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: attachments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTaskAttachments(taskId);
  const uploadMutation = useUploadTaskAttachment(taskId);
  const deleteMutation = useDeleteTaskAttachment(taskId);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be 5 MB or less");
      event.target.value = "";
      return;
    }
    uploadMutation.mutate(file);
    event.target.value = "";
  };

  const handleDownload = async (attachmentId: string, filename: string) => {
    try {
      const blob = await taskService.downloadTaskAttachment(
        taskId,
        attachmentId
      );
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to download attachment."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-secondary-text">
          Attach screenshots, documents, or specs (max 5 MB).
        </p>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.csv,.docx,.xlsx,.zip"
            onChange={handleFileChange}
          />
          <Button
            variant="outline"
            size="sm"
            isLoading={uploadMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<Upload className="h-3.5 w-3.5" />}
          >
            Attach File
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load attachments"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      ) : attachments.length === 0 ? (
        <EmptyState
          icon={<Paperclip className="h-5 w-5" />}
          title="No attachments yet"
          description="Upload supporting files or specifications for this task."
        />
      ) : (
        <div className="space-y-2.5">
          {attachments.map((file) => {
            const canDelete =
              currentUser?.id === file.uploadedBy?.id ||
              currentUser?.role === "admin" ||
              currentUser?.role === "project_manager";

            return (
              <div
                key={file.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/35 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-main-text truncate">
                      {file.filename}
                    </p>
                    <p className="text-[11px] text-secondary-text">
                      {formatFileSize(file.size)} &bull;{" "}
                      {file.uploadedBy?.fullName ?? "Member"} &bull;{" "}
                      {formatRelativeTime(file.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownload(file.id, file.filename)}
                    aria-label={`Download ${file.filename}`}
                    className="rounded-lg p-1.5 text-secondary-text hover:bg-surface hover:text-primary cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(file.id)}
                      disabled={deleteMutation.isPending}
                      aria-label={`Delete ${file.filename}`}
                      className="rounded-lg p-1.5 text-secondary-text hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
