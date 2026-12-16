
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { listWorkspacesController, createWorkspaceController } from "./workspace.controller.js";

const workspaceRouter = Router();

workspaceRouter.post(
  "/",
  requireAuth,
  createWorkspaceController,
);

workspaceRouter.get("/", requireAuth, listWorkspacesController);

export default workspaceRouter;
