import { PARTNER_LEVELS, partners as partnerCatalog } from "./data/partners.js";
import { skills } from "./data/skills.js";

// Limite de parceiros (Tormenta20, p. 261): iniciantes (até o 4º nível) têm
// um, veteranos e campeões (5º ao 16º) até dois e lendas (17º em diante) até
// três. Montarias e grupos de capangas contam como parceiros.
export function getPartnerLimit(characterLevel = 1) {
  if (characterLevel >= 17) {
    return 3;
  }

  return characterLevel >= 5 ? 2 : 1;
}

// Evolução do poder do parceiro. O livro deixa a classificação a cargo do
// mestre e manda cada habilidade dizer quando o parceiro evolui; seguimos a
// regra do companheiro animal do druida (iniciante, veterano no 7º nível e
// mestre no 15º) para todos, usando o nível de personagem.
export const PARTNER_VETERAN_LEVEL = 7;
export const PARTNER_MASTER_LEVEL = 15;

export function getAutomaticPartnerLevel(characterLevel = 1) {
  if (characterLevel >= PARTNER_MASTER_LEVEL) {
    return "master";
  }

  return characterLevel >= PARTNER_VETERAN_LEVEL ? "veteran" : "beginner";
}

// Montaria sagrada do paladino (5º nível): veterano ao receber e mestre no 11º.
export const SACRED_MOUNT_MINIMUM_LEVEL = 5;
export const SACRED_MOUNT_MASTER_LEVEL = 11;

export function getSacredMountLevel(paladinLevel = 0) {
  return paladinLevel >= SACRED_MOUNT_MASTER_LEVEL ? "master" : "veteran";
}

// Elementos do alikunhá (Atlas de Arton, p. 471): o tipo de parceiro é
// escolhido entre os associados ao elemento.
export const ALIKUNHA_ELEMENTS = Object.freeze({
  air: {
    label: "Ar",
    types: ["assassino", "perseguidor", "vigilante"],
  },
  water: { label: "Água", types: ["ajudante", "guardiao", "medico"] },
  fire: { label: "Fogo", types: ["atirador", "combatente", "fortao"] },
  earth: {
    label: "Terra",
    types: ["combatente", "guardiao", "alikunha-montaria"],
  },
  light: { label: "Luz", types: ["guardiao", "medico", "vigilante"] },
  darkness: {
    label: "Trevas",
    types: ["assassino", "magivocador", "perseguidor"],
  },
});

// Parceiros concedidos por origens regionais do Atlas. São sempre iniciantes
// (`fixedLevel`): a origem não os faz evoluir. Só o alikunhá, o kami e as
// pessoas convocadas pelo Rebelde Agitador ficam fora do limite de parceiros.
export const ORIGIN_PARTNER_GRANTS = Object.freeze({
  "andarilho-ubaneri": { slot: "alikunha", alikunha: true },
  "encontrando-se-consigo-mesmo": { slot: "alikunha", alikunha: true },
  "emissario-ubaneri": { slot: "alikunha", alikunha: true },
  "ginete-de-tumarkhan": { slot: "mount", partnerId: "tumarkhan" },
  "irmao-sem-esporas": { slot: "mount", partnerId: "cavalo" },
  "um-com-os-kami": { slot: "kami", partnerId: "kami", outsideLimit: true },
});

export function getOriginPartnerGrant(originId) {
  return ORIGIN_PARTNER_GRANTS[originId] || null;
}

// "air:guardiao" -> { element, typeId } (ou null se inválido).
export function parseAlikunhaChoice(choice) {
  const [element, typeId] = String(choice || "").split(":");
  const options = ALIKUNHA_ELEMENTS[element];

  return options?.types.includes(typeId) ? { element, typeId } : null;
}

// Junta os parceiros escolhidos com os das origens e calcula o poder de cada
// um. `originPartners` guarda o que o jogador definiu sobre o parceiro da
// origem: { choice (alikunhá), skills, mounted }.
export function resolvePartnerEntries({
  partners: entries = [],
  originId = null,
  originPartners = {},
  characterLevel = 1,
  classLevels = {},
} = {}) {
  const automatic = getAutomaticPartnerLevel(characterLevel);
  const resolved = (Array.isArray(entries) ? entries : []).map((entry) => ({
    ...entry,
    level:
      entry?.sacred && partnerCatalog[entry.id]?.kind === "mount"
        ? getSacredMountLevel(classLevels.paladin || 0)
        : automatic,
  }));
  const grant = getOriginPartnerGrant(originId);

  if (grant) {
    const extra = originPartners?.[grant.slot] || {};
    const alikunha = grant.alikunha ? parseAlikunhaChoice(extra.choice) : null;
    const partnerId = grant.alikunha ? alikunha?.typeId : grant.partnerId;

    if (partnerId) {
      resolved.push({
        id: partnerId,
        level: "beginner",
        skills: extra.skills || [],
        mounted: Boolean(extra.mounted),
        outsideLimit: grant.alikunha ? true : Boolean(grant.outsideLimit),
        fromOrigin: grant.slot,
      });
    }
  }

  return resolved;
}

