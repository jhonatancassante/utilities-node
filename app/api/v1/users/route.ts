import { randomUUID } from "node:crypto";

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import activation from "@/models/activation.ts";
import user, { type UserInput, type UserRow } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import {
  uploadProfilePhoto,
  deleteProfilePhoto,
  type ProfilePhoto,
} from "@/lib/server/cloudinary.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.canRequest("create:user"),
        controller.limitRequests("signup", {
          limit: 20,
          windowInSeconds: 60 * 60,
        }),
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
  const { profile_photo, ...userInputValues } = request.body ?? {};
  delete userInputValues.id;
  delete userInputValues.profile_photo_url;
  delete userInputValues.profile_photo_public_id;
  let uploadedPhoto: ProfilePhoto | null = null;
  let newUser: UserRow;

  await removeExpiredSignups(userInputValues);
  await user.validateNewUser(userInputValues);

  try {
    if (profile_photo) {
      userInputValues.id = randomUUID();
      uploadedPhoto = await uploadProfilePhoto(
        profile_photo,
        userInputValues.id,
      );
      userInputValues.profile_photo_url = uploadedPhoto.url;
      userInputValues.profile_photo_public_id = uploadedPhoto.publicId;
    }

    newUser = await user.create(userInputValues);
  } catch (error) {
    if (uploadedPhoto) {
      await deleteProfilePhoto(uploadedPhoto.publicId);
    }
    throw error;
  }

  const activationToken = await activation.create(newUser.id);
  try {
    await activation.sendEmailToUser(newUser, activationToken);
  } catch (error) {
    await activation.expireToken(activationToken.id);
    throw error;
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:user",
    newUser,
  );

  return response.status(201).json(secureOutputValues);
}

async function removeExpiredSignups({ username, email }: UserInput) {
  if (typeof username !== "string" || typeof email !== "string") {
    return;
  }

  const removedUsers = await activation.removeExpiredSignups({
    username,
    email,
  });

  for (const { profile_photo_public_id: publicId } of removedUsers) {
    if (publicId) {
      await deleteProfilePhoto(publicId).catch((error) =>
        console.error("Falha ao excluir a foto do cadastro vencido:", error),
      );
    }
  }
}
