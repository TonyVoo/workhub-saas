import { z } from "zod";

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export type UpdateWorkspaceInput = z.infer<
  typeof updateWorkspaceSchema
>;