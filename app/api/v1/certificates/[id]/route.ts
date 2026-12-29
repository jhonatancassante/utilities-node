import controller from "@/infra/controller.js";
import certificate from "@/models/certificate.js";
import authorization from "@/models/authorization.js";
import { ForbiddenError } from "@/infra/errors.js";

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

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const record = await certificate.findOneById(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:certificate",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function patchHandler(request, response) {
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

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const record = await certificate.delete(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:certificate",
    record,
  );
  return response.status(200).json(secureOutputValues);
}
