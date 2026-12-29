import controller from "@/infra/controller.js";
import realEstateProperty from "@/models/real-estate-property.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:real_estate_property"), getHandler],
      POST: [controller.canRequest("create:real_estate_property"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const page = await realEstateProperty.list(request.query);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:real_estate_property",
    page,
  );
  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const record = await realEstateProperty.create(request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:real_estate_property",
    record,
  );
  return response.status(201).json(secureOutputValues);
}
