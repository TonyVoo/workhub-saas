
import type { Request, Response, NextFunction } from "express";
import { createWorkspaceSchema } from "./workspace.schema.js";
import { 
  listUserWorkspaces, 
  createWorkspace, 
  getWorkspaceById, 
  updateWorkspace,
  listWorkspaceMembers,
  addWorkspaceMember
} from "./workspace.service.js";
import { updateWorkspaceSchema } from "./update-workspace.schema.js";
import { addWorkspaceMemberSchema } from "./workspace-member.schema.js";

export async function createWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = createWorkspaceSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const workspace = await createWorkspace(
      req.user.id,
      result.data,
    );

    return res.status(201).json({
      data: workspace,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listWorkspacesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const workspaces = await listUserWorkspaces(req.user.id);

    return res.status(200).json({
      data: workspaces,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "WORKSPACE_ID_REQUIRED",
      });
    }

    const workspace = await getWorkspaceById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        error: "WORKSPACE_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: {
        ...workspace,
        role: res.locals.workspaceMembership.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const workspaceId = req.params.workspaceId;

    if(typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      })
    }

    const result = updateWorkspaceSchema.safeParse(req.body);

    if(!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const workspace = await updateWorkspace(
      workspaceId,
      result.data
    );

    return res.status(200).json({
      data: workspace
    })
  } catch (error) {
    return next(error);
  }
}

export async function listWorkspaceMembersController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const members = await listWorkspaceMembers(workspaceId);

    return res.status(200).json({
      data: members,
    });
  } catch (error) {
    return next(error);
  }
}

export async function addWorkspaceMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const result = addWorkspaceMemberSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const member = await addWorkspaceMember(
      workspaceId,
      result.data,
    );

    return res.status(201).json({
      data: member,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        error: "USER_NOT_FOUND",
      });
    }

    if (
      error instanceof Error &&
      error.message === "USER_ALREADY_MEMBER"
    ) {
      return res.status(409).json({
        error: "USER_ALREADY_MEMBER",
      });
    }

    return next(error);
  }
}