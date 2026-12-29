import database from "@/infra/database.js";
import findPage from "@/lib/server/find-page.js";
import password from "@/models/password.js";
import session from "@/models/session.js";
import {
  ConflictError,
  ForbiddenError,
  ValidationError,
  NotFoundError,
} from "@/infra/errors.js";
import {
  isUuid,
  translateUniqueViolation,
} from "@/lib/server/record-helpers.js";
import { ADMIN_ROLE_ID } from "@/configs/features.js";
import authorization from "@/models/authorization.js";
import feature from "@/models/feature.js";
import {
  validateUsername,
  validateEmail,
  validatePassword,
} from "@/lib/shared/user-validation.js";

// Confere os dados de um cadastro sem gravar nada. Separado de `create` para a
// API recusar dados inválidos antes de enviar a foto ao Cloudinary.
async function validateNewUser(userInputValues) {
  validateUsernameFormat(userInputValues.username);
  validateEmailFormat(userInputValues.email);
  validatePasswordFormat(userInputValues.password);
  normalizeName(userInputValues.name ?? userInputValues.username);
  await validateUniqueUsername(userInputValues.username.trim());
  await validateUniqueEmail(userInputValues.email.trim());
}

async function create(userInputValues) {
  await validateNewUser(userInputValues);
  userInputValues.username = userInputValues.username.trim();
  userInputValues.name = normalizeName(
    userInputValues.name ?? userInputValues.username,
  );
  userInputValues.email = userInputValues.email.trim();
  await hashPasswordInObject(userInputValues);

  injectDefaultFeaturesInObject(userInputValues);

  return translateUniqueViolation(
    runInsertQuery(userInputValues),
    toUniqueViolationError,
  );

  async function runInsertQuery(userInputValues) {
    const results = await database.query({
      text: `
        INSERT INTO
          users (
            id,
            username,
            name,
            position,
            email,
            password,
            features,
            profile_photo_url,
            profile_photo_public_id
          )
        VALUES
          (COALESCE($1, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING
          *
      ;`,
      values: [
        userInputValues.id ?? null,
        userInputValues.username,
        userInputValues.name,
        "Não informado",
        userInputValues.email,
        userInputValues.password,
        userInputValues.features,
        userInputValues.profile_photo_url ?? null,
        userInputValues.profile_photo_public_id ?? null,
      ],
    });

    return results.rows[0];
  }

  function injectDefaultFeaturesInObject(userInputValues) {
    userInputValues.features = ["read:activation_token"];
  }
}

// `users.features` guarda só as features avulsas. As que valem para a conta são
// essas mais as do perfil de acesso, sem repetir.
const EFFECTIVE_FEATURES = `
  (
    users.features || ARRAY(
      SELECT
        role_feature
      FROM
        roles,
        unnest(roles.features) AS role_feature
      WHERE
        roles.id = users.role_id
        AND role_feature <> ALL (users.features)
    )
  )
`;

const ROLE = `
  (
    SELECT
      json_build_object(
        'id',
        roles.id,
        'name',
        roles.name,
        'features',
        roles.features,
        'level',
        roles.level,
        'can_edit_same_level',
        roles.can_edit_same_level
      )
    FROM
      roles
    WHERE
      roles.id = users.role_id
  )
`;

// Features privilegiadas de cada conta, segundo o catálogo.
const PRIVILEGED_FEATURES = `
  COALESCE(
    (
      SELECT
        array_agg(features.name)
      FROM
        features
      WHERE
        features.is_privileged = TRUE
        AND features.deleted_at IS NULL
        AND features.name = ANY(${EFFECTIVE_FEATURES})
    ),
    ARRAY[]::varchar[]
  )
`;

