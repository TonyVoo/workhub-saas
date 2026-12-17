import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../lib/prisma.js";

export async function requireWorkspaceMember(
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

    const workspaceId = req.params.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId) {
      return res.status(400).json({
        error: "WORKSPACE_ID_REQUIRED",
      });
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.user.id,
        },
      },
      select: {
        id: true,
        role: true,
        workspaceId: true,
      },
    });

    if (!membership) {
      return res.status(404).json({
        error: "WORKSPACE_NOT_FOUND",
      });
    }

    res.locals.workspaceMembership = membership;

    return next();
  } catch (error) {
    return next(error);
  }
}