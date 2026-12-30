import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import migrator from "@/models/migrator.ts";
import authorization from "@/models/authorization.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:migration"), getHandler],
      POST: [controller.canRequest("create:migration"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const pendingMigrations = await migrator.listPendingMigrations();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:migration",
    pendingMigrations,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const startedAt = new Date().toISOString();
  let appliedMigrations;

  try {
    appliedMigrations = await migrator.runPendingMigrations();

    console.info("Execução de migrations concluída.", {
      actor_user_id: userTryingToPost.id,
      actor_username: userTryingToPost.username,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "success",
      migrations: appliedMigrations.map(({ name, path }) => ({ name, path })),
    });
  } catch (error) {
    let pendingMigrations = null;

    try {
      pendingMigrations = await migrator.listPendingMigrations();
    } catch (inspectionError) {
      console.error(
        "Não foi possível consultar as migrations após uma falha de execução.",
        inspectionError,
      );
    }

    console.error("Falha na execução de migrations.", {
      actor_user_id: userTryingToPost.id,
      actor_username: userTryingToPost.username,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "failure",
      error_name: (error as Error).name,
      pending_migrations: pendingMigrations?.map(({ name, path }) => ({
        name,
        path,
      })),
    });

    throw error;
  }

  const statusCode = appliedMigrations.length > 0 ? 201 : 200;

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:migration",
    appliedMigrations,
  );

  return response.status(statusCode).json(secureOutputValues);
}
