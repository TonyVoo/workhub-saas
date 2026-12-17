
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { listWorkspacesController, createWorkspaceController, getWorkspaceController } from "./workspace.controller.js";
import { requireWorkspaceMember } from "./workspace-access.middleware.js";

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

export default workspaceRouter;
