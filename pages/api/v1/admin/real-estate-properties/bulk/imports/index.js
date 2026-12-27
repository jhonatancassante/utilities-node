import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import realEstateProperty from "@/models/real-estate-property.js";

export default controller.createController(
  {
    POST: [controller.canRequest("create:real_estate_property"), postHandler],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function postHandler(request, response) {
  const userTryingToImport = request.context.user;
  const result = await realEstateProperty.createImport({
    userId: userTryingToImport.id,
    totalRecords: request.body?.totalRecords,
    totalChunks: request.body?.totalChunks,
  });
  const secureOutputValues = authorization.filterOutput(
    userTryingToImport,
    "read:real_estate_property:import",
    result,
  );
  return response.status(201).json(secureOutputValues);
}
