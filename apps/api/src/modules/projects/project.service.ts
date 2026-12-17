import { prisma } from "../../lib/prisma.js";
import type { CreateProjectInput } from "./project.schema.js";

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