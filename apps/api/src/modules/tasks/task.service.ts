import { prisma } from "../../lib/prisma.js";
import { createActivityLog } from "../activity/activity.service.js";
import { canTransitionTaskStatus } from "./task-status.js";
import type { AssignTaskInput, CreateTaskInput, ListTasksInput, UpdateTaskInput, UpdateTaskStatusInput } from "./task.schema.js";

export async function createTask(
  workspaceId: string,
  actorId: string,
  input: CreateTaskInput,
) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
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
      const assignee = await tx.workspaceMember.findFirst({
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

    const task = await tx.task.create({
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

    await createActivityLog(tx, {
      workspaceId,
      actorId,
      action: "TASK_CREATED",
      entityType: "TASK",
      entityId: task.id,
      metadata: {
        title: task.title,
        projectId: task.projectId,
        priority: task.priority,
      },
    });

    return {
      success: true as const,
      task,
    };
  });
}

export async function listTasks(
  workspaceId: string,
  input: ListTasksInput,
) {
  const { page, limit, projectId, status, priority, assigneeId } = input;

  const where = {
    workspaceId,
    deletedAt: null,
    ...(projectId && { projectId }),
    ...(status && { status }),
    ...(priority && { priority }),
    ...(assigneeId && { assigneeId }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: "desc",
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
    }),
    prisma.task.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getTaskById(
  workspaceId: string,
  taskId: string,
) {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      workspaceId,
      deletedAt: null,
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

      project: {
        select: {
          id: true,
          name: true,
        },
      },

      assignee: {
        select: {
          id: true,
          role: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },

      comments: {
        orderBy: {
          createdAt: "asc",
        },
        select: {
          id: true,
          content: true,
          authorId: true,
          createdAt: true,
        },
      },
    },
  });
}

export async function updateTask(
  workspaceId: string,
  taskId: string,
  actorId: string,
  input: UpdateTaskInput,
) {
  return prisma.$transaction(async (tx) => {
    const existingTask = await tx.task.findFirst({
      where: {
        id: taskId,
        workspaceId,
        deletedAt: null,
      },
    });

    if (!existingTask) {
      return {
        success: false as const,
        reason: "TASK_NOT_FOUND" as const,
      };
    }

    const updatedTask = await tx.task.update({
      where: {
        id: existingTask.id,
      },
      data: input,
    });

    await createActivityLog(tx, {
      workspaceId,
      actorId,
      action: "TASK_UPDATED",
      entityType: "TASK",
      entityId: taskId,
      metadata: {
        changes: input,
      },
    });

    return {
      success: true as const,
      task: updatedTask,
    };
  });
}

export async function updateTaskStatus(
  workspaceId: string,
  taskId: string,
  actorId: string,
  input: UpdateTaskStatusInput,
) {
  return prisma.$transaction(async (tx) => {
    const existingTask = await tx.task.findFirst({
      where: {
        id: taskId,
        workspaceId,
        deletedAt: null,
      },
    });

    if (!existingTask) {
      return {
        success: false as const,
        reason: "TASK_NOT_FOUND" as const,
      };
    }

    if (!canTransitionTaskStatus(existingTask.status, input.status)) {
      return {
        success: false as const,
        reason: "INVALID_STATUS_TRANSITION" as const,
        currentStatus: existingTask.status,
      };
    }

    const updatedTask = await tx.task.update({
      where: {
        id: taskId,
      },
      data: {
        status: input.status,
      },
    });

    await createActivityLog(tx, {
      workspaceId,
      actorId,
      action: "TASK_ASSIGNED",
      entityType: "TASK",
      entityId: taskId,
      metadata: {
        previousAssigneeId: existingTask.assigneeId,
        newAssigneeId: updatedTask.assigneeId,
      },
    });

    return {
      success: true as const,
      task: updatedTask,
    };
  });
}

export async function assignTask(
  workspaceId: string,
  taskId: string,
  input: AssignTaskInput,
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

    if (input.assigneeId !== null) {
      const membership = await tx.workspaceMember.findFirst({
        where: {
          id: input.assigneeId,
          workspaceId,
        },
        select: {
          id: true,
        },
      });

      if (!membership) {
        return {
          success: false as const,
          reason: "ASSIGNEE_NOT_FOUND" as const,
        };
      }
    }

    const updatedTask = await tx.task.update({
      where: {
        id: task.id,
      },
      data: {
        assigneeId: input.assigneeId,
      },
      select: {
        id: true,
        title: true,
        assigneeId: true,
        updatedAt: true,
      },
    });

    return {
      success: true as const,
      task: updatedTask,
    };
  });
}

export async function softDeleteTask(
  workspaceId: string,
  taskId: string,
  actorId: string,
) {
  return prisma.$transaction(async (tx) => {
    const existingTask = await tx.task.findFirst({
      where: {
        id: taskId,
        workspaceId,
        deletedAt: null,
      },
    });

    if (!existingTask) {
      return {
        success: false as const,
        reason: "TASK_NOT_FOUND" as const,
      };
    }

    await tx.task.update({
      where: {
        id: taskId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    await createActivityLog(tx, {
      workspaceId,
      actorId,
      action: "TASK_DELETED",
      entityType: "TASK",
      entityId: taskId,
      metadata: {
        title: existingTask.title,
      },
    });

    return {
      success: true as const,
    };
  });
}