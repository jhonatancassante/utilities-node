import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import feature from "@/models/feature.js";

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

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const features = await feature.findAllVisible();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:feature",
    features,
  );

  return response.status(200).json(secureOutputValues);
}
