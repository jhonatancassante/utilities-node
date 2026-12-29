import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import realEstateProperty from "@/models/real-estate-property.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [controller.canRequest("create:real_estate_property"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const result = await realEstateProperty.addImportChunk({
    importId: request.query.id,
    userId: userTryingToPost.id,
    chunkIndex: request.body?.chunkIndex,
    records: request.body?.records,
  });
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:real_estate_property:import",
    result,
  );
  return response.status(200).json(secureOutputValues);
}
