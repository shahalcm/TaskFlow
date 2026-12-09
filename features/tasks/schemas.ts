import { z } from "zod";

export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(150, "Task title must be under 150 characters"),
    description: z
      .string()
      .trim()
      .min(3, "Provide a brief task description")
      .max(2000, "Description must be under 2000 characters"),
    projectId: z.string().min(1, "Please select a project"),
    assigneeId: z.string().optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    status: z.enum(["todo", "pending", "in_progress", "completed"]),
    startDate: z.string().optional(),
    dueDate: z.string().min(1, "Due date is required"),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return new Date(data.dueDate) >= new Date(data.startDate);
    },
    {
      message: "Due date must be on or after the start date",
      path: ["dueDate"],
    }
  );

export type TaskFormValues = z.infer<typeof taskSchema>;

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(2000, "Comment must be under 2000 characters"),
});

export type CommentFormValues = z.infer<typeof commentSchema>;
