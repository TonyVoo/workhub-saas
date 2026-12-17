import type { Request, Response, NextFunction } from "express";
import { createTaskSchema } from "./task.schema.js";
import { createTask } from "./task.service.js";

export async function createTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (typeof workspaceId !== "string") {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const parsed = createTaskSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    const result = await createTask(workspaceId, parsed.data);

    if (!result.success) {
      if (result.reason === "PROJECT_NOT_FOUND") {
        return res.status(404).json({
          error: "PROJECT_NOT_FOUND",
        });
      }

      return res.status(404).json({
        error: "ASSIGNEE_NOT_FOUND",
      });
    }

    return res.status(201).json({
      data: result.task,
    });
  } catch (error) {
    next(error);
  }
}