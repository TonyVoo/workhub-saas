import { prisma } from "../../lib/prisma.js";
import { CreateCommentInput, ListCommentsInput } from "./comment.schema.js";

export async function createComment(
  workspaceId: string,
  taskId: string,
  authorId: string,
  input: CreateCommentInput,
) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      workspaceId,
      deletedAt: null,
    },
    select: {
      id: true,
    },
  });

  if (!task) {
    return {
      success: false as const,
      reason: "TASK_NOT_FOUND" as const,
    };
  }

  const comment = await prisma.comment.create({
    data: {
      taskId,
      authorId,
      content: input.content,
    },
    select: {
      id: true,
      taskId: true,
      authorId: true,
      content: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return {
    success: true as const,
    comment,
  };
}

export async function listComments(
  workspaceId: string,
  taskId: string,
  input: ListCommentsInput,
) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      workspaceId,
      deletedAt: null,
    },
    select: {
      id: true,
    },
  });

  if (!task) {
    return null;
  }

  const where = {
    taskId,
  };

  const [items, total] = await prisma.$transaction([
    prisma.comment.findMany({
      where,
      skip: (input.page - 1) * input.limit,
      take: input.limit,
      orderBy: {
        createdAt: "asc",
      },
      select: {
        id: true,
        taskId: true,
        authorId: true,
        content: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.comment.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: input.page,
      limit: input.limit,
      total,
      totalPages: Math.ceil(total / input.limit),
    },
  };
}