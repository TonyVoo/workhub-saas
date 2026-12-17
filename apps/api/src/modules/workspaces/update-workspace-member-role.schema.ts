import { z } from "zod";

export const updateWorkspaceMemberRoleSchema = z.object({
  role: z.enum(["OWNER", "MEMBER"]),
});

export type UpdateWorkspaceMemberRoleInput = z.infer<
  typeof updateWorkspaceMemberRoleSchema
>;