import { ForbiddenError, ValidationError } from "@/infra/errors.js";
import {
  uploadProfilePhoto,
  deleteProfilePhoto,
} from "@/lib/server/cloudinary.js";
import authorization from "@/models/authorization.js";
import emailChange from "@/models/email-change.js";
import password from "@/models/password.js";
import rateLimit from "@/models/rate-limit.js";
import user from "@/models/user.js";

// Alteração de um usuário pelas rotas PATCH do perfil e da administração, que
// diferem só nos campos permitidos (`options`, ver `user.update`).
export async function updateUser({ actor, targetUser, body, options }) {
  const { profile_photo, current_password, ...inputValues } = body;

  if (profile_photo !== undefined && typeof profile_photo !== "string") {
    throw new ValidationError({
      message: "A imagem de perfil enviada é inválida.",
      action: "Selecione uma imagem JPEG, PNG ou WebP válida.",
    });
  }

  const isSelf = actor.id === targetUser.id;
  const changesEmail =
    "email" in inputValues &&
    String(inputValues.email).trim() !== targetUser.email;

  if ("password" in inputValues || changesEmail) {
    if (!authorization.canChangeCredentials(actor, targetUser)) {
      throw new ForbiddenError({
        message:
          "Você não pode alterar o e-mail ou a senha de um usuário com permissões que você não possui.",
        action: "Peça a alteração a um administrador com essas permissões.",
      });
    }

    if (isSelf) {
      await rateLimit.consume(`credentials:${actor.id}`, {
        limit: 10,
        windowInSeconds: 15 * 60,
      });
      await validateCurrentPassword(current_password, targetUser.password);
    }
  }

  let pendingEmail = null;
  let emailTokenId = null;
  if (isSelf && changesEmail) {
    const isOnlyCaseChange =
      String(inputValues.email).trim().toLowerCase() ===
      targetUser.email.toLowerCase();

    if (!isOnlyCaseChange) {
      await user.validateNewEmail(inputValues.email);
      pendingEmail = inputValues.email.trim();
      delete inputValues.email;
      emailTokenId = await emailChange.sendLink(targetUser, pendingEmail);
    }
  }

  let uploadedPhoto = null;
  let updatedUser = targetUser;

  try {
    if (profile_photo) {
      uploadedPhoto = await uploadProfilePhoto(profile_photo, targetUser.id);
    }
    if (Object.keys(inputValues).length > 0) {
      updatedUser = await user.update(
        targetUser.username,
        inputValues,
        options,
      );
    }
    if (uploadedPhoto) {
      updatedUser = await user.setProfilePhoto(targetUser.id, uploadedPhoto);
    }
  } catch (error) {
    if (
      uploadedPhoto &&
      uploadedPhoto.publicId !== targetUser.profile_photo_public_id
    ) {
      await deleteProfilePhoto(uploadedPhoto.publicId);
    }
    throw error;
  }

  if (
    uploadedPhoto &&
    targetUser.profile_photo_public_id &&
    targetUser.profile_photo_public_id !== uploadedPhoto.publicId
  ) {
    try {
      await deleteProfilePhoto(targetUser.profile_photo_public_id);
    } catch (error) {
      console.error("Falha ao excluir a imagem de perfil anterior:", error);
    }
  }

  // Depois de `user.update`: trocar a senha cancela as trocas de e-mail pendentes.
  if (pendingEmail) {
    await emailChange.save(emailTokenId, targetUser.id, pendingEmail);
  }

  return updatedUser;
}

async function validateCurrentPassword(providedPassword, storedPassword) {
  const isCorrect =
    typeof providedPassword === "string" &&
    (await password.compare(providedPassword, storedPassword));

  if (!isCorrect) {
    throw new ValidationError({
      message: "A senha atual não confere.",
      action: "Informe sua senha atual para alterar o e-mail ou a senha.",
    });
  }
}
