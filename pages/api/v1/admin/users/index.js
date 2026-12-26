import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";

export default controller.createController(
  {
    GET: [controller.canRequest("read:user:others"), getHandler],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const { records: users, ...page } = await user.list(request.query);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:others",
    users,
  );

  return response.status(200).json({ ...page, records: secureOutputValues });
}
