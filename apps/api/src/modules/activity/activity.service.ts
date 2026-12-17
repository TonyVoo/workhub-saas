import type { Prisma } from "@prisma/client";

type CreateActivityInput = {
  workspaceId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
};

export async function createActivityLog(
  tx: Prisma.TransactionClient,
  input: CreateActivityInput,
) {
  return tx.activityLog.create({
    data: {
      workspaceId: input.workspaceId,
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      ...(input.metadata !== undefined && {
        metadata: input.metadata,
      }),
    },
  });
}