import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createTaskController, getTaskByIdController, listTasksController } from "./task.controller.js";

const taskRouter = Router();

taskRouter.post(
  "/workspaces/:workspaceId/tasks",
  requireAuth,
  requireWorkspaceMember,
  createTaskController,
);

taskRouter.get(
  "/workspaces/:workspaceId/tasks",
  requireAuth,
  requireWorkspaceMember,
  listTasksController,
);

taskRouter.get(
  "/workspaces/:workspaceId/tasks/:taskId",
  requireAuth,
  requireWorkspaceMember,
  getTaskByIdController,
);

export default taskRouter;