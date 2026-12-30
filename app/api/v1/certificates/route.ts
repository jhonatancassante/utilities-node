import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import certificate from "@/models/certificate.ts";
import issueCertificate from "@/features/certificates/services/issue-certificate.ts";
import authorization from "@/models/authorization.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:certificate"), getHandler],
      POST: [
        controller.canRequest("create:certificate"),
        controller.requireJsonObjectBody({
          message: "Os dados da certidão devem ser enviados em um objeto.",
          action: "Envie um objeto com os campos da certidão.",
        }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const page = await certificate.list(request.query);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:certificate",
    page,
  );
  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const record = await issueCertificate(request.body, userTryingToPost.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:certificate",
    record,
  );
  return response.status(201).json(secureOutputValues);
}
