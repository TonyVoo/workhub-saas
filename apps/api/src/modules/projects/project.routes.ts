import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createProjectController } from "./project.controller.js";

const projectRouter = Router();

projectRouter.post(
  "/workspaces/:workspaceId/projects",
  requireAuth,
  requireWorkspaceMember,
  createProjectController,
);

export default projectRouter;