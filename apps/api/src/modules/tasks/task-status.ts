import type { TaskStatus } from "@prisma/client";

const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["TODO", "IN_REVIEW"],
  IN_REVIEW: ["IN_PROGRESS", "DONE"],
  DONE: ["IN_PROGRESS"],
};

export function canTransitionTaskStatus(
  currentStatus: TaskStatus,
  nextStatus: TaskStatus,
): boolean {
  return allowedTransitions[currentStatus].includes(nextStatus);
}