import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createCommentController, deleteCommentController, listCommentsController } from "./comment.controller.js";

const commentRouter = Router();

commentRouter.post(
  "/workspaces/:workspaceId/tasks/:taskId/comments",
  requireAuth,
  requireWorkspaceMember,
  createCommentController,
);

commentRouter.get(
  "/workspaces/:workspaceId/tasks/:taskId/comments",
  requireAuth,
  requireWorkspaceMember,
  listCommentsController,
);

commentRouter.delete(
  "/workspaces/:workspaceId/tasks/:taskId/comments/:commentId",
  requireAuth,
  requireWorkspaceMember,
  deleteCommentController,
);

export default commentRouter;