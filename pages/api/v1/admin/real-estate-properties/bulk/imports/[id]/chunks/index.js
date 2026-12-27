import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import realEstateProperty from "@/models/real-estate-property.js";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "2mb",
    },
  },
};

export default controller.createController(
  {
    POST: [controller.canRequest("create:real_estate_property"), postHandler],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function postHandler(request, response) {
  const userTryingToImport = request.context.user;
  const result = await realEstateProperty.addImportChunk({
    importId: request.query.id,
    userId: userTryingToImport.id,
    chunkIndex: request.body?.chunkIndex,
    records: request.body?.records,
  });
  const secureOutputValues = authorization.filterOutput(
    userTryingToImport,
    "read:real_estate_property:import",
    result,
  );
  return response.status(200).json(secureOutputValues);
}
