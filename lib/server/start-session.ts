import controller, { type ControllerResponse } from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import session from "@/models/session.ts";
import type { User } from "@/models/user.ts";

// Cria a sessão, envia o cookie e responde sem o token.
export async function startSession(response: ControllerResponse, user: User) {
  const newSession = await session.create(user.id);

  controller.setSessionCookie(response, newSession.token);

  return response
    .status(201)
    .json(authorization.filterOutput(user, "read:session", newSession));
}
