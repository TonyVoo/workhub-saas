import type { Request, Response, NextFunction } from "express";
import { registerSchema } from "./auth.schema.js";
import { registerUser } from "./auth.service.js";

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const user = await registerUser(result.data);

    return res.status(201).json({
      message: "Account created successfully",
      data: user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        error: "EMAIL_ALREADY_EXISTS",
        message: "An account with this email already exists",
      });
    }

    return next(error);
  }
}