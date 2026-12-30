import { ValidationError } from "@/infra/errors.ts";
import {
  uploadProfilePhoto,
  deleteProfilePhoto,
  type ProfilePhoto,
} from "@/lib/server/cloudinary.ts";
import { validateEmail } from "@/lib/shared/user-validation.ts";
import authorization from "@/models/authorization.ts";
import emailChange from "@/models/email-change.ts";
import password from "@/models/password.ts";
import rateLimit from "@/models/rate-limit.ts";
import user, { type User, type UserInput } from "@/models/user.ts";

// Alteração de um usuário pelas rotas PATCH do perfil e da administração, que
// diferem só nos campos permitidos (`allowFeatures` e `allowPosition`, ver `user.update`).
export async function updateUser({
  actor,
  targetUser,
  body,
  allowFeatures = false,
  allowPosition = false,
}: {
  actor: User;
  targetUser: User;
  body: UserInput;
  allowFeatures?: boolean;
  allowPosition?: boolean;
}) {
  const { profile_photo, current_password, ...inputValues } = body;

  if (profile_photo !== undefined && typeof profile_photo !== "string") {
    throw new ValidationError({
      message: "A imagem de perfil enviada é inválida.",
      action: "Selecione uma imagem JPEG, PNG ou WebP válida.",
    });
  }

  if ("email" in inputValues && typeof inputValues.email !== "string") {
    throw new ValidationError(validateEmail(inputValues.email)!);
  }

  // `user.update` confere de novo na transação. Aqui é antes de enviar a foto ao
  // Cloudinary, que não dá para desfazer.
  authorization.assertCanUpdateUser(
    actor,
    targetUser,
    user.findChangedFields(targetUser, { ...inputValues, profile_photo }),
  );

  const isSelf = actor.id === targetUser.id;
  const changesEmail =
    "email" in inputValues &&
    String(inputValues.email).trim() !== targetUser.email;

  if (isSelf && ("password" in inputValues || changesEmail)) {
    await rateLimit.consume(`credentials:${actor.id}`, {
      limit: 10,
      windowInSeconds: 15 * 60,
    });
    await validateCurrentPassword(current_password, targetUser.password);
  }

  let pendingEmail: string | null = null;
  let emailTokenId: string | null = null;
  if (isSelf && changesEmail) {
    const isOnlyCaseChange =
      String(inputValues.email).trim().toLowerCase() ===
      targetUser.email.toLowerCase();

    if (!isOnlyCaseChange) {
      await user.validateNewEmail(inputValues.email);
      pendingEmail = String(inputValues.email).trim();
      delete inputValues.email;
      emailTokenId = await emailChange.sendLink(targetUser, pendingEmail);
    }
  }

  let uploadedPhoto: ProfilePhoto | null = null;

  try {
    if (profile_photo) {
      uploadedPhoto = await uploadProfilePhoto(profile_photo, targetUser.id);
    }
    if (Object.keys(inputValues).length > 0) {
      await user.update(targetUser.username, inputValues, {
        allowFeatures,
        allowPosition,
        actorUserId: actor.id,
      });
    }
    if (uploadedPhoto) {
      await user.setProfilePhoto(targetUser.id, uploadedPhoto, {
        actorUserId: actor.id,
      });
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
  if (pendingEmail && emailTokenId) {
    await emailChange.save(emailTokenId, targetUser.id, pendingEmail);
  }

  return user.findOneById(targetUser.id);
}

async function validateCurrentPassword(
  providedPassword: unknown,
  storedPassword: string,
) {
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