// `condition` é sempre um texto fixo deste arquivo; o valor vai como parâmetro.
async function findOneBy(condition, value, notFoundError, client = database) {
  const userFound = await runSelectQuery(client, condition, value);

  return userFound;

  async function runSelectQuery(client, condition, value) {
    const results = await client.query({
      text: `
        SELECT
          users.*,
          users.features AS standalone_features,
          ${EFFECTIVE_FEATURES} AS features,
          ${ROLE} AS role,
          ${PRIVILEGED_FEATURES} AS privileged_features
        FROM
          users
        WHERE
          ${condition}
        LIMIT
          1
      ;`,
      values: [value],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(notFoundError);
    }

    return results.rows[0];
  }
}

async function findOneById(id, client = database) {
  return findOneBy(
    "users.id = $1",
    id,
    {
      message: "O id de usuário informado não foi encontrado no sistema.",
      action:
        "Verifique se digitou o id de usuário corretamente e tente novamente.",
    },
    client,
  );
}

async function findOneByUsername(username) {
  return findOneBy("LOWER(users.username) = LOWER($1)", username, {
    message: "O nome de usuário informado não foi encontrado no sistema.",
    action:
      "Verifique se digitou o nome de usuário corretamente e tente novamente.",
  });
}

async function findOneByEmail(email) {
  return findOneBy("LOWER(users.email) = LOWER($1)", email, {
    message: "O e-mail informado não foi encontrado no sistema.",
    action: "Verifique se digitou o e-mail corretamente e tente novamente.",
  });
}

const UPDATABLE_FIELDS = ["name", "username", "email", "password"];
const ROLE_NOT_FOUND = {
  message: "O perfil de acesso informado não existe ou foi excluído.",
  action: "Atualize a lista de perfis de acesso e escolha outro.",
};

// Uma página das contas, em ordem alfabética. `query`: page, page_size e search.
async function list(query) {
  return findPage({
    from: "users",
    select: `
      id, username, name, email, banned_at, timeout_until,
      profile_photo_url, created_at, updated_at,
      users.features AS standalone_features,
      ${EFFECTIVE_FEATURES} AS features,
      ${ROLE} AS role,
      ${PRIVILEGED_FEATURES} AS privileged_features
    `,
    searchColumns: ["username", "name", "email"],
    defaultOrder: "username, id",
    query,
  });
}

// `actorUserId`: quem faz a alteração, que pode ser a própria conta. É obrigatório
// porque é por ele que se sabe se a alteração é permitida.
async function update(
  username,
  userInputValues,
  { allowFeatures = false, allowPosition = false, actorUserId },
) {
  const currentUser = await findOneByUsername(username);
  const allowedInputValues = pickUpdatableFields(userInputValues, {
    allowFeatures,
    allowPosition,
  });
  if ("position" in allowedInputValues) {
    allowedInputValues.position = await validatePositionName(
      allowedInputValues.position,
    );
  }

  if ("name" in allowedInputValues) {
    allowedInputValues.name = normalizeName(allowedInputValues.name);
  }

  if ("username" in allowedInputValues) {
    validateUsernameFormat(allowedInputValues.username);
    allowedInputValues.username = allowedInputValues.username.trim();
    if (
      currentUser.username.toLowerCase() !==
      allowedInputValues.username.toLowerCase()
    ) {
      await validateUniqueUsername(allowedInputValues.username);
    }
  }

  if ("email" in allowedInputValues) {
    validateEmailFormat(allowedInputValues.email);
    allowedInputValues.email = allowedInputValues.email.trim();
    if (
      currentUser.email.toLowerCase() !== allowedInputValues.email.toLowerCase()
    ) {
      await validateUniqueEmail(allowedInputValues.email);
    }
  }

  if ("password" in allowedInputValues) {
    validatePasswordFormat(allowedInputValues.password);
    await hashPasswordInObject(allowedInputValues);
  }

  if ("features" in allowedInputValues) {
    if (!isTextList(allowedInputValues.features)) {
      throw new ValidationError({
        message: "O campo features deve ser uma lista de permissões.",
        action: "Envie uma lista de features válidas.",
      });
    }

    allowedInputValues.features = await feature.resolveSelection(
      allowedInputValues.features,
      currentUser.standalone_features,
    );
  }

  if (
    "role_id" in allowedInputValues &&
    allowedInputValues.role_id !== null &&
    !isUuid(allowedInputValues.role_id)
  ) {
    throw new ValidationError(ROLE_NOT_FOUND);
  }

  return translateUniqueViolation(
    database.transaction(async (client) => {
      const { actor, target } = await lockActorAndTarget(client, {
        actorUserId,
        targetUserId: currentUser.id,
      });
      const changedFields = findChangedFields(target, allowedInputValues);
      authorization.assertCanUpdateUser(actor, target, changedFields);

      if ("features" in allowedInputValues || "role_id" in allowedInputValues) {
        await validatePermissionsChange(client, {
          actor,
          target,
          currentUser,
          newFeatures: allowedInputValues.features,
          newRoleId: allowedInputValues.role_id,
        });
      }

      const updatedUser = await runUpdateQuery(
        client,
        currentUser.id,
        Object.fromEntries(
          changedFields.map((field) => [field, allowedInputValues[field]]),
        ),
      );

      if ("password" in allowedInputValues) {
        await session.expireAllByUserId(currentUser.id, client);
      } else if (updatedUser.email !== target.email) {
        await session.cancelPendingLinks(currentUser.id, client);
      }

      return updatedUser;
    }),
    toUniqueViolationError,
  );

  // Só os campos enviados: regravar o usuário inteiro desfaria uma alteração
  // simultânea (ex.: a senha trocada enquanto o nome é editado).
  async function runUpdateQuery(client, userId, newValues) {
    const assignments = [
      ...Object.keys(newValues).map(
        (field, index) => `${field} = $${index + 2}`,
      ),
      "updated_at = timezone('utc', now())",
    ];

    const results = await client.query({
      text: `
        UPDATE
          users
        SET
          ${assignments.join(", ")}
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, ...Object.values(newValues)],
    });

    return results.rows[0];
  }
}

// Um campo reenviado com o valor atual não conta como mudança.
function findChangedFields(target, newValues) {
  return Object.keys(newValues).filter((field) => {
    if (field === "password" || field === "profile_photo") {
      return Boolean(newValues[field]);
    }
    if (field === "features") {
      return (
        toSortedText(newValues.features) !==
        toSortedText(target.standalone_features)
      );
    }
    return typeof newValues[field] === "string"
      ? newValues[field].trim() !== target[field]
      : newValues[field] !== target[field];
  });
}

function toSortedText(names) {
  return JSON.stringify(isTextList(names) ? [...names].sort() : names);
}

function isTextList(value) {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

// `newFeatures` e `newRoleId` ficam `undefined` quando não foram enviados.
async function validatePermissionsChange(
  client,
  { actor, target, currentUser, newFeatures, newRoleId },
) {
  const { standalone_features: currentFeatures, role_id: currentRoleId } =
    target;
  if (
    currentRoleId !== currentUser.role_id ||
    toSortedText(currentFeatures) !==
      toSortedText(currentUser.standalone_features)
  ) {
    throw new ValidationError({
      message:
        "As permissões deste usuário foram alteradas por outra operação.",
      action: "Atualize os dados do usuário antes de tentar novamente.",
    });
  }

  const currentRole = await findRole(client, currentRoleId);
  const nextRole =
    newRoleId === undefined ? currentRole : await findRole(client, newRoleId);
  const nextFeatures = newFeatures ?? currentFeatures;
  const lockedFeatures = nextRole.features.filter(
    (name) => currentFeatures.includes(name) !== nextFeatures.includes(name),
  );
  if (lockedFeatures.length) {
    throw new ValidationError({
      message: `As features a seguir são dadas pelo perfil de acesso ${nextRole.name} e não podem ser alteradas separadamente: ${lockedFeatures.join(", ")}.`,
      action:
        "Altere as features do perfil de acesso ou troque o perfil de acesso do usuário.",
    });
  }

  authorization.assertCanGrantFeatures(
    actor,
    nextFeatures.filter((name) => !currentFeatures.includes(name)),
  );
  if (newRoleId && newRoleId !== currentRoleId) {
    assertCanGrantRole(actor, nextRole);
  }

  const nextEffectiveFeatures = [...nextFeatures, ...nextRole.features];
  if (actor.id === target.id) {
    await assertSelfRemovable(
      client,
      [...currentFeatures, ...currentRole.features].filter(
        (name) => !nextEffectiveFeatures.includes(name),
      ),
    );
  }

  if (
    currentRoleId === ADMIN_ROLE_ID &&
    newRoleId !== undefined &&
    newRoleId !== ADMIN_ROLE_ID &&
    !(await hasOtherActiveAdmin(client, currentUser.id))
  ) {
    throw new ConflictError({
      message:
        "Esta alteração não pode ser realizada porque deixaria o site sem um Administrador geral.",
      action:
        "Dê o perfil de acesso Administrador geral a outra conta antes de tentar novamente.",
    });
  }
}

async function findRole(client, roleId) {
  if (!roleId) {
    return { features: [] };
  }

  const roleFound = await runSelectQuery(client, roleId);

  return roleFound;

  async function runSelectQuery(client, roleId) {
    const results = await client.query({
      text: `
        SELECT
          id,
          name,
          features,
          level
        FROM
          roles
        WHERE
          id = $1
          AND deleted_at IS NULL
      ;`,
      values: [roleId],
    });

    if (results.rowCount === 0) {
      throw new ValidationError(ROLE_NOT_FOUND);
    }

    return results.rows[0];
  }
}

function assertCanGrantRole(actor, role) {
  if (!authorization.outranks(actor, role.level)) {
    throw new ForbiddenError({
      message: "Você só pode dar perfis de acesso de nível menor que o seu.",
      action: "Escolha um perfil de acesso de nível menor.",
    });
  }

  if (!authorization.canGrantRole(actor, role)) {
    authorization.assertCanGrantFeatures(actor, role.features);
  }
}

// Impede que a própria pessoa perca uma feature como a de entrar no site.
async function assertSelfRemovable(client, removedFeatures) {
  if (removedFeatures.length === 0) {
    return;
  }

  const featuresFound = await runSelectQuery(client, removedFeatures);
  const locked = featuresFound
    .filter((item) => !item.is_self_removable)
    .map((item) => item.name);

  if (locked.length) {
    throw new ValidationError({
      message: `As seguintes features não podem ser removidas deste usuário: ${locked.join(", ")}.`,
      action:
        "Uma feature não removível pode ser atribuída, mas não pode ser retirada pelo próprio usuário.",
    });
  }

  async function runSelectQuery(client, names) {
    const results = await client.query({
      text: `
        SELECT
          name,
          is_self_removable
        FROM
          features
        WHERE
          name = ANY($1)
      ;`,
      values: [names],
    });

    return results.rows;
  }
}

function pickUpdatableFields(
  userInputValues,
  { allowFeatures = false, allowPosition = false } = {},
) {
  const isPlainObject =
    userInputValues !== null &&
    typeof userInputValues === "object" &&
    !Array.isArray(userInputValues);

  if (!isPlainObject) {
    throw new ValidationError({
      message: "O corpo da requisição deve ser um objeto JSON.",
      action: "Envie um objeto com os campos a serem alterados.",
    });
  }

  const updatableFields = [
    ...UPDATABLE_FIELDS,
    ...(allowPosition ? ["position"] : []),
    ...(allowFeatures ? ["features", "role_id"] : []),
  ];
  const unknownFields = Object.keys(userInputValues).filter(
    (field) => !updatableFields.includes(field),
  );

  if (unknownFields.length > 0) {
    const message = [
      "Os campos a seguir não podem ser alterados:",
      unknownFields.join(", "),
    ].join(" ");

    throw new ValidationError({
      message: `${message}.`,
      action: `Envie apenas ${updatableFields.slice(0, -1).join(", ")} e ${updatableFields.at(-1)}.`,
    });
  }

  const picked = {};
  for (const field of updatableFields) {
    if (Object.hasOwn(userInputValues, field)) {
      picked[field] = userInputValues[field];
    }
  }
  return picked;
}

async function setProfilePhoto(userId, profilePhoto, { actorUserId }) {
  return database.transaction(async (client) => {
    const { actor, target } = await lockActorAndTarget(client, {
      actorUserId,
      targetUserId: userId,
    });
    authorization.assertCanUpdateUser(actor, target, ["profile_photo"]);

    return runUpdateQuery(
      client,
      userId,
      profilePhoto?.url ?? null,
      profilePhoto?.publicId ?? null,
    );
  });

  async function runUpdateQuery(client, userId, photoUrl, photoPublicId) {
    const results = await client.query({
      text: `
        UPDATE
          users
        SET
          profile_photo_url = $2,
          profile_photo_public_id = $3,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, photoUrl, photoPublicId],
    });

    return results.rows[0];
  }
}

