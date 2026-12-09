import { z } from "zod";

export const projectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(100, "Project name must be under 100 characters"),
    description: z
      .string()
      .trim()
      .min(5, "Provide a short description (at least 5 characters)")
      .max(1500, "Description must be under 1500 characters"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "Deadline date is required"),
    status: z.enum(["planning", "active", "on_hold", "completed", "archived"]),
    managerId: z.string().min(1, "Project manager is required"),
    memberIds: z.array(z.string()),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.endDate) >= new Date(data.startDate);
    },
    {
      message: "Deadline must be on or after the start date",
      path: ["endDate"],
    }
  );

export type ProjectFormValues = z.infer<typeof projectSchema>;
