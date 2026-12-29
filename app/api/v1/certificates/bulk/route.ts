import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import certificate from "@/models/certificate.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [controller.canRequest("delete:certificate"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const records = await certificate.deleteMany(request.body?.ids);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:certificate",
    records,
  );
  return response.status(200).json(secureOutputValues);
}
