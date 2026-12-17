import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createProjectController, listProjectsController, getProjectController } from "./project.controller.js";

const projectRouter = Router();

projectRouter.post(
  "/workspaces/:workspaceId/projects",
  requireAuth,
  requireWorkspaceMember,
  createProjectController,
);

projectRouter.get(
  "/workspaces/:workspaceId/projects",
  requireAuth,
  requireWorkspaceMember,
  listProjectsController,
);

projectRouter.get(
  "/workspaces/:workspaceId/projects/:projectId",
  requireAuth,
  requireWorkspaceMember,
  getProjectController,
);

export default projectRouter;