import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import calculateVenalValue from "@/features/certificates/services/calculate-venal-value.ts";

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

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const calculatedValues = await calculateVenalValue(request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:certificate:calculation",
    calculatedValues,
  );

  return response.status(200).json(secureOutputValues);
}
