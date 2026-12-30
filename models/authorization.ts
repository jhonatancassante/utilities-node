import { ForbiddenError, InternalServerError } from "@/infra/errors.ts";
import { adminSections } from "@/configs/admin.ts";
import {
  ADMIN_LEVEL,
  DEFAULT_LEVEL,
  DEFAULT_ROLE_ID,
  type Feature,
} from "@/configs/features.ts";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.ts";
import type { MarkdownQuota } from "@/models/markitdown.ts";
import type { Session } from "@/models/session.ts";
import type { ServicesSummary, StatusSummary } from "@/models/status.ts";
import type { UsageDetail, UsageSummary } from "@/models/usage.ts";
import type { User, UserRole } from "@/models/user.ts";

// O que as regras leem de uma conta: servem a `User` e a conta que a API devolve
// às telas. `role` é obrigatório para barrar uma linha crua de `users`, em que as
// features do perfil de acesso não estão somadas.
export type PermissionUser = Pick<User, "id" | "features"> & {
  role: Pick<UserRole, "level" | "can_edit_same_level"> | null;
  privileged_features?: string[];
};

const CHARACTER_FEATURES: Feature[] = [
  "create:character",
  "read:character",
  "update:character",
  "delete:character",
];

function can(
  user: { id?: string; features: string[] },
  feature: Feature,
  resource?: { id?: string; user_id?: string | null },
): boolean {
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
function canChangeCredentials(user: PermissionUser, target: PermissionUser) {
  return (
    user.id === target.id ||
    findMissingFeatures(user, target.privileged_features ?? []).length === 0
  );
}

function getLevel(user: PermissionUser) {
  return user.role?.level ?? DEFAULT_LEVEL;
}

// O Administrador geral não tem ninguém acima: por isso alcança outro igual.
export function outranks(user: PermissionUser, level: number) {
  const userLevel = getLevel(user);
  return userLevel > level || userLevel === ADMIN_LEVEL;
}

// Ninguém dá o que não tem. O Administrador geral pode dar todas, mesmo que uma
// migration esqueça de incluir a feature nova no perfil de acesso dele.
export function findMissingFeatures(user: PermissionUser, names: string[]) {
  return getLevel(user) === ADMIN_LEVEL
    ? []
    : names.filter((name) => !user.features.includes(name));
}

export function canManageUser(user: PermissionUser, target: PermissionUser) {
  return user.id === target.id || outranks(user, getLevel(target));
}

export function canEditUserBasics(
  user: PermissionUser,
  target: PermissionUser,
) {
  return (
    canManageUser(user, target) ||
    (Boolean(user.role?.can_edit_same_level) &&
      getLevel(user) === getLevel(target))
  );
}

// Toda conta ativada já recebe o perfil de acesso Usuário: dá-lo não aumenta o acesso.
export function canGrantRole(
  user: PermissionUser,
  role: Pick<UserRole, "id" | "level" | "features">,
) {
  return (
    outranks(user, role.level) &&
    (role.id === DEFAULT_ROLE_ID ||
      findMissingFeatures(user, role.features).length === 0)
  );
}

const BASIC_FIELDS = ["name", "username", "password", "profile_photo"];

// `fields`: o que muda na conta. Vale para toda alteração de uma conta por outra.
function assertCanUpdateUser(
  user: PermissionUser,
  target: PermissionUser,
  fields: string[],
) {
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

function assertCanGrantFeatures(user: PermissionUser, names: string[]) {
  const missingFeatures = findMissingFeatures(user, names);

  if (missingFeatures.length) {
    throw new ForbiddenError({
      message: `Você não pode dar features que não possui: ${missingFeatures.join(", ")}.`,
      action: "Retire essas features ou peça a alteração a quem as possui.",
    });
  }
}

export function hasAdminAccess(
  user?: { privileged_features?: string[] } | null,
) {
  return Boolean(user?.privileged_features?.length);
}

export function hasAdminSectionAccess(
  user: { features: string[] } | null | undefined,
  sectionId: string,
) {
  const section = adminSections.find((item) => item.id === sectionId);
  return Boolean(
    section?.requiredFeatures.some((name) => user?.features?.includes(name)),
  );
}

export function getAvailableAdminSections(
  user: { features: string[] } | null | undefined,
) {
  return adminSections.filter((section) =>
    hasAdminSectionAccess(user, section.id),
  );
}

// O que pode sair pela API: uma feature do catálogo ou um nome só de saída.
type OutputName =
  | Feature
  | "create:login_code"
  | "create:markdown_ticket"
  | "create:usage_character"
  | "create:usage_event"
  | "read:certificate:calculation"
  | "read:markdown_quota"
  | "read:mtg_adventure"
  | "read:password_reset"
  | "read:position:options"
  | "read:real_estate_property:import"
  | "read:role"
  | "read:status:services"
  | "read:usage_summary"
  | "update:email_change";

type Resource = Record<string, unknown>;

// Um personagem da lista vem com `summary`; o aberto, com `content`.
type CharacterOutput = {
  id: string;
  name: string;
  schema_version: number;
  summary?: object | null;
  content?: { summary?: object | null };
  created_at: Date;
  updated_at: Date;
};

// Campos devolvidos por nome de leitura (que nem sempre é uma feature do
// catálogo, como `read:role`), quando não há regra de dono nem objeto
// aninhado (esses casos ficam explícitos em `filterOutput`).
const OUTPUT_FIELDS: Partial<Record<OutputName, string[]>> = {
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

function pick(resource: object, fields: string[]): object {
  return Array.isArray(resource)
    ? resource.map((item) => pick(item, fields))
    : Object.fromEntries(
        fields.map((field) => [field, (resource as Resource)[field]]),
      );
}

// Cargo e foto só aparecem quando preenchidos.
function optionalUserFields({ position, profile_photo_url }: Partial<User>) {
  return {
    ...(position && position !== "Não informado" ? { position } : {}),
    ...(profile_photo_url ? { profile_photo_url } : {}),
  };
}

function filterOutput(
  user: { id?: string; features: string[] },
  feature: OutputName,
  resource: object,
): object | undefined {
  validateUser(user);
  validateFeature(feature);
  validateResource(resource);

  // Página de uma listagem (`lib/server/find-page.ts`).
  if ("records" in resource && Array.isArray(resource.records)) {
    const { summary } = resource as { summary?: object };

    return {
      ...pick(resource, PAGE_FIELDS),
      ...(summary ? { summary: pick(summary, BAN_SUMMARY_FIELDS) } : {}),
      records: filterOutput(user, feature, resource.records),
    };
  }

  const outputFields = OUTPUT_FIELDS[feature];
  if (outputFields) {
    return pick(resource, outputFields);
  }

  if (feature === "read:user") {
    const userFound = resource as User;

    return {
      ...pick(resource, ["id", "username", "name", "created_at", "updated_at"]),
      ...optionalUserFields(userFound),
      // A resposta é pública: as permissões só aparecem para o próprio usuário.
      ...(user.id && user.id === userFound.id
        ? { features: userFound.features }
        : {}),
    };
  }

  if (feature === "read:user:others") {
    const filterUser = (userObject: User) => ({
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
      : filterUser(resource as User);
  }

  if (feature === "read:user:self" && user.id === (resource as User).id) {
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
      ...optionalUserFields(resource as User),
      privileged_features: (resource as User).privileged_features ?? [],
    };
  }

  if (feature === "read:session" && user.id === (resource as Session).user_id) {
    return pick(resource, [
      "id",
      "user_id",
      "expires_at",
      "created_at",
      "updated_at",
    ]);
  }

  if (feature === "read:audit") {
    const filterEvent = (event: object) =>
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
    const { set, cards } = resource as { set: object; cards?: object[] };

    if (cards) {
      return {
        set: pick(set, POCKET_SET_FIELDS),
        cards: pick(cards, POCKET_CARD_FIELDS),
      };
    }

    return pick(resource, POCKET_SET_FIELDS);
  }

  if (feature === "read:character") {
    const filterCharacter = (item: CharacterOutput) => ({
      id: item.id,
      name: item.name,
      schema_version: item.schema_version,
      summary: item.summary ?? item.content?.summary ?? null,
      ...(item.content ? { content: item.content } : {}),
      created_at: item.created_at,
      updated_at: item.updated_at,
    });

    const { characters, limit } = resource as {
      characters?: CharacterOutput[];
      limit?: number;
    };

    return characters
      ? { characters: characters.map(filterCharacter), limit }
      : filterCharacter(resource as CharacterOutput);
  }

  if (feature === "read:mtg_adventure") {
    const { cards } = resource as { cards: object[] };

    return { cards: pick(cards, MTG_CARD_FIELDS) };
  }

  if (feature === "create:markdown_ticket") {
    const { quota } = resource as { quota: MarkdownQuota };

    return {
      ...pick(resource, ["ticket", "expires_at", "max_bytes"]),
      quota: filterOutput(user, "read:markdown_quota", quota),
    };
  }

  if (feature === "read:usage") {
    const usage = resource as UsageDetail;
    const filterMonthly = (item: { by_month: object[] }) => ({
      ...pick(item, ["current_month", "period_total"]),
      by_month: pick(item.by_month, MONTH_FIELDS),
    });

    return {
      ...pick(resource, ["period_days", "kind", "slug", "total"]),
      by_item: pick(usage.by_item, USAGE_ITEM_FIELDS),
      by_day: pick(usage.by_day, ["day", "total"]),
      usage_by_month: pick(usage.usage_by_month, MONTH_FIELDS),
      certificates: filterMonthly(usage.certificates),
      users: pick(usage.users, ["total", "new_in_period"]),
      pocket: pick(usage.pocket, ["cards_total", "users_total"]),
      characters: filterMonthly(usage.characters),
    };
  }

  if (feature === "read:usage_summary") {
    const { certificates, top_usage } = resource as UsageSummary;

    return {
      ...pick(resource, [
        "generated_at",
        "users_total",
        "pocket_cards_total",
        "characters_total",
      ]),
      certificates: {
        current_month: certificates.current_month,
        by_month: pick(certificates.by_month, MONTH_FIELDS),
      },
      top_usage: {
        period_days: top_usage.period_days,
        items: pick(top_usage.items, USAGE_ITEM_FIELDS),
      },
    };
  }

  if (feature === "read:status") {
    const { updated_at, dependencies } = resource as StatusSummary;
    const { version, max_connections, opened_connections } =
      dependencies.database;
    const output: StatusSummary = {
      updated_at,
      dependencies: { database: { max_connections, opened_connections } },
    };

    if (can(user, "read:status:all")) {
      output.dependencies.database.version = version;
    }

    return output;
  }

  if (feature === "read:status:services") {
    const { updated_at, services } = resource as ServicesSummary;
    const canReadAll = can(user, "read:status:all");

    return {
      updated_at,
      services: Object.fromEntries(
        Object.entries(services).map(([name, service]) => [
          name,
          canReadAll ? service : { is_available: service.is_available },
        ]),
      ),
    };
  }
}

function validateUser(user: { features: string[] }) {
  if (!user || !user.features) {
    throw new InternalServerError({
      cause: "É necessário fornecer `user` no model `authorization`.",
    });
  }
}

function validateFeature(feature: string) {
  if (typeof feature !== "string" || !feature.trim()) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer uma `feature` válida no model `authorization`.",
    });
  }
}

function validateResource(resource: object) {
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
