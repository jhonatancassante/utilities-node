import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import calculateVenalValue from "@/features/certificates/services/calculate-venal-value.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.canRequest("create:certificate"),
        controller.requireJsonObjectBody({
          message: "Os dados do cálculo devem ser enviados em um objeto.",
          action:
            "Envie um objeto com o código físico do imóvel e o exercício.",
        }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const calculatedValues = await calculateVenalValue(request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:certificate:calculation",
    calculatedValues,
  );

  return response.status(200).json(secureOutputValues);
}
