import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { requireWorkspaceMember } from "../workspaces/workspace-access.middleware.js";
import { createCommentController } from "./comment.controller.js";

const commentRouter = Router();

commentRouter.post(
  "/workspaces/:workspaceId/tasks/:taskId/comments",
  requireAuth,
  requireWorkspaceMember,
  createCommentController,
);

export default commentRouter;