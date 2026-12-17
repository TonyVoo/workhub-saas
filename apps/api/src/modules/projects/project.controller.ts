import type { Request, Response, NextFunction } from "express";
import { createProjectSchema, listProjectsSchema } from "./project.schema.js";
import { createProject, listProjects, getProjectById } from "./project.service.js";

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

export async function listProjectsController(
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

    const result = listProjectsSchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const projects = await listProjects(workspaceId, result.data);

    return res.status(200).json({
      data: projects.items,
      pagination: projects.pagination,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;
    const projectId = req.params.projectId;

    if (
      typeof workspaceId !== "string" ||
      !workspaceId ||
      typeof projectId !== "string" ||
      !projectId
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMETERS",
      });
    }

    const project = await getProjectById(
      workspaceId,
      projectId,
    );

    if (!project) {
      return res.status(404).json({
        error: "PROJECT_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: project,
    });
  } catch (error) {
    return next(error);
  }
}