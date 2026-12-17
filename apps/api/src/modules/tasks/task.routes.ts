import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createTaskController } from "./task.controller.js";

const taskRouter = Router();

taskRouter.post(
  "/workspaces/:workspaceId/tasks",
  requireAuth,
  requireWorkspaceMember,
  createTaskController,
);

export default taskRouter;