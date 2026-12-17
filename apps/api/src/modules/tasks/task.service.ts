import { prisma } from "../../lib/prisma.js";
import type { CreateTaskInput } from "./task.schema.js";

export async function createTask(
  workspaceId: string,
  input: CreateTaskInput,
) {
  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      workspaceId,
    },
    select: {
      id: true,
    },
  });

  if (!project) {
    return {
      success: false as const,
      reason: "PROJECT_NOT_FOUND" as const,
    };
  }

  if (input.assigneeId) {
    const assignee = await prisma.workspaceMember.findFirst({
      where: {
        id: input.assigneeId,
        workspaceId,
      },
      select: {
        id: true,
      },
    });

    if (!assignee) {
      return {
        success: false as const,
        reason: "ASSIGNEE_NOT_FOUND" as const,
      };
    }
  }

  const task = await prisma.task.create({
    data: {
      workspaceId,
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      assigneeId: input.assigneeId ?? null,
      dueDate: input.dueDate ?? null,
    },
    select: {
      id: true,
      workspaceId: true,
      projectId: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      assigneeId: true,
      dueDate: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    success: true as const,
    task,
  };
}