export function isMountPartner(partnerId) {
  return partnerCatalog[partnerId]?.kind === "mount";
}

// Perícias que o parceiro escolhe (Ajudante): quantas e quanto cada uma dá.
export function getPartnerSkillChoice(partnerId, level) {
  const choice = partnerCatalog[partnerId]?.skillChoices;

  return choice?.[level]
    ? { ...choice[level], excludedSkills: choice.excludedSkills || [] }
    : null;
}

function getSinglePartnerEffects(entry) {
  const partner = partnerCatalog[entry?.id];

  if (
    !partner ||
    !PARTNER_LEVELS.includes(entry.level) ||
    (partner.kind === "mount" && !entry.mounted)
  ) {
    return null;
  }

  const effect = partner.effects?.[entry.level];
  const choice = getPartnerSkillChoice(entry.id, entry.level);
  const skillBonuses = { ...(effect?.skills || {}) };

  for (const skillId of choice ? entry.skills || [] : []) {
    skillBonuses[skillId] = (skillBonuses[skillId] || 0) + choice.bonus;
  }

  return {
    defense: effect?.defense || 0,
    savingThrows: effect?.savingThrows || 0,
    skillBonuses,
  };
}

// Bônus de parceiros que mudam números da ficha. Efeitos de uma mesma fonte
// (parceiros) não se acumulam entre si (Livro Base, p. 226): para cada
// estatística (Defesa, testes de resistência, cada perícia) vale o maior
// bônus entre os parceiros. Com habilidades, itens e magias eles acumulam.
// Montarias só valem enquanto montado.
export function getPartnerEffects(entries = []) {
  const total = { defense: 0, savingThrows: 0, skillBonuses: {} };

  for (const entry of Array.isArray(entries) ? entries : []) {
    const effects = getSinglePartnerEffects(entry);

    if (!effects) {
      continue;
    }

    total.defense = Math.max(total.defense, effects.defense);
    total.savingThrows = Math.max(total.savingThrows, effects.savingThrows);
    for (const [skillId, bonus] of Object.entries(effects.skillBonuses)) {
      total.skillBonuses[skillId] = Math.max(
        total.skillBonuses[skillId] || 0,
        bonus,
      );
    }
  }

  return total;
}

// Valida os parceiros (já resolvidos com `resolvePartnerEntries`). Os erros
// citam "parceiro" ou "montaria" para cair na etapa certa do assistente.
export function validatePartners({
  entries = [],
  characterLevel = 1,
  divineStatus = 0,
  deityId = null,
  classLevels = {},
  originId = null,
  originPartners = {},
} = {}) {
  const errors = [];

  if (!Array.isArray(entries)) {
    return ["A lista de parceiros é inválida."];
  }

  const limit = getPartnerLimit(characterLevel);
  const counted = entries.filter((entry) => !entry?.outsideLimit);

  if (counted.length > limit) {
    errors.push(
      `Parceiros: o limite é ${limit} (nível ${characterLevel}); montarias e grupos de capangas contam como parceiros, assim como os dados pela origem (exceto os que o livro diz que não contam).`,
    );
  }

  const grant = getOriginPartnerGrant(originId);

  if (
    grant?.alikunha &&
    !parseAlikunhaChoice(originPartners?.alikunha?.choice)
  ) {
    errors.push(
      "Escolha o elemento e o tipo do alikunhá (parceiro da origem).",
    );
  }

  const seen = new Set();

  entries.forEach((entry, index) => {
    const partner = partnerCatalog[entry?.id];
    const label = partner?.name || `parceiro ${index + 1}`;

    if (!partner) {
      errors.push(`Escolha um parceiro válido (${label}).`);
      return;
    }
    if (seen.has(entry.id) && !entry.fromOrigin) {
      errors.push(`O parceiro ${label} foi escolhido mais de uma vez.`);
    }
    seen.add(entry.id);

    if (
      entry.sacred &&
      (partner.kind !== "mount" ||
        (classLevels.paladin || 0) < SACRED_MOUNT_MINIMUM_LEVEL)
    ) {
      errors.push(
        `A montaria sagrada ${label} exige uma montaria e 5º nível de paladino.`,
      );
    }

    const requirement = partner.requirement;

    if (requirement?.deity && deityId !== requirement.deity) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }
    if (requirement?.classId && !classLevels[requirement.classId]) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }
    if (requirement?.divineStatus && !divineStatus) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }

    const choice = getPartnerSkillChoice(entry.id, entry.level);
    const chosen = Array.isArray(entry.skills) ? entry.skills : [];

    if (choice) {
      const valid = chosen.every(
        (skillId) =>
          Object.hasOwn(skills, skillId) &&
          !choice.excludedSkills.includes(skillId),
      );

      if (!valid || new Set(chosen).size !== chosen.length) {
        errors.push(
          `Escolha perícias válidas e diferentes para o parceiro ${label}.`,
        );
      } else if (chosen.length !== choice.count) {
        errors.push(
          `Escolha ${choice.count} perícia(s) para o parceiro ${label}.`,
        );
      }
    } else if (chosen.length) {
      errors.push(`O parceiro ${label} não escolhe perícias.`);
    }
  });

  return errors;
}
