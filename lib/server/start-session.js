import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import session from "@/models/session.js";

// Cria a sessão, envia o cookie e responde sem o token.
export async function startSession(response, user) {
  const newSession = await session.create(user.id);

  controller.setSessionCookie(response, newSession.token);

  return response
    .status(201)
    .json(authorization.filterOutput(user, "read:session", newSession));
}
