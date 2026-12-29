import { ForbiddenError, InternalServerError } from "@/infra/errors.js";
import { adminSections } from "@/configs/admin.js";
import {
  ADMIN_LEVEL,
  DEFAULT_LEVEL,
  DEFAULT_ROLE_ID,
} from "@/configs/features.js";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.js";

const CHARACTER_FEATURES = [
  "create:character",
  "read:character",
  "update:character",
  "delete:character",
];

function can(user, feature, resource) {
  validateUser(user);
  validateFeature(feature);

  let authorized = user.features.includes(feature);

  if (feature === "update:user" && resource) {
    authorized = false;

    if (user.id === resource.id || can(user, "update:user:others")) {
      authorized = true;
    }
  }

  if (feature === "update:certificate" && resource) {
    authorized =
      user.features.includes("update:certificate:others") ||
      (user.features.includes("update:certificate") &&
        user.id === resource.user_id);
  }

  // Personagens são sempre do dono: sem `resource` vale só a feature (rota);
  // com `resource`, o personagem também precisa ser do usuário.
  if (CHARACTER_FEATURES.includes(feature) && resource) {
    authorized =
      user.features.includes(feature) &&
      Boolean(user.id) &&
      user.id === resource.user_id;
  }

  return authorized;
}

// Trocar o e-mail ou a senha de outra conta equivale a poder entrar nela. Só
// pode quem já tem todas as permissões privilegiadas do alvo.
function canChangeCredentials(user, target) {
  return (
    user.id === target.id ||
    findMissingFeatures(user, target.privileged_features ?? []).length === 0
  );
}

function getLevel(user) {
  return user.role?.level ?? DEFAULT_LEVEL;
}

// O Administrador geral não tem ninguém acima: por isso alcança outro igual.
export function outranks(user, level) {
  const userLevel = getLevel(user);
  return userLevel > level || userLevel === ADMIN_LEVEL;
}

// Ninguém dá o que não tem. O Administrador geral pode dar todas, mesmo que uma
// migration esqueça de incluir a feature nova no perfil de acesso dele.
export function findMissingFeatures(user, names) {
  return getLevel(user) === ADMIN_LEVEL
    ? []
    : names.filter((name) => !user.features.includes(name));
}

export function canManageUser(user, target) {
  return user.id === target.id || outranks(user, getLevel(target));
}

export function canEditUserBasics(user, target) {
  return (
    canManageUser(user, target) ||
    (Boolean(user.role?.can_edit_same_level) &&
      getLevel(user) === getLevel(target))
  );
}

// Toda conta ativada já recebe o perfil de acesso Usuário: dá-lo não aumenta o acesso.
export function canGrantRole(user, role) {
  return (
    outranks(user, role.level) &&
    (role.id === DEFAULT_ROLE_ID ||
      findMissingFeatures(user, role.features).length === 0)
  );
}

const BASIC_FIELDS = ["name", "username", "password", "profile_photo"];

// `fields`: o que muda na conta. Vale para toda alteração de uma conta por outra.
function assertCanUpdateUser(user, target, fields) {
  if (!canEditUserBasics(user, target)) {
    throw new ForbiddenError({
      message:
        "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
      action:
        "Peça a alteração a alguém com um perfil de acesso de nível maior.",
    });
  }

  if (
    !canManageUser(user, target) &&
    fields.some((field) => !BASIC_FIELDS.includes(field))
  ) {
    throw new ForbiddenError({
      message:
        "Em contas do mesmo nível, você só pode alterar o nome, o nome de usuário, a foto e a senha.",
      action:
        "Peça a alteração a alguém com um perfil de acesso de nível maior.",
    });
  }

  if (
    (fields.includes("email") || fields.includes("password")) &&
    !canChangeCredentials(user, target)
  ) {
    throw new ForbiddenError({
      message:
        "Você não pode alterar o e-mail ou a senha de um usuário com permissões que você não possui.",
      action: "Peça a alteração a um administrador com essas permissões.",
    });
  }
}

