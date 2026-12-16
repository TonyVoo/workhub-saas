import type { Request, Response, NextFunction } from "express";
import {
  getSessionUser,
  SESSION_COOKIE_NAME,
} from "../modules/auth/session.service.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (typeof token !== "string" || !token) {
      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    const user = await getSessionUser(token);

    if (!user) {
      res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      return res.status(401).json({
        error: "UNAUTHENTICATED",
      });
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
}