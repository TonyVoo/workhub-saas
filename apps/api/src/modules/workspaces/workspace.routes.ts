
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { createWorkspaceController } from "./workspace.controller.js";

const workspaceRouter = Router();

workspaceRouter.post(
  "/",
  requireAuth,
  createWorkspaceController,
);

export default workspaceRouter;
