import controller from "@/infra/controller.js";
import { getAdventureCards } from "@/features/mtg-adventure-creator/lib/scryfall.js";

export default controller.createController(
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
  const cards = await getAdventureCards();

  return response.status(200).json({ cards });
}
