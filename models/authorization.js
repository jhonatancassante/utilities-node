import { InternalServerError } from "@/infra/errors.js";
import { adminSections } from "@/configs/admin.js";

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
export function canChangeCredentials(user, target) {
  return (
    user.id === target.id ||
    (target.privileged_features ?? []).every((name) =>
      user.features.includes(name),
    )
  );
}

export function hasAdminAccess(user) {
  return Boolean(user?.privileged_features?.length);
}

export function hasAdminSectionAccess(user, sectionId) {
  const section = adminSections.find((item) => item.id === sectionId);
  return Boolean(section && user?.features?.includes(section.requiredFeature));
}

export function getAvailableAdminSections(user) {
  return adminSections.filter((section) =>
    hasAdminSectionAccess(user, section.id),
  );
}

function filterOutput(user, feature, resource) {
  validateUser(user);
  validateFeature(feature);
  validateResource(resource);

  if (feature === "read:user") {
    return {
      id: resource.id,
      username: resource.username,
      name: resource.name,
      ...(resource.position && resource.position !== "Não informado"
        ? { position: resource.position }
        : {}),
      // A resposta é pública: as permissões só aparecem para o próprio usuário.
      ...(user.id && user.id === resource.id
        ? { features: resource.features }
        : {}),
      created_at: resource.created_at,
      updated_at: resource.updated_at,
      ...(resource.profile_photo_url
        ? { profile_photo_url: resource.profile_photo_url }
        : {}),
    };
  }

  if (feature === "read:user:others") {
    const filterUser = (userObject) => ({
      id: userObject.id,
      username: userObject.username,
      name: userObject.name,
      ...(userObject.position && userObject.position !== "Não informado"
        ? { position: userObject.position }
        : {}),
      email: userObject.email,
      features: userObject.features,
      privileged_features: userObject.privileged_features ?? [],
      banned_at: userObject.banned_at,
      timeout_until: userObject.timeout_until,
      ...(userObject.profile_photo_url
        ? { profile_photo_url: userObject.profile_photo_url }
        : {}),
      created_at: userObject.created_at,
      updated_at: userObject.updated_at,
    });

    return Array.isArray(resource)
      ? resource.map(filterUser)
      : filterUser(resource);
  }

  if (feature === "read:user:self") {
    if (user.id === resource.id) {
      return {
        id: resource.id,
        username: resource.username,
        name: resource.name,
        ...(resource.position && resource.position !== "Não informado"
          ? { position: resource.position }
          : {}),
        email: resource.email,
        features: resource.features,
        privileged_features: resource.privileged_features ?? [],
        ...(resource.profile_photo_url
          ? { profile_photo_url: resource.profile_photo_url }
          : {}),
        created_at: resource.created_at,
        updated_at: resource.updated_at,
      };
    }
  }

  if (feature === "read:session") {
    if (user.id === resource.user_id) {
      return {
        id: resource.id,
        user_id: resource.user_id,
        expires_at: resource.expires_at,
        created_at: resource.created_at,
        updated_at: resource.updated_at,
      };
    }
  }

  if (feature === "read:activation_token") {
    return {
      id: resource.id,
      user_id: resource.user_id,
      created_at: resource.created_at,
      updated_at: resource.updated_at,
      expires_at: resource.expires_at,
      used_at: resource.used_at,
    };
  }

  if (feature === "read:migration") {
    return resource.map((migration) => ({
      path: migration.path,
      name: migration.name,
      timestamp: migration.timestamp,
    }));
  }

  if (feature === "read:audit") {
    const filterEvent = (event) => {
      if ("name" in event && "run_on" in event) {
        return { id: event.id, name: event.name, run_on: event.run_on };
      }

      return {
        id: event.id,
        user_id: event.user_id,
        actor_user_id: event.actor_user_id,
        action: event.action,
        username: event.username,
        email: event.email,
        account_created_at: event.account_created_at,
        actor_username: event.actor_username,
        actor_email: event.actor_email,
        created_at: event.created_at,
        is_currently_banned: event.is_currently_banned,
        current_banned_at: event.current_banned_at,
      };
    };

    return Array.isArray(resource)
      ? resource.map(filterEvent)
      : filterEvent(resource);
  }

  if (feature === "read:feature") {
    const filterFeature = (featureObject) => ({
      id: featureObject.id,
      name: featureObject.name,
      label: featureObject.label,
      group_name: featureObject.group_name,
      description: featureObject.description,
      is_self_removable: featureObject.is_self_removable,
      is_privileged: featureObject.is_privileged,
      is_protected: featureObject.is_protected,
      created_at: featureObject.created_at,
      updated_at: featureObject.updated_at,
    });

    return Array.isArray(resource)
      ? resource.map(filterFeature)
      : filterFeature(resource);
  }

  if (feature === "read:assessed_value") {
    const filterAssessedValue = (item) => ({
      id: item.id,
      year: item.year,
      decree: item.decree,
      sector_1: item.sector_1,
      sector_2: item.sector_2,
      sector_3: item.sector_3,
      sector_4: item.sector_4,
      sector_5: item.sector_5,
      sector_6: item.sector_6,
      sector_7: item.sector_7,
      sector_8: item.sector_8,
      sector_9: item.sector_9,
      sector_9a: item.sector_9a,
      sector_10: item.sector_10,
      sector_11: item.sector_11,
      sector_11a: item.sector_11a,
      sector_11b: item.sector_11b,
      sector_12: item.sector_12,
      sector_13: item.sector_13,
      sector_14: item.sector_14,
      sector_15: item.sector_15,
      sector_16: item.sector_16,
      sector_17: item.sector_17,
      residential_precarious: item.residential_precarious,
      residential_simple: item.residential_simple,
      residential_regular: item.residential_regular,
      residential_medium: item.residential_medium,
      residential_good: item.residential_good,
      residential_sophisticated: item.residential_sophisticated,
      commercial_precarious: item.commercial_precarious,
      commercial_simple: item.commercial_simple,
      commercial_regular: item.commercial_regular,
      commercial_medium: item.commercial_medium,
      commercial_good: item.commercial_good,
      commercial_sophisticated: item.commercial_sophisticated,
      industrial_precarious: item.industrial_precarious,
      industrial_simple: item.industrial_simple,
      industrial_regular: item.industrial_regular,
      industrial_medium: item.industrial_medium,
      industrial_good: item.industrial_good,
      industrial_sophisticated: item.industrial_sophisticated,
      cleaning: item.cleaning,
      garbage: item.garbage,
      rural: item.rural,
      created_at: item.created_at,
      updated_at: item.updated_at,
    });
    return Array.isArray(resource)
      ? resource.map(filterAssessedValue)
      : filterAssessedValue(resource);
  }

  if (feature === "read:real_estate_property") {
    const filterProperty = (item) => ({
      id: item.id,
      year: item.year,
      physical_property_id: item.physical_property_id,
      physical_registration: item.physical_registration,
      ctm: item.ctm,
      ctm_count: item.ctm_count,
      grouping: item.grouping,
      property_block: item.property_block,
      property_lots: item.property_lots,
      land_area: item.land_area,
      built_area: item.built_area,
      property_neighborhood: item.property_neighborhood,
      owner_name: item.owner_name,
      promissory_buyer: item.promissory_buyer,
      land_sector: item.land_sector,
      property_street: item.property_street,
      property_number: item.property_number,
      property_complement: item.property_complement,
      construction_type: item.construction_type,
      ideal_fraction: item.ideal_fraction,
      points: item.points,
      annual: item.annual,
      created_at: item.created_at,
      updated_at: item.updated_at,
    });
    return Array.isArray(resource)
      ? resource.map(filterProperty)
      : filterProperty(resource);
  }

  if (feature === "read:certificate") {
    const filterCertificate = (item) => ({
      id: item.id,
      user_id: item.user_id,
      issuer_name: item.issuer_name,
      issuer_position: item.issuer_position,
      protocol_number: item.protocol_number,
      protocol_year: item.protocol_year,
      applicant_name: item.applicant_name,
      year: item.year,
      purpose: item.purpose,
      physical_property_id: item.physical_property_id,
      physical_registration: item.physical_registration,
      owner_name: item.owner_name,
      owner_rg: item.owner_rg,
      promissory_buyer: item.promissory_buyer,
      property_street: item.property_street,
      property_number: item.property_number,
      property_neighborhood: item.property_neighborhood,
      property_block: item.property_block,
      property_lots: item.property_lots,
      property_complement: item.property_complement,
      land_area: item.land_area,
      built_area: item.built_area,
      land_value: item.land_value,
      building_value: item.building_value,
      total_value: item.total_value,
      observations: item.observations,
      validity_days: item.validity_days,
      is_updated: item.is_updated,
      created_at: item.created_at,
      updated_at: item.updated_at,
    });
    return Array.isArray(resource)
      ? resource.map(filterCertificate)
      : filterCertificate(resource);
  }

  if (feature === "read:position") {
    const filterPosition = (item) => ({
      id: item.id,
      name: item.name,
      created_at: item.created_at,
      updated_at: item.updated_at,
    });

    return Array.isArray(resource)
      ? resource.map(filterPosition)
      : filterPosition(resource);
  }

  if (feature === "read:pocket_collection") {
    const filterSet = (item) => ({
      id: item.id,
      name: item.name,
      card_total: item.card_total,
      collected_count: item.collected_count,
      release_date: item.release_date,
      boosters: item.boosters,
    });
    const filterCard = (item) => ({
      id: item.id,
      set_id: item.set_id,
      local_id: item.local_id,
      name: item.name,
      image: item.image,
      rarity: item.rarity,
      boosters: item.boosters,
      collected: item.collected,
      collected_at: item.collected_at,
    });

    if (resource.cards) {
      return {
        set: filterSet(resource.set),
        cards: resource.cards.map(filterCard),
      };
    }

    return resource.map(filterSet);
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

    return Array.isArray(resource)
      ? resource.map(filterCharacter)
      : filterCharacter(resource);
  }

  if (feature === "update:pocket_collection") {
    return {
      id: resource.id,
      collected: resource.collected,
      collected_at: resource.collected_at,
    };
  }

  if (feature === "read:position:options") {
    return resource.map((item) => ({ name: item.name }));
  }

  if (feature === "read:usage") {
    return {
      period_days: resource.period_days,
      kind: resource.kind,
      slug: resource.slug,
      total: resource.total,
      by_item: resource.by_item.map((item) => ({
        kind: item.kind,
        slug: item.slug,
        total: item.total,
      })),
      by_day: resource.by_day.map((item) => ({
        day: item.day,
        total: item.total,
      })),
      usage_by_month: resource.usage_by_month.map((item) => ({
        month: item.month,
        total: item.total,
      })),
      certificates: {
        current_month: resource.certificates.current_month,
        period_total: resource.certificates.period_total,
        by_month: resource.certificates.by_month.map((item) => ({
          month: item.month,
          total: item.total,
        })),
      },
      users: {
        total: resource.users.total,
        new_in_period: resource.users.new_in_period,
      },
      pocket: {
        cards_total: resource.pocket.cards_total,
        users_total: resource.pocket.users_total,
      },
      characters: {
        current_month: resource.characters.current_month,
        period_total: resource.characters.period_total,
        by_month: resource.characters.by_month.map((item) => ({
          month: item.month,
          total: item.total,
        })),
      },
    };
  }

  if (feature === "create:usage_event") {
    return { kind: resource.kind, slug: resource.slug };
  }

  if (feature === "create:usage_character") {
    return { recorded: resource.recorded };
  }

  if (feature === "read:usage_summary") {
    return {
      generated_at: resource.generated_at,
      certificates: {
        current_month: resource.certificates.current_month,
        by_month: resource.certificates.by_month.map((item) => ({
          month: item.month,
          total: item.total,
        })),
      },
      top_usage: {
        period_days: resource.top_usage.period_days,
        items: resource.top_usage.items.map((item) => ({
          kind: item.kind,
          slug: item.slug,
          total: item.total,
        })),
      },
      users_total: resource.users_total,
      pocket_cards_total: resource.pocket_cards_total,
      characters_total: resource.characters_total,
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
  canChangeCredentials,
  filterOutput,
  hasAdminAccess,
  hasAdminSectionAccess,
  getAvailableAdminSections,
};

export default authorization;
