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

    const result = await createTask(workspaceId, parsed.data);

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

    const task = await updateTask(
      workspaceId,
      taskId,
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

    const result = await updateTaskStatus(
      workspaceId,
      taskId,
      parsed.data,
    );

    if (!result.success && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        error: "TASK_NOT_FOUND",
      });
    }

    if (!result.success && result.reason === "INVALID_TRANSITION") {
      return res.status(409).json({
        error: "INVALID_STATUS_TRANSITION",
        currentStatus: result.currentStatus,
        requestedStatus: parsed.data.status,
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

    const deleted = await softDeleteTask(workspaceId, taskId);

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