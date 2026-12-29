import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import { getAdventureCards } from "@/features/mtg-adventure-creator/lib/scryfall.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      // Cada aventura faz várias consultas à Scryfall, que limita por IP do site.
      GET: [
        controller.limitRequests("mtg-adventure", {
          limit: 20,
          windowInSeconds: 60,
        }),
        getHandler,
      ],
    },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const cards = await getAdventureCards();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:mtg_adventure",
    { cards },
  );

  return response.status(200).json(secureOutputValues);
}
