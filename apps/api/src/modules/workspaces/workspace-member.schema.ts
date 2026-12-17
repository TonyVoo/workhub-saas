import { z } from "zod";

export const addWorkspaceMemberSchema = z.object({
  email: z.string().trim().email().max(255).toLowerCase(),
});

export type AddWorkspaceMemberInput = z.infer<
  typeof addWorkspaceMemberSchema
>;