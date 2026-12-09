"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { ActivityTimeline } from "@/components/dashboard";
import { Button, ErrorState, Select, Skeleton } from "@/components/ui";
import { useRecentActivities } from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";
import type { ActivityType } from "@/types";

export default function ActivityPage() {
  const [typeFilter, setTypeFilter] = useState<ActivityType | "all">("all");
  const { data: activities = [], isLoading, isError, error, refetch, isFetching } =
    useRecentActivities(50);

  const filtered =
    typeFilter === "all"
      ? activities
      : activities.filter((item) => item.type === typeFilter);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-main-text">
            Workspace Activity
          </h1>
          <p className="mt-1 text-sm text-secondary-text">
            Chronological audit stream of project creations, assignments,
            status shifts, and comments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as ActivityType | "all")
            }
            options={[
              { value: "all", label: "All Activity Types" },
              { value: "project_created", label: "Project Created" },
              { value: "task_created", label: "Task Created" },
              { value: "task_assigned", label: "Task Assigned" },
              { value: "status_updated", label: "Status Updated" },
              { value: "task_completed", label: "Task Completed" },
              { value: "comment_added", label: "Comment Added" },
              { value: "deadline_modified", label: "Deadline Modified" },
            ]}
            containerClassName="w-48"
          />
          <Button
            variant="outline"
            size="md"
            onClick={() => refetch()}
            isLoading={isFetching}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load activity stream"
            message={getApiErrorMessage(error)}
            onRetry={refetch}
          />
        ) : (
          <ActivityTimeline
            activities={filtered}
            emptyTitle="No matching activity events"
            emptyDescription="No workspace activity matches the selected filter yet."
          />
        )}
      </div>
    </div>
  );
}
