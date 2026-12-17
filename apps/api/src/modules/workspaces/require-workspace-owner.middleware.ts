import type { Request, Response, NextFunction } from "express";

export function requireWorkspaceOwner(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  const membership = res.locals.workspaceMembership;

  if (!membership) {
    return res.status(500).json({
      error: "WORKSPACE_MEMBERSHIP_NOT_LOADED",
    });
  }

  if (membership.role !== "OWNER") {
    return res.status(403).json({
      error: "INSUFFICIENT_WORKSPACE_PERMISSIONS",
    });
  }

  return next();
}