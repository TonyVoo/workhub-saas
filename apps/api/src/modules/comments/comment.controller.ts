import type { Request, Response, NextFunction } from "express";
import { createCommentSchema, listCommentsSchema } from "./comment.schema.js";
import { createComment, deleteComment, listComments } from "./comment.service.js";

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

export async function listCommentsController(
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

    const parsed = listCommentsSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    const result = await listComments(
      workspaceId,
      taskId,
      parsed.data,
    );

    if (!result) {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCommentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId, commentId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string" ||
      typeof commentId !== "string"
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

    const membership = res.locals.workspaceMembership;

    if (!membership) {
      return res.status(500).json({
        error: "WORKSPACE_MEMBERSHIP_NOT_FOUND",
      });
    }

    const result = await deleteComment(
      workspaceId,
      taskId,
      commentId,
      req.user.id,
      membership.role === "OWNER",
    );

    if (!result.success && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        error: "COMMENT_NOT_FOUND",
      });
    }

    if (!result.success && result.reason === "FORBIDDEN") {
      return res.status(403).json({
        error: "CANNOT_DELETE_COMMENT",
      });
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}