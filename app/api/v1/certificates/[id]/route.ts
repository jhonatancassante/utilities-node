import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import certificate from "@/models/certificate.ts";
import authorization from "@/models/authorization.ts";
import { ForbiddenError } from "@/infra/errors.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:certificate"), getHandler],
      PATCH: [
        controller.canRequest(
          "update:certificate",
          "update:certificate:others",
        ),
        patchHandler,
      ],
      DELETE: [controller.canRequest("delete:certificate"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const record = await certificate.findOneById(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:certificate",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
  const existingRecord = await certificate.findOneById(request.query.id);
  if (
    !authorization.can(userTryingToPatch, "update:certificate", existingRecord)
  ) {
    throw new ForbiddenError({
      message: "Você não possui permissão para alterar esta certidão.",
      action:
        "Para alterar esta certidão, solicite a permissão adequada ao administrador.",
    });
  }
  const record = await certificate.update(request.query.id, request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:certificate",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const record = await certificate.delete(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:certificate",
    record,
  );
  return response.status(200).json(secureOutputValues);
}
