
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import type { CreateWorkspaceInput } from "./workspace.schema.js";
import type { UpdateWorkspaceInput } from "./update-workspace.schema.js";
import type { AddWorkspaceMemberInput } from "./workspace-member.schema.js";

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createWorkspace(
  userId: string,
  input: CreateWorkspaceInput,
) {
  const baseSlug = slugify(input.name);

  if (!baseSlug) {
    throw new Error("INVALID_WORKSPACE_NAME");
  }

  return prisma.$transaction(async (tx) => {
    let slug = baseSlug;
    let suffix = 1;

    while (
      await tx.workspace.findUnique({
        where: { slug },
        select: { id: true },
      })
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const workspace = await tx.workspace.create({
      data: {
        name: input.name,
        slug,
        members: {
          create: {
            userId,
            role: "OWNER",
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        members: {
          where: { userId },
          select: { role: true },
        },
      },
    });

    return {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      createdAt: workspace.createdAt,
      role: workspace.members[0].role,
    };
  });
}

export async function listUserWorkspaces(userId: string) {
  return prisma.workspace.findMany({
    where: {
      members: {
        some: {
          userId,
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      members: {
        where: {
          userId,
        },
        select: {
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  }).then((workspaces) =>
    workspaces.map((workspace) => ({
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      createdAt: workspace.createdAt,
      role: workspace.members[0].role,
    })),
  );
}

export async function getWorkspaceById(workspaceId: string) {
  return prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateWorkspace(
  workspaceId: string,
  input: UpdateWorkspaceInput
) {
  return prisma.workspace.update({
    where: {
      id: workspaceId
    },
    data: {
      name: input.name
    },
    select: {
      id: true,
      name: true,
      slug: true,
      updatedAt: true,
    },
  })
}

export async function listWorkspaceMembers(workspaceId: string) {
  return prisma.workspaceMember.findMany({
    where: {
      workspaceId,
    },
    select: {
      id: true,
      role: true,
      joinedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      joinedAt: "asc",
    },
  });
}

export async function addWorkspaceMember(
  workspaceId: string,
  input: AddWorkspaceMemberInput,
) {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
    select: {
      id: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  try {
    return await prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: user.id,
        role: "MEMBER",
      },
      select: {
        id: true,
        role: true,
        joinedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("USER_ALREADY_MEMBER");
    }

    throw error;
  }
}

export async function removeWorkspaceMember(
  workspaceId: string,
  memberId: string,
  requestingUserId: string,
) {
  return prisma.$transaction(async (tx) => {
    const membership = await tx.workspaceMember.findFirst({
      where: {
        id: memberId,
        workspaceId,
      },
      select: {
        id: true,
        userId: true,
        role: true,
      },
    });

    if (!membership) {
      return { status: "MEMBER_NOT_FOUND" as const };
    }

    if (membership.userId === requestingUserId) {
      return { status: "CANNOT_REMOVE_SELF" as const };
    }

    if (membership.role === "OWNER") {
      const ownerCount = await tx.workspaceMember.count({
        where: {
          workspaceId,
          role: "OWNER",
        },
      });

      if (ownerCount <= 1) {
        return { status: "LAST_OWNER" as const };
      }
    }

    const assignedTaskCount = await tx.task.count({
      where: {
        workspaceId,
        assigneeId: memberId,
        deletedAt: null,
      },
    });

    if (assignedTaskCount > 0) {
      return {
        status: "HAS_ASSIGNED_TASKS" as const,
        assignedTaskCount,
      };
    }

    await tx.workspaceMember.delete({
      where: {
        id: memberId,
      },
    });

    return { status: "REMOVED" as const };
  });
}