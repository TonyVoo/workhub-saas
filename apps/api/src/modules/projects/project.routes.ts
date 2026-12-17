import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { 
    createProjectController, 
    listProjectsController, 
    getProjectController, 
    updateProjectController, 
    deleteProjectController
} from "./project.controller.js";
import { requireWorkspaceOwner } from "../workspaces/require-workspace-owner.middleware.js";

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

projectRouter.patch(
  "/workspaces/:workspaceId/projects/:projectId",
  requireAuth,
  requireWorkspaceMember,
  updateProjectController,
);

projectRouter.delete(
  "/workspaces/:workspaceId/projects/:projectId",
  requireAuth,
  requireWorkspaceMember,
  requireWorkspaceOwner,
  deleteProjectController,
);

export default projectRouter;