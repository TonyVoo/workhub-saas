
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth.js";
import { 
  listWorkspacesController, 
  createWorkspaceController, 
  getWorkspaceController, 
  updateWorkspaceController,
  listWorkspaceMembersController,
  addWorkspaceMemberController ,
  removeWorkspaceMemberController,
  updateWorkspaceMemberRoleController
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

workspaceRouter.get(
  "/:workspaceId/members",
  requireAuth,
  requireWorkspaceMember,
  listWorkspaceMembersController,
);

workspaceRouter.post(
  "/:workspaceId/members",
  requireAuth,
  requireWorkspaceMember,
  requireWorkspaceOwner,
  addWorkspaceMemberController,
);

workspaceRouter.delete(
  "/:workspaceId/members/:memberId",
  requireAuth,
  requireWorkspaceMember,
  requireWorkspaceOwner,
  removeWorkspaceMemberController,
);

workspaceRouter.patch(
  "/:workspaceId/members/:memberId/role",
  requireAuth,
  requireWorkspaceMember,
  requireWorkspaceOwner,
  updateWorkspaceMemberRoleController,
);

export default workspaceRouter;
