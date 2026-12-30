import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:real_estate_property"), getHandler],
      PATCH: [
        controller.canRequest("update:real_estate_property"),
        patchHandler,
      ],
      DELETE: [
        controller.canRequest("delete:real_estate_property"),
        deleteHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const record = await realEstateProperty.findOneById(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:real_estate_property",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
  const record = await realEstateProperty.update(
    request.query.id,
    request.body,
  );
  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:real_estate_property",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const record = await realEstateProperty.delete(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:real_estate_property",
    record,
  );
  return response.status(200).json(secureOutputValues);
}
