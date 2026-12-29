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
      POST: [controller.canRequest("create:real_estate_property"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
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
