import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import usage from "@/models/usage.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.limitRequests("usage", { limit: 120, windowInSeconds: 60 }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const recordedEvent = await usage.recordEvent(request.body);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "create:usage_event",
    recordedEvent,
  );

  return response.status(201).json(secureOutputValues);
}
