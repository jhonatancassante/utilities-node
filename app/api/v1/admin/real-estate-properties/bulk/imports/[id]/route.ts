import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import type { User } from "@/models/user.ts";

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

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user as User;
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
