import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import feature from "@/models/feature.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      // Quem monta as permissões de um usuário ou de um perfil de acesso precisa da lista.
      GET: [
        controller.canRequest(
          "update:user:features",
          "create:role",
          "update:role",
        ),
        getHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const features = await feature.findAllVisible();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:feature",
    features,
  );

  return response.status(200).json(secureOutputValues);
}
