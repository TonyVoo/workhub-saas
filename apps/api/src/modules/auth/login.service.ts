
import argon2 from "argon2";
import { prisma } from "../../lib/prisma.js";
import type { LoginInput } from "./login.schema.js";
import { createSession } from "./session.service.js";

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    return null;
  }

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    input.password,
  );

  if (!passwordMatches) {
    return null;
  }

  const session = await createSession(user.id);

  return {
    session,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  };
}