// Serializa o que muda o acesso das contas: duas operações ao mesmo tempo poderiam
// deixar o site sem Administrador geral, ou dar um perfil que está sendo excluído.
async function lockPermissionChanges(client) {
  await runSelectQuery(client);

  async function runSelectQuery(client) {
    await client.query({
      text: `
        SELECT
          pg_advisory_xact_lock(hashtext($1))
      ;`,
      values: ["permission-changes"],
    });
  }
}

// Quem altera uma conta e a conta alterada, relidos depois da trava: o perfil de acesso de um
// dos dois pode ter mudado desde o começo do pedido.
async function lockActorAndTarget(client, { actorUserId, targetUserId }) {
  await lockPermissionChanges(client);
  await runSelectQuery(client, targetUserId);

  return {
    actor: await findActor(client, actorUserId),
    target: await findOneById(targetUserId, client),
  };

  async function runSelectQuery(client, userId) {
    await client.query({
      text: `
        SELECT
          id
        FROM
          users
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [userId],
    });
  }
}

// Quem foi banido ou suspenso enquanto o pedido esperava a trava não altera nada.
async function findActor(client, actorUserId) {
  const actor = await findOneById(actorUserId, client);

  if (
    actor.banned_at ||
    (actor.timeout_until && new Date(actor.timeout_until) > new Date())
  ) {
    throw new ForbiddenError({
      message: "Sua conta está banida ou suspensa e não pode fazer alterações.",
      action: "Entre em contato com a administração do site.",
    });
  }

  return actor;
}

// Contas banidas ou suspensas não conseguem entrar: não contam.
async function hasOtherActiveAdmin(client, userId) {
  const otherAdmins = await runSelectQuery(client, userId);

  return otherAdmins.length > 0;

  async function runSelectQuery(client, userId) {
    const results = await client.query({
      text: `
        SELECT
          id
        FROM
          users
        WHERE
          id <> $1
          AND role_id = $2
          AND banned_at IS NULL
          AND (
            timeout_until IS NULL
            OR timeout_until <= NOW()
          )
          AND deleted_at IS NULL
        LIMIT
          1
      ;`,
      values: [userId, ADMIN_ROLE_ID],
    });

    return results.rows;
  }
}

// Quem bane ou suspende um Administrador geral é outro, ativo: o site nunca fica
// sem nenhum.
async function lockStatusChange(client, targetUserId, actorUserId) {
  const { actor, target } = await lockActorAndTarget(client, {
    actorUserId,
    targetUserId,
  });
  authorization.assertCanUpdateUser(actor, target, ["status"]);

  return { actor, target };
}

async function setBanStatus(username, isBanned, actorUserId) {
  if (typeof isBanned !== "boolean") {
    throw new ValidationError({
      message: "O status de banimento deve ser verdadeiro ou falso.",
      action: "Informe se o usuário deve ser banido ou desbanido.",
    });
  }

  const currentUser = await findOneByUsername(username);

  if (currentUser.id === actorUserId) {
    throw new ForbiddenError({
      message: "Não é permitido banir a própria conta administrativa.",
      action: "Selecione outro usuário para realizar esta operação.",
    });
  }

  return database.transaction(async (client) => {
    const { actor, target } = await lockStatusChange(
      client,
      currentUser.id,
      actorUserId,
    );

    if (Boolean(target.banned_at) === isBanned) {
      return target;
    }

    const updatedUser = await runUpdateQuery(client, currentUser.id, isBanned);

    await runInsertQuery(client, {
      user_id: target.id,
      actor_user_id: actor.id,
      action: isBanned ? "ban" : "unban",
      username: target.username,
      email: target.email,
      account_created_at: target.created_at,
      actor_username: actor.username,
      actor_email: actor.email,
      created_at: updatedUser.updated_at,
    });

    if (isBanned) {
      await session.expireAllByUserId(currentUser.id, client);
    }

    return updatedUser;
  });

  async function runUpdateQuery(client, userId, isBanned) {
    const results = await client.query({
      text: `
        UPDATE
          users
        SET
          banned_at = CASE
            WHEN $2 THEN now()
            ELSE NULL
          END,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, isBanned],
    });

    return results.rows[0];
  }

  async function runInsertQuery(client, banEvent) {
    await client.query({
      text: `
        INSERT INTO
          user_ban_events (
            user_id,
            actor_user_id,
            action,
            username,
            email,
            account_created_at,
            actor_username,
            actor_email,
            created_at
          )
        VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ;`,
      values: [
        banEvent.user_id,
        banEvent.actor_user_id,
        banEvent.action,
        banEvent.username,
        banEvent.email,
        banEvent.account_created_at,
        banEvent.actor_username,
        banEvent.actor_email,
        banEvent.created_at,
      ],
    });
  }
}

