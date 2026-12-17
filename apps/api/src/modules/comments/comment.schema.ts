import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

export type CreateCommentInput = z.infer<
  typeof createCommentSchema
>;

export const listCommentsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListCommentsInput = z.infer<
  typeof listCommentsSchema
>;