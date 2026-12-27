import controller from "@/infra/controller.js";
import feature from "@/models/feature.js";

export default controller.createController(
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
  return response.status(200).json(await feature.findAllVisible());
}
