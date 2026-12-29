import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import { deleteProfilePhoto } from "@/lib/server/cloudinary.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [controller.canRequest("update:user:others"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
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
            url: targetUser.profile_photo_url,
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
