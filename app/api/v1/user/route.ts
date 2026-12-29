import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import session from "@/models/session.ts";
import user from "@/models/user.ts";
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
  const userTryingToGet = request.context.user;
  // `read:session` só passa com uma sessão, e ela vem do cookie.
  const sessionToken = request.cookies.session_id!;

  const sessionObject = await session.findOneValidByToken(sessionToken);

  await session.renew(sessionObject.id);

  controller.setSessionCookie(response, sessionToken);

  const userFound = await user.findOneById(sessionObject.user_id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:self",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}
