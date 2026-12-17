import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { assignTaskController, createTaskController, getTaskByIdController, listTasksController, softDeleteTaskController, updateTaskController, updateTaskStatusController } from "./task.controller.js";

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

taskRouter.patch(
  "/workspaces/:workspaceId/tasks/:taskId",
  requireAuth,
  requireWorkspaceMember,
  updateTaskController,
);

taskRouter.patch(
  "/workspaces/:workspaceId/tasks/:taskId/status",
  requireAuth,
  requireWorkspaceMember,
  updateTaskStatusController,
);

taskRouter.patch(
  "/workspaces/:workspaceId/tasks/:taskId/assignee",
  requireAuth,
  requireWorkspaceMember,
  assignTaskController,
);

taskRouter.delete(
  "/workspaces/:workspaceId/tasks/:taskId",
  requireAuth,
  requireWorkspaceMember,
  softDeleteTaskController,
);

export default taskRouter;