
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { prisma } from "./lib/prisma.js";
import authRouter from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { requireAuth } from "./middleware/require-auth.js";
import workspaceRouter from "./modules/workspaces/workspace.routes.js";
import projectRouter from "./modules/projects/project.routes.js";
import taskRouter from "./modules/tasks/task.routes.js";
import commentRouter from "./modules/comments/comment.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "workhub-api"
  });
});

app.get("/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return res.status(503).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.use("/api/auth", authRouter);

app.get("/api/auth/protected", requireAuth, (req, res) => {
  return res.status(200).json({
    message: "You are authenticated",
    user: req.user,
  });
});

app.use("/api/workspaces", workspaceRouter);

app.use("/api", projectRouter);

app.use("/api", taskRouter);

app.use("/api", commentRouter);

export default app;
