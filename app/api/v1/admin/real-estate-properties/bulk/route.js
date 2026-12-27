import controller from "@/infra/controller.js";
import realEstateProperty from "@/models/real-estate-property.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [
        controller.canRequest("delete:real_estate_property"),
        deleteHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const records = await realEstateProperty.deleteMany(request.body?.ids);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:real_estate_property",
    records,
  );
  return response.status(200).json(secureOutputValues);
}
