import type { Request, Response, NextFunction } from "express";
import { assignTaskSchema, createTaskSchema, listTasksSchema, updateTaskSchema, updateTaskStatusSchema } from "./task.schema.js";
import { assignTask, createTask, getTaskById, listTasks, softDeleteTask, updateTask, updateTaskStatus } from "./task.service.js";

export async function createTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (typeof workspaceId !== "string") {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const parsed = createTaskSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const result = await createTask(
      workspaceId,
      req.user.id,
      parsed.data,
    );

    if (!result.success) {
      if (result.reason === "PROJECT_NOT_FOUND") {
        return res.status(404).json({
          error: "PROJECT_NOT_FOUND",
        });
      }

      return res.status(404).json({
        error: "ASSIGNEE_NOT_FOUND",
      });
    }

    return res.status(201).json({
      data: result.task,
    });
  } catch (error) {
    next(error);
  }
}

export async function listTasksController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (typeof workspaceId !== "string") {
      return res.status(400).json({
        error: "INVALID_WORKSPACE_ID",
      });
    }

    const parsed = listTasksSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    const result = await listTasks(workspaceId, parsed.data);

    return res.status(200).json({
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTaskByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    const task = await getTaskById(workspaceId, taskId);

    if (!task) {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    const parsed = updateTaskSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const task = await updateTask(
      workspaceId,
      taskId,
      req.user.id,
      parsed.data,
    );

    if (!task) {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatusController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    const parsed = updateTaskStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const actorId = req.user.id;

    const result = await updateTaskStatus(
      workspaceId,
      taskId,
      actorId,
      parsed.data,
    );

    if (!result.success && result.reason === "TASK_NOT_FOUND") {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    if (
      !result.success &&
      result.reason === "INVALID_STATUS_TRANSITION"
    ) {
      return res.status(400).json({
        message: "Invalid task status transition",
        currentStatus: result.currentStatus,
      });
    }

    return res.status(200).json({
      data: result.task,
    });
  } catch (error) {
    next(error);
  }
}

export async function assignTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    const parsed = assignTaskSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: parsed.error.issues,
      });
    }

    const result = await assignTask(
      workspaceId,
      taskId,
      parsed.data,
    );

    if (!result.success) {
      if (result.reason === "TASK_NOT_FOUND") {
        return res.status(404).json({
          error: "TASK_NOT_FOUND",
        });
      }

      return res.status(404).json({
        error: "ASSIGNEE_NOT_FOUND",
      });
    }

    return res.status(200).json({
      data: result.task,
    });
  } catch (error) {
    next(error);
  }
}

export async function softDeleteTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;

    if (
      typeof workspaceId !== "string" ||
      typeof taskId !== "string"
    ) {
      return res.status(400).json({
        error: "INVALID_ROUTE_PARAMS",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const deleted = await softDeleteTask(workspaceId, taskId, req.user.id);

    if (!deleted) {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}