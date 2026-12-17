import { prisma } from "../../lib/prisma.js";
import type { CreateProjectInput, ListProjectsInput } from "./project.schema.js";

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