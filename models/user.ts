import database, { type DatabaseClient } from "@/infra/database.ts";
import findPage, { type PageQuery } from "@/lib/server/find-page.ts";
import password from "@/models/password.ts";
import session from "@/models/session.ts";
import {
  ConflictError,
  ForbiddenError,
  ValidationError,
  NotFoundError,
} from "@/infra/errors.ts";
import {
  isUuid,
  translateUniqueViolation,
} from "@/lib/server/record-helpers.ts";
import { ADMIN_ROLE_ID } from "@/configs/features.ts";
import authorization from "@/models/authorization.ts";
import type { BanEventRow } from "@/models/audit.ts";
import feature, { type FeatureRow } from "@/models/feature.ts";
import type { Role } from "@/models/role.ts";
import {
  validateUsername,
  validateEmail,
  validatePassword,
} from "@/lib/shared/user-validation.ts";

// Uma linha da tabela `users`. `features` tem só as avulsas.
export type UserRow = {
  id: string;
  username: string;
  name: string;
  position: string;
  email: string;
  password: string;
  features: string[];
  role_id: string | null;
  profile_photo_url: string | null;
  profile_photo_public_id: string | null;
  banned_at: Date | null;
  timeout_until: Date | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export type UserRole = Pick<
  Role,
  "id" | "name" | "features" | "level" | "can_edit_same_level"
>;

// A conta como as consultas `findOne...` devolvem: `features` já soma as do perfil de acesso.
export type User = UserRow & {
  standalone_features: string[];
  role: UserRole | null;
  privileged_features: string[];
};

export type AnonymousUser = { id?: undefined; features: string[] };

// Os campos chegam da API sem conferência: valem depois das funções `validate...`.
export type UserInput = Partial<Record<string, unknown>>;

type NewUserValues = Pick<
  UserRow,
  "username" | "name" | "email" | "password" | "features"
> &
  Partial<
    Pick<UserRow, "id" | "profile_photo_url" | "profile_photo_public_id">
  >;

// Confere os dados de um cadastro sem gravar nada. Separado de `create` para a
// API recusar dados inválidos antes de enviar a foto ao Cloudinary.
async function validateNewUser(userInputValues: UserInput) {
  validateUsernameFormat(userInputValues.username);
  validateEmailFormat(userInputValues.email);
  validatePasswordFormat(userInputValues.password);
  normalizeName(userInputValues.name ?? userInputValues.username);
  await validateUniqueUsername(userInputValues.username.trim());
  await validateUniqueEmail(userInputValues.email.trim());
}

async function create(inputValues: UserInput) {
  await validateNewUser(inputValues);
  // `validateNewUser` já recusou o que não é texto.
  const userInputValues = inputValues as NewUserValues;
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

  async function runInsertQuery(userInputValues: NewUserValues) {
    const results = await database.query<UserRow>({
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

    return results.rows[0]!;
  }

  function injectDefaultFeaturesInObject(userInputValues: NewUserValues) {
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
async function findOneBy(
  condition: string,
  value: unknown,
  notFoundError: { message: string; action: string },
  client: DatabaseClient = database,
) {
  const userFound = await runSelectQuery(client, condition, value);

  return userFound;

  async function runSelectQuery(
    client: DatabaseClient,
    condition: string,
    value: unknown,
  ) {
    const results = await client.query<User>({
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

    return results.rows[0]!;
  }
}

async function findOneById(id: string, client: DatabaseClient = database) {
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

async function findOneByUsername(username: unknown) {
  return findOneBy("LOWER(users.username) = LOWER($1)", username, {
    message: "O nome de usuário informado não foi encontrado no sistema.",
    action:
      "Verifique se digitou o nome de usuário corretamente e tente novamente.",
  });
}

async function findOneByEmail(email: string) {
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

// Uma página das contas, em ordem alfabética. `query`: page, page_size, search, sort e
// direction.
async function list(query?: PageQuery) {
  return findPage<
    Omit<
      User,
      | "password"
      | "position"
      | "role_id"
      | "deleted_at"
      | "profile_photo_public_id"
    >
  >({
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
  username: string,
  userInputValues: UserInput,
  {
    allowFeatures = false,
    allowPosition = false,
    actorUserId,
  }: {
    allowFeatures?: boolean;
    allowPosition?: boolean;
    actorUserId: string;
  },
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
    const newUsername = allowedInputValues.username.trim();
    allowedInputValues.username = newUsername;
    if (currentUser.username.toLowerCase() !== newUsername.toLowerCase()) {
      await validateUniqueUsername(newUsername);
    }
  }

  if ("email" in allowedInputValues) {
    validateEmailFormat(allowedInputValues.email);
    const newEmail = allowedInputValues.email.trim();
    allowedInputValues.email = newEmail;
    if (currentUser.email.toLowerCase() !== newEmail.toLowerCase()) {
      await validateUniqueEmail(newEmail);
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

  // Os dois já foram conferidos acima.
  const { features: newFeatures, role_id: newRoleId } = allowedInputValues as {
    features?: string[];
    role_id?: string | null;
  };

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
          newFeatures,
          newRoleId,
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
  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    newValues: UserInput,
  ) {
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

    return results.rows[0]!;
  }
}

// Um campo reenviado com o valor atual não conta como mudança.
function findChangedFields(target: User, newValues: UserInput) {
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
    const newValue = newValues[field];
    const currentValue = target[field as keyof User];
    return typeof newValue === "string"
      ? newValue.trim() !== currentValue
      : newValue !== currentValue;
  });
}

function toSortedText(names: unknown) {
  return JSON.stringify(isTextList(names) ? [...names].sort() : names);
}

function isTextList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

// `newFeatures` e `newRoleId` ficam `undefined` quando não foram enviados.
async function validatePermissionsChange(
  client: DatabaseClient,
  {
    actor,
    target,
    currentUser,
    newFeatures,
    newRoleId,
  }: {
    actor: User;
    target: User;
    currentUser: User;
    newFeatures?: string[];
    newRoleId?: string | null;
  },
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
    assertCanGrantRole(actor, nextRole as RoleFound);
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

type RoleFound = Pick<Role, "id" | "name" | "features" | "level">;

// Sem cargo, só a lista de features existe.
async function findRole(
  client: DatabaseClient,
  roleId: string | null,
): Promise<Partial<RoleFound> & Pick<RoleFound, "features">> {
  if (!roleId) {
    return { features: [] };
  }

  const roleFound = await runSelectQuery(client, roleId);

  return roleFound;

  async function runSelectQuery(client: DatabaseClient, roleId: string) {
    const results = await client.query<RoleFound>({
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

    return results.rows[0]!;
  }
}

function assertCanGrantRole(actor: User, role: RoleFound) {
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
async function assertSelfRemovable(
  client: DatabaseClient,
  removedFeatures: string[],
) {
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

  async function runSelectQuery(client: DatabaseClient, names: string[]) {
    const results = await client.query<
      Pick<FeatureRow, "name" | "is_self_removable">
    >({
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
  userInputValues: UserInput,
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

  const picked: UserInput = {};
  for (const field of updatableFields) {
    if (Object.hasOwn(userInputValues, field)) {
      picked[field] = userInputValues[field];
    }
  }
  return picked;
}

async function setProfilePhoto(
  userId: string,
  profilePhoto: { url: string; publicId: string | null } | null,
  { actorUserId }: { actorUserId: string },
) {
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

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    photoUrl: string | null,
    photoPublicId: string | null,
  ) {
    const results = await client.query<UserRow>({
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

    return results.rows[0]!;
  }
}

// Serializa o que muda o acesso das contas: duas operações ao mesmo tempo poderiam
// deixar o site sem Administrador geral, ou dar um perfil que está sendo excluído.
async function lockPermissionChanges(client: DatabaseClient) {
  await runSelectQuery(client);

  async function runSelectQuery(client: DatabaseClient) {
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
async function lockActorAndTarget(
  client: DatabaseClient,
  { actorUserId, targetUserId }: { actorUserId: string; targetUserId: string },
) {
  await lockPermissionChanges(client);
  await runSelectQuery(client, targetUserId);

  return {
    actor: await findActor(client, actorUserId),
    target: await findOneById(targetUserId, client),
  };

  async function runSelectQuery(client: DatabaseClient, userId: string) {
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
async function findActor(client: DatabaseClient, actorUserId: string) {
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
async function hasOtherActiveAdmin(client: DatabaseClient, userId: string) {
  const otherAdmins = await runSelectQuery(client, userId);

  return otherAdmins.length > 0;

  async function runSelectQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<{ id: string }>({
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
async function lockStatusChange(
  client: DatabaseClient,
  targetUserId: string,
  actorUserId: string,
) {
  const { actor, target } = await lockActorAndTarget(client, {
    actorUserId,
    targetUserId,
  });
  authorization.assertCanUpdateUser(actor, target, ["status"]);

  return { actor, target };
}

async function setBanStatus(
  username: unknown,
  isBanned: boolean,
  actorUserId: string,
) {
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

  return database.transaction<UserRow>(async (client) => {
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

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    isBanned: boolean,
  ) {
    const results = await client.query<UserRow>({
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

    return results.rows[0]!;
  }

  async function runInsertQuery(
    client: DatabaseClient,
    banEvent: Omit<BanEventRow, "id">,
  ) {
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

async function setTimeoutStatus(
  username: unknown,
  timeoutUntil: unknown,
  actorUserId: string,
) {
  const currentUser = await findOneByUsername(username);

  if (currentUser.id === actorUserId) {
    throw new ForbiddenError({
      message:
        "Não é permitido aplicar ou remover a suspensão da própria conta administrativa.",
      action: "Selecione outro usuário para realizar esta operação.",
    });
  }

  let normalizedTimeout: Date | null = null;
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

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    timeoutUntil: Date | null,
  ) {
    const results = await client.query<UserRow>({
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

    return results.rows[0]!;
  }
}

async function setFeatures(userId: string, userFeatures: string[]) {
  const updatedUser = await runUpdateQuery(userId, userFeatures);

  return updatedUser;

  async function runUpdateQuery(userId: string, userFeatures: string[]) {
    const results = await database.query<UserRow>({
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

    return results.rows[0]!;
  }
}

async function addFeatures(userId: string, userFeatures: string[]) {
  const updatedUser = await runUpdateQuery(userId, userFeatures);

  return updatedUser;

  async function runUpdateQuery(userId: string, userFeatures: string[]) {
    const results = await database.query<UserRow>({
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

    return results.rows[0]!;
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

function toUniqueViolationError(constraint?: string) {
  return new ValidationError(
    constraint?.includes("email") ? EMAIL_IN_USE : USERNAME_IN_USE,
  );
}

async function validateUniqueUsername(username: string) {
  const usersFound = await runSelectQuery(username);

  if (usersFound.length > 0) {
    throw new ValidationError(USERNAME_IN_USE);
  }

  async function runSelectQuery(username: string) {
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

async function validatePositionName(positionName: unknown) {
  if (typeof positionName !== "string" || !positionName.trim()) {
    throw new ValidationError({
      message: "O cargo deve ser informado como texto.",
      action: "Selecione um cargo cadastrado no sistema.",
    });
  }

  const positionFound = await runSelectQuery(positionName.trim());

  return positionFound.name;

  async function runSelectQuery(name: string) {
    const results = await database.query<{ name: string }>({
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

    return results.rows[0]!;
  }
}

function normalizeName(name: unknown) {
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

function validateUsernameFormat(username: unknown): asserts username is string {
  const error = validateUsername(username);
  if (error) {
    throw new ValidationError(error);
  }
}

function validateEmailFormat(email: unknown): asserts email is string {
  const error = validateEmail(email);
  if (error) {
    throw new ValidationError(error);
  }
}

function validatePasswordFormat(password: unknown): asserts password is string {
  const error = validatePassword(password);
  if (error) {
    throw new ValidationError(error);
  }
}

async function validateUniqueEmail(email: string) {
  const usersFound = await runSelectQuery(email);

  if (usersFound.length > 0) {
    throw new ValidationError(EMAIL_IN_USE);
  }

  async function runSelectQuery(email: string) {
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

async function validateNewEmail(email: unknown) {
  validateEmailFormat(email);
  await validateUniqueEmail(email.trim());
}

async function setPassword(
  userId: string,
  newPassword: unknown,
  client: DatabaseClient = database,
) {
  validatePasswordFormat(newPassword);
  const hashedPassword = await password.hash(newPassword);

  const updatedUser = await runUpdateQuery(client, userId, hashedPassword);

  return updatedUser;

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    hashedPassword: string,
  ) {
    const results = await client.query<UserRow>({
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

    return results.rows[0]!;
  }
}

async function hashPasswordInObject(userInputValues: UserInput) {
  const hashedPassword = await password.hash(
    userInputValues.password as string,
  );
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
