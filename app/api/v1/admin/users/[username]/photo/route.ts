import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import user, { type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import { deleteProfilePhoto } from "@/lib/server/cloudinary.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [controller.canRequest("update:user:others"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user as User;
  const targetUser = await user.findOneByUsername(request.query.username);
  await user.setProfilePhoto(targetUser.id, null, {
    actorUserId: userTryingToDelete.id,
  });

  if (targetUser.profile_photo_public_id) {
    try {
      await deleteProfilePhoto(targetUser.profile_photo_public_id);
    } catch (error) {
      try {
        await user.setProfilePhoto(
          targetUser.id,
          {
            url: targetUser.profile_photo_url!,
            publicId: targetUser.profile_photo_public_id,
          },
          { actorUserId: userTryingToDelete.id },
        );
      } catch (restoreError) {
        console.error(
          "Falha ao restaurar a referência da foto após erro no Cloudinary:",
          restoreError,
        );
      }
      throw error;
    }
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:user:others",
    await user.findOneById(targetUser.id),
  );
  return response.status(200).json(secureOutputValues);
}
