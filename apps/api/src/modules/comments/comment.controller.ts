import type { Request, Response, NextFunction } from "express";
import { createCommentSchema } from "./comment.schema.js";
import { createComment } from "./comment.service.js";

export async function createCommentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const parsed = createCommentSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    const result = await createComment(
      workspaceId,
      taskId,
      req.user.id,
      parsed.data,
    );

    if (!result.success) {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    return res.status(201).json({
      data: result.comment,
    });
  } catch (error) {
    next(error);
  }
}