"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, Input, Modal, Select, Textarea } from "@/components/ui";
import { TASK_PRIORITY_META, TASK_STATUS_META } from "@/constants";
import { taskSchema, type TaskFormValues } from "@/features/tasks/schemas";
import {
  useCreateTask,
  usePermissions,
  useProjects,
  useTeamMembers,
  useUpdateTask,
} from "@/hooks";
import { formatDateInput } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import type { Task, TaskStatus } from "@/types";

export interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultProjectId?: string;
  defaultStatus?: TaskStatus;
}

const PRIORITY_OPTIONS = (["low", "medium", "high", "urgent"] as const).map(
  (key) => ({
    value: key,
    label: TASK_PRIORITY_META[key].label,
  })
);

const STATUS_OPTIONS = (
  ["todo", "pending", "in_progress", "completed"] as const
).map((key) => ({
  value: key,
  label: TASK_STATUS_META[key].label,
}));

export function TaskFormModal({
  open,
  onClose,
  task,
  defaultProjectId = "",
  defaultStatus = "pending",
}: TaskFormModalProps) {
  const isEditing = Boolean(task);
  const currentUser = useAppSelector((state) => state.auth.user);
  const { can } = usePermissions();
  const canAssignOthers = can("task:assign");

  const { data: projectsData } = useProjects({ limit: 50 }, open);
  const { data: members = [] } = useTeamMembers(undefined, open);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const projects = useMemo(
    () => projectsData?.data ?? [],
    [projectsData?.data]
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: defaultProjectId,
      assigneeId: "",
      priority: "medium",
      status: defaultStatus,
      startDate: "",
      dueDate: "",
    },
  });

  const selectedProjectId = useWatch({ control, name: "projectId" });

  const assignableMembers = useMemo(() => {
    if (!canAssignOthers) {
      return currentUser ? [currentUser] : [];
    }
    const selectedProject = projects.find((p) => p.id === selectedProjectId);
    if (selectedProject?.members && selectedProject.members.length > 0) {
      return selectedProject.members;
    }
    return members;
  }, [canAssignOthers, currentUser, members, projects, selectedProjectId]);

  useEffect(() => {
    if (!open) return;
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        projectId: task.project?.id ?? "",
        assigneeId: task.assignee?.id ?? "",
        priority: task.priority,
        status: task.status,
        startDate: formatDateInput(task.startDate),
        dueDate: formatDateInput(task.dueDate),
      });
    } else {
      reset({
        title: "",
        description: "",
        projectId: defaultProjectId,
        assigneeId: "",
        priority: "medium",
        status: defaultStatus,
        startDate: "",
        dueDate: "",
      });
    }
  }, [defaultProjectId, defaultStatus, open, reset, task]);

  const onSubmit = (values: TaskFormValues) => {
    const payload = {
      ...values,
      assigneeId: values.assigneeId || undefined,
      startDate: values.startDate || undefined,
    };

    if (isEditing && task) {
      const editPayload = canAssignOthers
        ? payload
        : {
            title: payload.title,
            description: payload.description,
            priority: payload.priority,
            status: payload.status,
            startDate: payload.startDate,
            dueDate: payload.dueDate,
          };
      updateTask.mutate(
        { id: task.id, payload: editPayload },
        { onSuccess: () => onClose() }
      );
    } else {
      createTask.mutate(payload, {
        onSuccess: () => onClose(),
      });
    }
  };

  const isPending = createTask.isPending || updateTask.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEditing ? "Edit Task" : "Create Task"}
      description={
        isEditing
          ? "Modify task assignment, timeline, priority, or status."
          : "Add a new task to a project and assign an owner."
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" isLoading={isPending}>
            {isEditing ? "Save Changes" : "Create Task"}
          </Button>
        </>
      }
    >
      <form
        id="task-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Task Title"
          placeholder="e.g. Implement JWT refresh interceptor"
          error={errors.title?.message}
          {...register("title")}
        />

        <Textarea
          label="Description"
          rows={3}
          placeholder="Add acceptance criteria, context, or implementation notes..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Project"
            placeholder="Select a project"
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
            error={errors.projectId?.message}
            {...register("projectId")}
          />

          <Select
            label="Assigned User"
            placeholder="Unassigned"
            disabled={!canAssignOthers && isEditing}
            hint={
              !canAssignOthers
                ? "Team members can only assign new tasks to themselves."
                : selectedProjectId
                  ? "Showing members of the selected project."
                  : undefined
            }
            options={assignableMembers.map((m) => ({
              value: m.id,
              label: `${m.fullName} (${m.email})`,
            }))}
            error={errors.assigneeId?.message}
            {...register("assigneeId")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Priority"
            options={PRIORITY_OPTIONS}
            error={errors.priority?.message}
            {...register("priority")}
          />
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            error={errors.status?.message}
            {...register("status")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            error={errors.startDate?.message}
            {...register("startDate")}
          />
          <Input
            label="Due Date"
            type="date"
            error={errors.dueDate?.message}
            {...register("dueDate")}
          />
        </div>
      </form>
    </Modal>
  );
}
