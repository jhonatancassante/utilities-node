import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import authorization from "@/models/authorization.ts";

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

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const records = await realEstateProperty.deleteMany(request.body?.ids);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:real_estate_property",
    records,
  );
  return response.status(200).json(secureOutputValues);
}
