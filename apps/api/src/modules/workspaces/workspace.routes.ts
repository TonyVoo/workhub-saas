
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { 
  listWorkspacesController, 
  createWorkspaceController, 
  getWorkspaceController, 
  updateWorkspaceController 
} from "./workspace.controller.js";
import { requireWorkspaceMember } from "./workspace-access.middleware.js";
import { requireWorkspaceOwner } from "./require-workspace-owner.middleware.js";

const workspaceRouter = Router();

workspaceRouter.post(
  "/",
  requireAuth,
  createWorkspaceController,
);

workspaceRouter.get("/", requireAuth, listWorkspacesController);

workspaceRouter.get(
  "/:workspaceId",
  requireAuth,
  requireWorkspaceMember,
  getWorkspaceController,
);

workspaceRouter.patch(
  "/:workspaceId",
  requireAuth,
  requireWorkspaceMember,
  requireWorkspaceOwner,
  updateWorkspaceController,
)

export default workspaceRouter;
