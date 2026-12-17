import type { Request, Response, NextFunction } from "express";
import { createProjectSchema } from "./project.schema.js";
import { createProject } from "./project.service.js";

export async function createProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const result = createProjectSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const project = await createProject(workspaceId, result.data);

    return res.status(201).json({
      data: project,
    });
  } catch (error) {
    return next(error);
  }
}