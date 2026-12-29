import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import realEstateProperty from "@/models/real-estate-property.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [
        controller.canRequest("create:real_estate_property"),
        deleteHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const result = await realEstateProperty.cancelImport({
    importId: request.query.id,
    userId: userTryingToDelete.id,
  });
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:real_estate_property:import",
    result,
  );
  return response.status(200).json(secureOutputValues);
}
