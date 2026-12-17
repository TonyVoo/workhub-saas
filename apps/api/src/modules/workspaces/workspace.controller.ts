
import type { Request, Response, NextFunction } from "express";
import { createWorkspaceSchema } from "./workspace.schema.js";
import { 
  listUserWorkspaces, 
  createWorkspace, 
  getWorkspaceById, 
  updateWorkspace,
  listWorkspaceMembers,
  addWorkspaceMember,
  removeWorkspaceMember,
  updateWorkspaceMemberRole
} from "./workspace.service.js";
import { updateWorkspaceSchema } from "./update-workspace.schema.js";
import { addWorkspaceMemberSchema } from "./workspace-member.schema.js";
import { updateWorkspaceMemberRoleSchema } from "./update-workspace-member-role.schema.js";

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

export async function removeWorkspaceMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;
    const memberId = req.params.memberId;

    if (
      typeof workspaceId !== "string" ||
      !workspaceId ||
      typeof memberId !== "string" ||
      !memberId
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMETERS",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const outcome = await removeWorkspaceMember(
      workspaceId,
      memberId,
      req.user.id,
    );

    switch (outcome.status) {
      case "MEMBER_NOT_FOUND":
        return res.status(404).json({
          error: "MEMBER_NOT_FOUND",
        });

      case "CANNOT_REMOVE_SELF":
        return res.status(409).json({
          error: "CANNOT_REMOVE_SELF",
        });

      case "LAST_OWNER":
        return res.status(409).json({
          error: "CANNOT_REMOVE_LAST_OWNER",
        });

      case "HAS_ASSIGNED_TASKS":
        return res.status(409).json({
          error: "MEMBER_HAS_ASSIGNED_TASKS",
          assignedTaskCount: outcome.assignedTaskCount,
        });

      case "REMOVED":
        return res.status(200).json({
          data: {
            message: "Workspace member removed successfully",
          },
        });
    }
  } catch (error) {
    return next(error);
  }
}

export async function updateWorkspaceMemberRoleController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const workspaceId = req.params.workspaceId;
    const memberId = req.params.memberId;

    if (
      typeof workspaceId !== "string" ||
      !workspaceId ||
      typeof memberId !== "string" ||
      !memberId
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMETERS",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const result = updateWorkspaceMemberRoleSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const outcome = await updateWorkspaceMemberRole(
      workspaceId,
      memberId,
      req.user.id,
      result.data,
    );

    switch (outcome.status) {
      case "MEMBER_NOT_FOUND":
        return res.status(404).json({
          error: "MEMBER_NOT_FOUND",
        });

      case "CANNOT_CHANGE_OWN_ROLE":
        return res.status(409).json({
          error: "CANNOT_CHANGE_OWN_ROLE",
        });

      case "LAST_OWNER":
        return res.status(409).json({
          error: "CANNOT_DEMOTE_LAST_OWNER",
        });

      case "NO_CHANGE":
        return res.status(200).json({
          data: {
            message: "Member already has this role",
          },
        });

      case "CONCURRENT_MODIFICATION":
        return res.status(409).json({
          error: "CONCURRENT_MODIFICATION",
          message: "Please retry the operation",
        });

      case "UPDATED":
        return res.status(200).json({
          data: outcome.membership,
        });
    }
  } catch (error) {
    return next(error);
  }
}