function assertCanGrantFeatures(user, names) {
  const missingFeatures = findMissingFeatures(user, names);

  if (missingFeatures.length) {
    throw new ForbiddenError({
      message: `Você não pode dar features que não possui: ${missingFeatures.join(", ")}.`,
      action: "Retire essas features ou peça a alteração a quem as possui.",
    });
  }
}

export function hasAdminAccess(user) {
  return Boolean(user?.privileged_features?.length);
}

export function hasAdminSectionAccess(user, sectionId) {
  const section = adminSections.find((item) => item.id === sectionId);
  return Boolean(
    section?.requiredFeatures.some((name) => user?.features?.includes(name)),
  );
}

export function getAvailableAdminSections(user) {
  return adminSections.filter((section) =>
    hasAdminSectionAccess(user, section.id),
  );
}

// Campos devolvidos por nome de leitura (que nem sempre é uma feature do
// catálogo, como `read:role`), quando não há regra de dono nem objeto
// aninhado (esses casos ficam explícitos em `filterOutput`).
const OUTPUT_FIELDS = {
  "read:real_estate_property": [
    "id",
    "year",
    "physical_property_id",
    "physical_registration",
    "ctm",
    "ctm_count",
    "grouping",
    "property_block",
    "property_lots",
    "land_area",
    "built_area",
    "property_neighborhood",
    "owner_name",
    "promissory_buyer",
    "land_sector",
    "property_street",
    "property_number",
    "property_complement",
    "construction_type",
    "ideal_fraction",
    "points",
    "annual",
    "created_at",
    "updated_at",
  ],
  "read:certificate": [
    "id",
    "user_id",
    "issuer_name",
    "issuer_position",
    "protocol_number",
    "protocol_year",
    "applicant_name",
    "year",
    "purpose",
    "physical_property_id",
    "physical_registration",
    "owner_name",
    "owner_rg",
    "promissory_buyer",
    "property_street",
    "property_number",
    "property_neighborhood",
    "property_block",
    "property_lots",
    "property_complement",
    "land_area",
    "built_area",
    "land_value",
    "building_value",
    "total_value",
    "observations",
    "validity_days",
    "is_updated",
    "created_at",
    "updated_at",
  ],
  "read:position": ["id", "name", "created_at", "updated_at"],
  "read:role": [
    "id",
    "name",
    "description",
    "features",
    "level",
    "can_edit_same_level",
    "users_count",
    "created_at",
    "updated_at",
  ],
  "read:activation_token": [
    "id",
    "user_id",
    "created_at",
    "updated_at",
    "expires_at",
    "used_at",
  ],
  "read:migration": ["path", "name", "timestamp"],
  "update:pocket_collection": ["id", "collected", "collected_at"],
  "read:position:options": ["name"],
  "create:usage_event": ["kind", "slug"],
  "create:usage_character": ["recorded"],
  "create:login_code": ["login_code_id", "expires_at"],
  "create:password_reset": ["message"],
  "read:password_reset": ["expires_at"],
  "update:password_reset": ["used_at"],
  "update:email_change": ["confirmed"],
  "read:feature": [
    "id",
    "name",
    "label",
    "group_name",
    "description",
    "is_self_removable",
    "is_privileged",
  ],
  "read:certificate:calculation": [
    "year",
    "physical_property_id",
    "physical_registration",
    "owner_name",
    "promissory_buyer",
    "property_street",
    "property_number",
    "property_neighborhood",
    "property_block",
    "property_lots",
    "property_complement",
    "owner_rg",
    "land_area",
    "built_area",
    "land_value",
    "building_value",
    "total_value",
  ],
  // Cada etapa da importação devolve só alguns destes campos.
  "read:real_estate_property:import": [
    "id",
    "received",
    "duplicate",
    "importedCount",
    "cancelled",
  ],
  "read:markdown_quota": [
    "month",
    "limit_bytes",
    "used_bytes",
    "remaining_bytes",
    "files_count",
    "max_file_bytes",
    "available_file_bytes",
    "is_available",
    "resets_at",
    "extensions",
  ],
  "read:assessed_value": [
    "id",
    "year",
    "decree",
    ...NUMERIC_FIELDS,
    "created_at",
    "updated_at",
  ],
};

