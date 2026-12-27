import controller from "@/infra/controller.js";
import certificate from "@/models/certificate.js";
import issueCertificate from "@/features/certificates/services/issue-certificate.js";
import authorization from "@/models/authorization.js";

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

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const page = await certificate.list(request.query);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:certificate",
    page,
  );
  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const record = await issueCertificate(request.body, userTryingToPost.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:certificate",
    record,
  );
  return response.status(201).json(secureOutputValues);
}