async function setTimeoutStatus(username, timeoutUntil, actorUserId) {
  const currentUser = await findOneByUsername(username);

  if (currentUser.id === actorUserId) {
    throw new ForbiddenError({
      message:
        "Não é permitido aplicar ou remover a suspensão da própria conta administrativa.",
      action: "Selecione outro usuário para realizar esta operação.",
    });
  }

  let normalizedTimeout = null;
  if (timeoutUntil !== null) {
    if (typeof timeoutUntil !== "string") {
      throw new ValidationError({
        message: "A data e hora da suspensão devem ser informadas como texto.",
        action: "Envie uma data e hora ISO 8601 futura.",
      });
    }

    normalizedTimeout = new Date(timeoutUntil);
    if (
      Number.isNaN(normalizedTimeout.getTime()) ||
      normalizedTimeout <= new Date()
    ) {
      throw new ValidationError({
        message: "A data e hora da suspensão devem ser válidas e futuras.",
        action: "Informe uma data e hora posteriores ao momento atual.",
      });
    }
  }

  return database.transaction(async (client) => {
    const { target } = await lockStatusChange(
      client,
      currentUser.id,
      actorUserId,
    );

    if (normalizedTimeout && target.banned_at) {
      throw new ForbiddenError({
        message: "Não é possível suspender uma conta que já está banida.",
        action: "Remova o banimento antes de aplicar uma suspensão temporária.",
      });
    }

    const updatedUser = await runUpdateQuery(
      client,
      currentUser.id,
      normalizedTimeout,
    );

    if (normalizedTimeout) {
      await session.expireAllByUserId(currentUser.id, client);
    }

    return updatedUser;
  });

  async function runUpdateQuery(client, userId, timeoutUntil) {
    const results = await client.query({
      text: `
        UPDATE
          users
        SET
          timeout_until = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, timeoutUntil],
    });

    return results.rows[0];
  }
}

async function setFeatures(userId, userFeatures) {
  const updatedUser = await runUpdateQuery(userId, userFeatures);

  return updatedUser;

  async function runUpdateQuery(userId, userFeatures) {
    const results = await database.query({
      text: `
        UPDATE
          users
        SET
          features = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, userFeatures],
    });

    return results.rows[0];
  }
}

