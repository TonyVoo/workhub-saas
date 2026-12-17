import { prisma } from "../../lib/prisma.js";
import { createActivityLog } from "../activity/activity.service.js";
import { CreateCommentInput, ListCommentsInput } from "./comment.schema.js";

export async function createComment(
  workspaceId: string,
  taskId: string,
  authorId: string,
  input: CreateCommentInput,
) {
  return prisma.$transaction(async (tx) => {
    const task = await tx.task.findFirst({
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

    const comment = await tx.comment.create({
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

    await createActivityLog(tx, {
      workspaceId,
      actorId: authorId,
      action: "COMMENT_CREATED",
      entityType: "COMMENT",
      entityId: comment.id,
      metadata: {
        taskId,
        commentId: comment.id,
      },
    });

    return {
      success: true as const,
      comment,
    };
  });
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

export async function deleteComment(
  workspaceId: string,
  taskId: string,
  commentId: string,
  requestingUserId: string,
  isWorkspaceOwner: boolean,
) {
  return prisma.$transaction(async (tx) => {
    const comment = await tx.comment.findFirst({
      where: {
        id: commentId,
        taskId,
        task: {
          workspaceId,
          deletedAt: null,
        },
      },
      select: {
        id: true,
        authorId: true,
      },
    });

    if (!comment) {
      return {
        success: false as const,
        reason: "NOT_FOUND" as const,
      };
    }

    const isAuthor = comment.authorId === requestingUserId;

    if (!isAuthor && !isWorkspaceOwner) {
      return {
        success: false as const,
        reason: "FORBIDDEN" as const,
      };
    }

    await tx.comment.delete({
      where: {
        id: comment.id,
      },
    });

    await createActivityLog(tx, {
      workspaceId,
      actorId: requestingUserId,
      action: "COMMENT_DELETED",
      entityType: "COMMENT",
      entityId: commentId,
      metadata: {
        taskId,
      },
    });

    return {
      success: true as const,
    };
  });
}