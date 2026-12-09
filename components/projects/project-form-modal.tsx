"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Avatar,
  Button,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";
import {
  projectSchema,
  type ProjectFormValues,
} from "@/features/projects/schemas";
import {
  useCreateProject,
  useTeamMembers,
  useUpdateProject,
} from "@/hooks";
import { formatDateInput } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  project?: Project | null;
}

const STATUS_OPTIONS = [
  { value: "planning", label: "Planning" },
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export function ProjectFormModal({
  open,
  onClose,
  project,
}: ProjectFormModalProps) {
  const isEditing = Boolean(project);
  const { data: members = [] } = useTeamMembers(undefined, open);
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      startDate: "",
      endDate: "",
      status: "active",
      managerId: "",
      memberIds: [],
    },
  });

  useEffect(() => {
    if (!open) return;
    if (project) {
      reset({
        name: project.name,
        description: project.description,
        startDate: formatDateInput(project.startDate),
        endDate: formatDateInput(project.endDate),
        status: project.status,
        managerId: project.manager?.id ?? "",
        memberIds: project.members?.map((m) => m.id) ?? [],
      });
    } else {
      reset({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "active",
        managerId: "",
        memberIds: [],
      });
    }
  }, [open, project, reset]);

  const selectedMemberIds = useWatch({ control, name: "memberIds" }) || [];

  const toggleMember = (memberId: string) => {
    const exists = selectedMemberIds.includes(memberId);
    const next = exists
      ? selectedMemberIds.filter((id) => id !== memberId)
      : [...selectedMemberIds, memberId];
    setValue("memberIds", next, { shouldDirty: true });
  };

  const onSubmit = (values: ProjectFormValues) => {
    if (isEditing && project) {
      updateProject.mutate(
        { id: project.id, payload: values },
        { onSuccess: () => onClose() }
      );
    } else {
      createProject.mutate(values, {
        onSuccess: () => onClose(),
      });
    }
  };

  const isPending = createProject.isPending || updateProject.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEditing ? "Edit Project" : "Create Project"}
      description={
        isEditing
          ? "Update project details, timeline, manager, and assigned team members."
          : "Define a new project workspace with clear timeline and ownership."
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="project-form"
            isLoading={isPending}
          >
            {isEditing ? "Save Changes" : "Create Project"}
          </Button>
        </>
      }
    >
      <form
        id="project-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Project Name"
          placeholder="e.g. Q4 Customer Onboarding Revamp"
          error={errors.name?.message}
          {...register("name")}
        />

        <Textarea
          label="Description"
          rows={3}
          placeholder="Outline project scope, goals, and key deliverables..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            error={errors.startDate?.message}
            {...register("startDate")}
          />
          <Input
            label="Deadline"
            type="date"
            error={errors.endDate?.message}
            {...register("endDate")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Project Status"
            options={STATUS_OPTIONS}
            error={errors.status?.message}
            {...register("status")}
          />
          <Select
            label="Project Manager"
            placeholder="Select a project manager"
            options={members.map((m) => ({
              value: m.id,
              label: `${m.fullName} (${m.email})`,
            }))}
            error={errors.managerId?.message}
            {...register("managerId")}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold tracking-wide text-main-text">
            Team Members ({selectedMemberIds.length} selected)
          </label>
          {members.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3.5 py-3 text-xs text-secondary-text">
              Team members will appear here once loaded from the workspace API.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto rounded-xl border border-border p-2.5 bg-surface-subtle/35">
              {members.map((member) => {
                const selected = selectedMemberIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-primary bg-primary-soft/50"
                        : "border-transparent bg-surface hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        name={member.fullName}
                        src={member.avatarUrl}
                        size="xs"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-main-text">
                          {member.fullName}
                        </p>
                        <p className="truncate text-[10px] text-secondary-text">
                          {member.email}
                        </p>
                      </div>
                    </div>
                    {selected && (
                      <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}
