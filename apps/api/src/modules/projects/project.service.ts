import { prisma } from "../../lib/prisma.js";
import type { CreateProjectInput, ListProjectsInput, UpdateProjectInput } from "./project.schema.js";

export async function createProject(
  workspaceId: string,
  input: CreateProjectInput,
) {
  return prisma.project.create({
    data: {
      workspaceId,
      name: input.name,
      description: input.description,
    },
    select: {
      id: true,
      workspaceId: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function listProjects(
  workspaceId: string,
  input: ListProjectsInput,
) {
  const { page, limit } = input;
  const skip = (page - 1) * limit;

  const [projects, total] = await prisma.$transaction([
    prisma.project.findMany({
      where: {
        workspaceId,
      },
      select: {
        id: true,
        workspaceId: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.project.count({
      where: {
        workspaceId,
      },
    }),
  ]);

  return {
    items: projects,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProjectById(
  workspaceId: string,
  projectId: string,
) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      workspaceId,
    },
    select: {
      id: true,
      workspaceId: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          tasks: true,
        },
      },
    },
  });
}

export async function updateProject(
  workspaceId: string,
  projectId: string,
  input: UpdateProjectInput,
) {
  const result = await prisma.project.updateMany({
    where: {
      id: projectId,
      workspaceId,
    },
    data: input,
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.project.findFirst({
    where: {
      id: projectId,
      workspaceId,
    },
    select: {
      id: true,
      workspaceId: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function deleteProject(
  workspaceId: string,
  projectId: string,
) {
  return prisma.$transaction(
    async (tx) => {
      const project = await tx.project.findFirst({
        where: {
          id: projectId,
          workspaceId,
        },
        select: {
          id: true,
        },
      });

      if (!project) {
        return { success: false as const, reason: "NOT_FOUND" as const };
      }

      const taskCount = await tx.task.count({
        where: {
          workspaceId,
          projectId,
        },
      });

      if (taskCount > 0) {
        return {
          success: false as const,
          reason: "PROJECT_HAS_TASKS" as const,
          taskCount,
        };
      }

      await tx.project.delete({
        where: {
          workspaceId_id: {
            workspaceId,
            id: projectId,
          },
        },
      });

      return { success: true as const };
    },
    {
      isolationLevel: "Serializable",
    },
  );
}