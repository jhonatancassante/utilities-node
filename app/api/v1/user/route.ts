import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import session from "@/models/session.ts";
import type { User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:session"), getHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  // `read:session` só passa com uma sessão, que o middleware já buscou com a conta.
  const userTryingToGet = request.context.user as User;
  const sessionObject = request.context.session!;

  await session.renew(sessionObject.id);

  controller.setSessionCookie(response, request.cookies.session_id!);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:self",
    userTryingToGet,
  );

  return response.status(200).json(secureOutputValues);
}