const POCKET_SET_FIELDS = [
  "id",
  "name",
  "card_total",
  "collected_count",
  "release_date",
  "boosters",
];
const POCKET_CARD_FIELDS = [
  "id",
  "set_id",
  "local_id",
  "name",
  "image",
  "rarity",
  "boosters",
  "collected",
  "collected_at",
];
const BAN_EVENT_FIELDS = [
  "id",
  "user_id",
  "actor_user_id",
  "action",
  "username",
  "email",
  "account_created_at",
  "actor_username",
  "actor_email",
  "created_at",
  "is_currently_banned",
  "current_banned_at",
];
// Só as listagens que têm esses filtros devolvem `years` e `latest_exercise`.
const PAGE_FIELDS = ["total", "page", "years", "latest_exercise"];
const BAN_SUMMARY_FIELDS = ["bans", "unbans", "currently_banned"];
const MTG_CARD_FIELDS = [
  "id",
  "oracleId",
  "name",
  "typeLine",
  "flavorText",
  "thumbnailImage",
  "expandedImage",
  "scryfallUri",
  "language",
  "slotId",
];
const MONTH_FIELDS = ["month", "total"];
const USAGE_ITEM_FIELDS = ["kind", "slug", "total"];

function pick(resource, fields) {
  return Array.isArray(resource)
    ? resource.map((item) => pick(item, fields))
    : Object.fromEntries(fields.map((field) => [field, resource[field]]));
}

// Cargo e foto só aparecem quando preenchidos.
function optionalUserFields({ position, profile_photo_url }) {
  return {
    ...(position && position !== "Não informado" ? { position } : {}),
    ...(profile_photo_url ? { profile_photo_url } : {}),
  };
}

