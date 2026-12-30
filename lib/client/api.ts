// Cliente HTTP compartilhado para consumir os endpoints da aplicação.

import type { AssessedValue } from "@/models/assessed-value.ts";
import type { BanEvent, BanSummary, MigrationEvent } from "@/models/audit.ts";
import type { Certificate } from "@/models/certificate.ts";
import type { Character } from "@/models/character.ts";
import type { FeatureRow } from "@/models/feature.ts";
import type { MarkdownQuota } from "@/models/markitdown.ts";
import type {
  PocketCard,
  PocketSet,
  PocketSetListItem,
} from "@/models/pocket-collection.ts";
import type { Position } from "@/models/position.ts";
import type { RealEstateProperty } from "@/models/real-estate-property.ts";
import type { Role } from "@/models/role.ts";
import type { ServicesSummary, StatusSummary } from "@/models/status.ts";
import type { UsageDetail, UsageSummary } from "@/models/usage.ts";
import type { User } from "@/models/user.ts";

// O mesmo dado depois de passar por JSON: as datas chegam como texto.
type Json<Value> = Value extends Date
  ? string
  : Value extends object
    ? { [Key in keyof Value]: Json<Value[Key]> }
    : Value;

// O que cada rota devolve, conforme `filterOutput` (models/authorization.ts).
export type CurrentUser = Json<
  Pick<
    User,
    | "id"
    | "username"
    | "name"
    | "email"
    | "features"
    | "role"
    | "privileged_features"
    | "created_at"
    | "updated_at"
  >
> & { position?: string; profile_photo_url?: string };

export type ManagedUser = CurrentUser &
  Json<Pick<User, "standalone_features" | "banned_at" | "timeout_until">>;

export type RoleItem = Json<Omit<Role, "deleted_at">> & { users_count: number };

export type FeatureItem = Pick<
  FeatureRow,
  | "id"
  | "name"
  | "label"
  | "group_name"
  | "description"
  | "is_self_removable"
  | "is_privileged"
>;

export type PositionItem = Json<Omit<Position, "deleted_at">>;
export type AssessedValueItem = Json<Omit<AssessedValue, "deleted_at">>;
export type RealEstatePropertyItem = Json<
  Omit<RealEstateProperty, "deleted_at">
>;
export type CertificateItem = Json<Omit<Certificate, "deleted_at">>;

// O cálculo devolve números; a certidão emitida, o texto que vem do banco.
export type CertificateCalculation = Pick<
  CertificateItem,
  | "year"
  | "physical_property_id"
  | "physical_registration"
  | "owner_name"
  | "promissory_buyer"
  | "property_street"
  | "property_neighborhood"
  | "property_block"
  | "property_lots"
  | "property_complement"
  | "owner_rg"
> &
  Record<
    | "land_area"
    | "built_area"
    | "land_value"
    | "building_value"
    | "total_value",
    number
  > & { property_number: number | null };

export type CharacterItem = Json<
  Pick<
    Character,
    "id" | "name" | "schema_version" | "created_at" | "updated_at"
  >
> & { summary: Character["content"]["summary"] | null };
export type CharacterDetail = CharacterItem & { content: Character["content"] };

export type MarkdownQuotaItem = MarkdownQuota;

type PocketSetOutput<Set> = Json<Omit<Set, "cards_synced_at" | "updated_at">>;
export type PocketSetItem = PocketSetOutput<PocketSetListItem>;
export type PocketCardItem = Json<PocketCard>;
export type PocketSetCards = {
  set: PocketSetOutput<PocketSet>;
  cards: PocketCardItem[];
};

export type StatusReport = StatusSummary;
export type ServicesReport = ServicesSummary;
export type UsageOverview = UsageSummary;
export type UsageReport = UsageDetail;

export type RecordsPage<Item> = {
  records: Item[];
  total: number;
  page: number;
};

export type BanEventItem = Json<BanEvent>;
export type BanEventsPage = RecordsPage<BanEventItem> & { summary: BanSummary };
export type PendingMigration = { path: string; name: string };
export type MigrationEventItem = Json<MigrationEvent>;

export class APIError extends Error {
  action?: string;
  statusCode?: number;

  constructor({
    name,
    message,
    action,
    statusCode,
  }: {
    name?: string;
    message?: string;
    action?: string;
    statusCode?: number;
  }) {
    super(message || "Não foi possível concluir a solicitação.");

    this.name = name || "APIError";
    this.action = action;
    this.statusCode = statusCode;
  }
}

async function requestAPI<Body = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<Body> {
  const { headers = {}, ...requestOptions } = options;
  const response = await fetch(path, {
    ...requestOptions,
    headers: {
      Accept: "application/json",
      ...(requestOptions.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    },
  }).catch((error) => {
    // Sem conexão, o `fetch` lança um TypeError com o texto do navegador, em inglês.
    // O pedido cancelado (AbortError) segue como está.
    throw error instanceof TypeError
      ? new APIError({
          message: "Não foi possível falar com o site.",
          action: "Verifique sua conexão e tente novamente.",
        })
      : error;
  });

  const responseBody = await response.json().catch(() => null);

  if (!response.ok) {
    throw new APIError({
      name: responseBody?.name,
      message: responseBody?.message,
      action: responseBody?.action,
      statusCode: response.status,
    });
  }

  return responseBody;
}

export default requestAPI;
