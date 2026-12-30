import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import character, { MAX_CHARACTERS_PER_USER } from "@/models/character.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:character"), getHandler],
      POST: [
        controller.canRequest("create:character"),
        // Os excluídos ficam no banco: criar e excluir em série o encheria.
        controller.limitRequests("character", {
          limit: 30,
          windowInSeconds: 60 * 60,
          by: (request) => (request.context.user as User).id,
        }),
        controller.requireJsonObjectBody({
          action: "Envie um objeto com o campo content.",
        }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user as User;
  const records = await character.listByUser(userTryingToGet.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:character",
    { characters: records, limit: MAX_CHARACTERS_PER_USER },
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const record = await character.create(
    userTryingToPost.id,
    request.body.content,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:character",
    record,
  );

  return response.status(201).json(secureOutputValues);
}