async function addFeatures(userId, userFeatures) {
  const updatedUser = await runUpdateQuery(userId, userFeatures);

  return updatedUser;

  async function runUpdateQuery(userId, userFeatures) {
    const results = await database.query({
      text: `
        UPDATE
          users
        SET
          features = array_cat(features, $2),
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, userFeatures],
    });

    return results.rows[0];
  }
}

const USERNAME_IN_USE = {
  message: "O nome de usuário informado já está sendo utilizado.",
  action: "Utilize outro nome de usuário para realizar esta operação.",
};
const EMAIL_IN_USE = {
  message: "O e-mail informado já está sendo utilizado.",
  action: "Utilize outro e-mail para realizar esta operação.",
};

function toUniqueViolationError(constraint) {
  return new ValidationError(
    constraint?.includes("email") ? EMAIL_IN_USE : USERNAME_IN_USE,
  );
}

async function validateUniqueUsername(username) {
  const usersFound = await runSelectQuery(username);

  if (usersFound.length > 0) {
    throw new ValidationError(USERNAME_IN_USE);
  }

  async function runSelectQuery(username) {
    const results = await database.query({
      text: `
        SELECT
          username
        FROM
          users
        WHERE
          LOWER(username) = LOWER($1)
        LIMIT
          1
      ;`,
      values: [username],
    });

    return results.rows;
  }
}

async function validatePositionName(positionName) {
  if (typeof positionName !== "string" || !positionName.trim()) {
    throw new ValidationError({
      message: "O cargo deve ser informado como texto.",
      action: "Selecione um cargo cadastrado no sistema.",
    });
  }

  const positionFound = await runSelectQuery(positionName.trim());

  return positionFound.name;

  async function runSelectQuery(name) {
    const results = await database.query({
      text: `
        SELECT
          name
        FROM
          positions
        WHERE
          LOWER(name) = LOWER($1)
          AND deleted_at IS NULL
        LIMIT
          1
      ;`,
      values: [name],
    });

    if (results.rowCount === 0) {
      throw new ValidationError({
        message: "O cargo informado não existe ou está inativo.",
        action: "Selecione um cargo ativo na lista de cargos cadastrados.",
      });
    }

    return results.rows[0];
  }
}

function normalizeName(name) {
  if (typeof name !== "string") {
    throw new ValidationError({
      message: "O nome deve ser informado como texto.",
      action: "Informe um nome com até 150 caracteres.",
    });
  }
  const normalizedName = name.trim();
  if (!normalizedName || normalizedName.length > 150) {
    throw new ValidationError({
      message: "O nome deve ter entre 1 e 150 caracteres.",
      action: "Informe um nome válido com até 150 caracteres.",
    });
  }
  return normalizedName;
}

function validateUsernameFormat(username) {
  const error = validateUsername(username);
  if (error) {
    throw new ValidationError(error);
  }
}

function validateEmailFormat(email) {
  const error = validateEmail(email);
  if (error) {
    throw new ValidationError(error);
  }
}

function validatePasswordFormat(password) {
  const error = validatePassword(password);
  if (error) {
    throw new ValidationError(error);
  }
}

async function validateUniqueEmail(email) {
  const usersFound = await runSelectQuery(email);

  if (usersFound.length > 0) {
    throw new ValidationError(EMAIL_IN_USE);
  }

  async function runSelectQuery(email) {
    const results = await database.query({
      text: `
        SELECT
          email
        FROM
          users
        WHERE
          LOWER(email) = LOWER($1)
        LIMIT
          1
      ;`,
      values: [email],
    });

    return results.rows;
  }
}

async function validateNewEmail(email) {
  validateEmailFormat(email);
  await validateUniqueEmail(email.trim());
}

async function setPassword(userId, newPassword, client = database) {
  validatePasswordFormat(newPassword);
  const hashedPassword = await password.hash(newPassword);

  const updatedUser = await runUpdateQuery(client, userId, hashedPassword);

  return updatedUser;

  async function runUpdateQuery(client, userId, hashedPassword) {
    const results = await client.query({
      text: `
        UPDATE
          users
        SET
          password = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [userId, hashedPassword],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O usuário informado não foi encontrado no sistema.",
        action: "Verifique os dados informados e tente novamente.",
      });
    }

    return results.rows[0];
  }
}

async function hashPasswordInObject(userInputValues) {
  const hashedPassword = await password.hash(userInputValues.password);
  userInputValues.password = hashedPassword;
}

const user = {
  lockPermissionChanges,
  findActor,
  findChangedFields,
  create,
  validateNewUser,
  validateNewEmail,
  toUniqueViolationError,
  setPassword,
  list,
  findOneById,
  findOneByUsername,
  findOneByEmail,
  update,
  setBanStatus,
  setTimeoutStatus,
  setProfilePhoto,
  setFeatures,
  addFeatures,
};

export default user;