function filterOutput(user, feature, resource) {
  validateUser(user);
  validateFeature(feature);
  validateResource(resource);

  // Página de uma listagem (`lib/server/find-page.js`).
  if (Array.isArray(resource.records)) {
    return {
      ...pick(resource, PAGE_FIELDS),
      ...(resource.summary
        ? { summary: pick(resource.summary, BAN_SUMMARY_FIELDS) }
        : {}),
      records: filterOutput(user, feature, resource.records),
    };
  }

  if (Object.hasOwn(OUTPUT_FIELDS, feature)) {
    return pick(resource, OUTPUT_FIELDS[feature]);
  }

  if (feature === "read:user") {
    return {
      ...pick(resource, ["id", "username", "name", "created_at", "updated_at"]),
      ...optionalUserFields(resource),
      // A resposta é pública: as permissões só aparecem para o próprio usuário.
      ...(user.id && user.id === resource.id
        ? { features: resource.features }
        : {}),
    };
  }

  if (feature === "read:user:others") {
    const filterUser = (userObject) => ({
      ...pick(userObject, [
        "id",
        "username",
        "name",
        "email",
        "features",
        "standalone_features",
        "role",
        "banned_at",
        "timeout_until",
        "created_at",
        "updated_at",
      ]),
      ...optionalUserFields(userObject),
      privileged_features: userObject.privileged_features ?? [],
    });

    return Array.isArray(resource)
      ? resource.map(filterUser)
      : filterUser(resource);
  }

  if (feature === "read:user:self" && user.id === resource.id) {
    return {
      ...pick(resource, [
        "id",
        "username",
        "name",
        "email",
        "features",
        "role",
        "created_at",
        "updated_at",
      ]),
      ...optionalUserFields(resource),
      privileged_features: resource.privileged_features ?? [],
    };
  }

  if (feature === "read:session" && user.id === resource.user_id) {
    return pick(resource, [
      "id",
      "user_id",
      "expires_at",
      "created_at",
      "updated_at",
    ]);
  }

  if (feature === "read:audit") {
    const filterEvent = (event) =>
      pick(
        event,
        "name" in event && "run_on" in event
          ? ["id", "name", "run_on"]
          : BAN_EVENT_FIELDS,
      );

    return Array.isArray(resource)
      ? resource.map(filterEvent)
      : filterEvent(resource);
  }

  if (feature === "read:pocket_collection") {
    if (resource.cards) {
      return {
        set: pick(resource.set, POCKET_SET_FIELDS),
        cards: pick(resource.cards, POCKET_CARD_FIELDS),
      };
    }

    return pick(resource, POCKET_SET_FIELDS);
  }

  if (feature === "read:character") {
    const filterCharacter = (item) => ({
      id: item.id,
      name: item.name,
      schema_version: item.schema_version,
      summary: item.summary ?? item.content?.summary ?? null,
      ...(item.content ? { content: item.content } : {}),
      created_at: item.created_at,
      updated_at: item.updated_at,
    });

    return resource.characters
      ? {
          characters: resource.characters.map(filterCharacter),
          limit: resource.limit,
        }
      : filterCharacter(resource);
  }

  if (feature === "read:mtg_adventure") {
    return { cards: pick(resource.cards, MTG_CARD_FIELDS) };
  }

  if (feature === "create:markdown_ticket") {
    return {
      ...pick(resource, ["ticket", "expires_at", "max_bytes"]),
      quota: filterOutput(user, "read:markdown_quota", resource.quota),
    };
  }

  if (feature === "read:usage") {
    const filterMonthly = (item) => ({
      ...pick(item, ["current_month", "period_total"]),
      by_month: pick(item.by_month, MONTH_FIELDS),
    });

    return {
      ...pick(resource, ["period_days", "kind", "slug", "total"]),
      by_item: pick(resource.by_item, USAGE_ITEM_FIELDS),
      by_day: pick(resource.by_day, ["day", "total"]),
      usage_by_month: pick(resource.usage_by_month, MONTH_FIELDS),
      certificates: filterMonthly(resource.certificates),
      users: pick(resource.users, ["total", "new_in_period"]),
      pocket: pick(resource.pocket, ["cards_total", "users_total"]),
      characters: filterMonthly(resource.characters),
    };
  }

  if (feature === "read:usage_summary") {
    return {
      ...pick(resource, [
        "generated_at",
        "users_total",
        "pocket_cards_total",
        "characters_total",
      ]),
      certificates: {
        current_month: resource.certificates.current_month,
        by_month: pick(resource.certificates.by_month, MONTH_FIELDS),
      },
      top_usage: {
        period_days: resource.top_usage.period_days,
        items: pick(resource.top_usage.items, USAGE_ITEM_FIELDS),
      },
    };
  }

  if (feature === "read:status") {
    const output = {
      updated_at: resource.updated_at,
      dependencies: {
        database: {
          max_connections: resource.dependencies.database.max_connections,
          opened_connections: resource.dependencies.database.opened_connections,
        },
      },
    };

    if (can(user, "read:status:all")) {
      output.dependencies.database.version =
        resource.dependencies.database.version;
    }

    return output;
  }
}

function validateUser(user) {
  if (!user || !user.features) {
    throw new InternalServerError({
      cause: "É necessário fornecer `user` no model `authorization`.",
    });
  }
}

function validateFeature(feature) {
  if (typeof feature !== "string" || !feature.trim()) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer uma `feature` válida no model `authorization`.",
    });
  }
}

function validateResource(resource) {
  if (!resource) {
    throw new InternalServerError({
      cause: "É necessário fornecer `resource` no model `authorization`.",
    });
  }
}

const authorization = {
  can,
  assertCanUpdateUser,
  assertCanGrantFeatures,
  outranks,
  findMissingFeatures,
  canManageUser,
  canEditUserBasics,
  canGrantRole,
  filterOutput,
  hasAdminAccess,
  hasAdminSectionAccess,
  getAvailableAdminSections,
};

export default authorization;
