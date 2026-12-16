import type { Request, Response, NextFunction } from "express";
import { registerSchema } from "./auth.schema.js";
import { registerUser } from "./auth.service.js";
import { loginSchema } from "./login.schema.js";
import { loginUser } from "./login.service.js";
import {
  getSessionUser,
  revokeSession,
} from "./session.service.js";
import { SESSION_COOKIE_NAME } from "./session.service.js";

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

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        details: result.error.issues,
      });
    }

    const resultData = await loginUser(result.data);

    if (!resultData) {
      return res.status(401).json({
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    res.cookie(SESSION_COOKIE_NAME, resultData.session.token, {
      ...cookieOptions,
      expires: resultData.session.expiresAt,
    });

    return res.status(200).json({
      message: "Login successful",
      data: resultData.user,
    });
  } catch (error) {
    return next(error);
  }
}

export async function meController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (!token || typeof token !== "string") {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const user = await getSessionUser(token);

    if (!user) {
      res.clearCookie(SESSION_COOKIE_NAME, cookieOptions);

      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    return res.status(200).json({ data: user });
  } catch (error) {
    return next(error);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (typeof token === "string") {
      await revokeSession(token);
    }

    res.clearCookie(SESSION_COOKIE_NAME, cookieOptions);

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    return next(error);
  }
}
