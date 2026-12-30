import { deityAllowsClass } from "./choices.ts";
import type {
  FeatureChoices,
  PartnerOptions,
  PartnerSelection,
} from "./creation-draft.ts";
import type { PowerChoice } from "./progression.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import {
  PARTNER_LEVELS,
  partners as partnerCatalog,
  type Partner,
  type PartnerEffects,
  type PartnerLevel,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

type SkillChoice = {
  count: number;
  bonus: number;
  excludedSkills?: string[];
};

// Parceiro do rascunho mais o que as origens e os poderes acrescentam.
export type PartnerEntry = PartnerSelection & {
  // De qual origem ou poder ele vem.
  fromOrigin?: string;
  fromGrant?: string;
  alternatives?: string[];
  extraEffects?: PartnerEffects;
  skillChoice?: SkillChoice;
};

export type ResolvedPartner = PartnerEntry & { level: string };

export type OriginPartnerGrant = {
  slot: string;
  partnerId?: string;
  alikunha?: boolean;
  outsideLimit?: boolean;
  requiresPower?: string;
};

type PowerPartnerGrant = {
  key: string;
  match: { type: string; classId?: string; id: string };
  typeOption?: string;
  typeMap?: Readonly<Record<string, string>>;
  levelClassId?: string;
  partnerId?: string;
  fixedLevel?: PartnerLevel;
};

type PartnerDefinition = { partnerId: string; alternatives?: string[] };

type GiftPartner = PartnerDefinition & {
  veteran: number;
  master: number;
  extraEffects?: PartnerEffects;
  skillChoice?: SkillChoice;
};

type PowerChoiceEntry = PowerChoice & { classId?: string };
type ClassFeatureChoices = FeatureChoices & { classId?: string };

// Limite de parceiros (Tormenta20, p. 261): iniciantes (até o 4º nível) têm
// um, veteranos e campeões (5º ao 16º) até dois e lendas (17º em diante) até
// três. Montarias e grupos de capangas contam como parceiros.
export const ALIKUNHA_ERROR =
  "Escolha o elemento e o tipo do alikunhá (parceiro da origem).";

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
export const ALIKUNHA_ELEMENTS: Readonly<
  Record<string, { label: string; types: string[] }>
> = Object.freeze({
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
export const ORIGIN_PARTNER_GRANTS: Readonly<
  Record<string, OriginPartnerGrant>
> = Object.freeze({
  "andarilho-ubaneri": { slot: "alikunha", alikunha: true },
  "encontrando-se-consigo-mesmo": { slot: "alikunha", alikunha: true },
  "emissario-ubaneri": { slot: "alikunha", alikunha: true },
  "ginete-de-tumarkhan": { slot: "mount", partnerId: "tumarkhan" },
  "irmao-sem-esporas": { slot: "mount", partnerId: "cavalo" },
  "um-com-os-kami": { slot: "kami", partnerId: "kami", outsideLimit: true },
  // Origem do Livro Base: só vale se o poder Amigo Especial foi escolhido.
  "animal-friend": {
    slot: "pet",
    partnerId: "animal-de-estimacao",
    outsideLimit: true,
    requiresPower: "special-friend",
  },
});

export function getOriginPartnerGrant(originId?: string | null) {
  return ORIGIN_PARTNER_GRANTS[originId!] || null;
}

// O Amigo dos Animais só recebe o parceiro com o poder Amigo Especial.
function isOriginGrantActive(
  grant: OriginPartnerGrant | null,
  originPowers: string[] = [],
): grant is OriginPartnerGrant {
  return Boolean(
    grant &&
    (!grant.requiresPower || originPowers.includes(grant.requiresPower)),
  );
}

// O personagem tem ou recebe algum parceiro ou montaria? Vale a origem, e não o
// parceiro já escolhido: o alikunhá começa vazio.
export function hasPartners({
  classId,
  originId,
  originPowers,
  partners,
  partnerEntries,
}: {
  classId?: string;
  originId?: string;
  originPowers?: string[];
  partners?: PartnerSelection[];
  partnerEntries?: PartnerEntry[];
} = {}) {
  return (
    Boolean(partners?.length) ||
    classId === "trainer" ||
    isOriginGrantActive(getOriginPartnerGrant(originId), originPowers) ||
    Boolean(partnerEntries?.some(({ fromGrant }) => fromGrant))
  );
}

// "air:guardiao" -> { element, typeId } (ou null se inválido).
export function parseAlikunhaChoice(choice?: string) {
  const [element, typeId] = String(choice || "").split(":");
  const options = ALIKUNHA_ELEMENTS[element!];

  return options?.types.includes(typeId!)
    ? { element: element!, typeId: typeId! }
    : null;
}

// Parceiros dados por poderes e habilidades de classe. O tipo vem da opção do
// poder (`typeOption`) ou é fixo (`partnerId`). O poder do parceiro evolui no
// 7º e no 15º nível da classe que o concede (regra do companheiro animal do
// druida), a menos que o texto diga outra coisa (`fixedLevel`, `startLevel`).
// Tipos "montaria" usam o cavalo, a montaria comum do Livro Base.
const COMPANION_TYPES: Readonly<Record<string, string>> = Object.freeze({
  helper: "ajudante",
  assassin: "assassino",
  shooter: "atirador",
  combatant: "combatente",
  strong: "fortao",
  guardian: "guardiao",
  tracker: "perseguidor",
  mount: "cavalo",
});

export const AUTOMATON_TYPES: Readonly<Record<string, string>> = Object.freeze({
  helper: "ajudante",
  assassin: "assassino",
  shooter: "atirador",
  combatant: "combatente",
  guardian: "guardiao",
  mount: "cavalo",
  watcher: "vigilante",
});

export const GENERAL_PARTNER_TYPES: Readonly<Record<string, string>> =
  Object.freeze({
    helper: "ajudante",
    adept: "adepto",
    assassin: "assassino",
    shooter: "atirador",
    combatant: "combatente",
    destroyer: "destruidor",
    strong: "fortao",
    guardian: "guardiao",
    summoner: "magivocador",
    medic: "medico",
    tracker: "perseguidor",
    watcher: "vigilante",
  });

export const POWER_PARTNER_GRANTS: readonly PowerPartnerGrant[] = Object.freeze(
  [
    {
      key: "druid-companion",
      match: { type: "class", classId: "druid", id: "animal-companion" },
      typeOption: "companionType",
      typeMap: COMPANION_TYPES,
      levelClassId: "druid",
    },
    {
      key: "hunter-companion",
      match: { type: "class", classId: "hunter", id: "animal-companion" },
      typeOption: "companionType",
      typeMap: COMPANION_TYPES,
      levelClassId: "hunter",
    },
    {
      key: "automaton",
      match: { type: "class", classId: "inventor", id: "automaton" },
      typeOption: "automatonType",
      typeMap: AUTOMATON_TYPES,
      levelClassId: "inventor",
    },
    {
      key: "homunculus",
      match: { type: "class", classId: "inventor", id: "homunculus" },
      partnerId: "ajudante",
      fixedLevel: "beginner",
    },
    {
      key: "partner-power",
      match: { type: "general", id: "parceiro" },
      typeOption: "partnerType",
      typeMap: GENERAL_PARTNER_TYPES,
    },
  ],
);

// Montarias dadas por escolhas da classe: cavaleiro (Caminho da Montaria, 5º
// nível) e paladino (Montaria Sagrada, 5º nível). Ambos recebem um cavalo de
// guerra veterano que vira mestre no 11º nível da classe. O cavaleiro ainda
// recebe +5 em Adestramento e Cavalgar.
export const FEATURE_PARTNER_GRANTS = Object.freeze([
  {
    key: "knight-mount",
    classId: "knight",
    choiceKey: "knightPath",
    choiceValue: "mount",
    partnerId: "cavalo",
  },
  {
    key: "paladin-sacred-mount",
    classId: "paladin",
    choiceKey: "paladinBlessing",
    choiceValue: "sacred-mount",
    partnerId: "cavalo",
  },
]);

export function getClassPartnerLevel(classLevel = 1) {
  return getAutomaticPartnerLevel(classLevel);
}

// Poderes concedidos de Deuses de Arton que dão um parceiro iniciante. Com
// Ameaças de Arton há uma alternativa (`alternatives`), escolhida pelo jogador.
export const DEITY_POWER_PARTNERS: Readonly<Record<string, PartnerDefinition>> =
  Object.freeze({
    "companheiro-celeste": { partnerId: "luminar" },
    "companheiro-silvestre": {
      partnerId: "perseguidor",
      alternatives: ["perseguidor", "bogum"],
    },
    "egide-dos-mares": {
      partnerId: "guardiao",
      alternatives: ["guardiao", "escudeiro"],
    },
  });

// Dádivas de deus menor que dão parceiros. O poder do parceiro segue o status
// divino: `veteran` e `master` trazem o status mínimo de cada patamar.
export const GIFT_PARTNERS: Readonly<Record<string, GiftPartner>> =
  Object.freeze({
    "dadiva-clero": {
      partnerId: "adepto",
      alternatives: ["adepto", "magivocador", "medico"],
      veteran: 3,
      master: 5,
      extraEffects: { skills: { religion: 2 } },
      skillChoice: { count: 1, bonus: 2, excludedSkills: ["fight", "aim"] },
    },
    "dadiva-paladino-unico": {
      partnerId: "paladino-unico",
      veteran: 4,
      master: 5,
    },
    "dadiva-paroquia": {
      partnerId: "devotos-fervorosos",
      veteran: 2,
      master: 3,
    },
  });

// Monta as entradas de parceiros dados por poderes. `granted` guarda o que o
// jogador definiu para cada uma: { skills, mounted }.
export function getGrantedPartnerEntries({
  powerChoices = [],
  classFeatureChoices = [],
  classLevels = {},
  characterLevel = 1,
  granted = {},
  deityPowers = [],
  giftIds = [],
  divineStatus = 0,
}: {
  powerChoices?: PowerChoiceEntry[];
  classFeatureChoices?: ClassFeatureChoices[];
  classLevels?: Record<string, number>;
  characterLevel?: number;
  granted?: Record<string, PartnerOptions>;
  deityPowers?: string[];
  giftIds?: string[];
  divineStatus?: number;
} = {}): ResolvedPartner[] {
  const entries: ResolvedPartner[] = [];
  const counters: Record<string, number> = {};

  for (const choice of powerChoices) {
    const grant = POWER_PARTNER_GRANTS.find(
      ({ match }) =>
        match.type === choice.type &&
        match.id === choice.id &&
        (!match.classId || match.classId === choice.classId),
    );

    if (!grant) {
      continue;
    }

    const partnerId =
      grant.partnerId ||
      grant.typeMap?.[choice.options?.[grant.typeOption!] as string];

    if (!partnerId) {
      continue;
    }

    counters[grant.key] = (counters[grant.key] || 0) + 1;

    const key = `${grant.key}:${counters[grant.key]}`;
    const level = grant.fixedLevel
      ? grant.fixedLevel
      : grant.levelClassId
        ? getClassPartnerLevel(classLevels[grant.levelClassId] || 1)
        : getAutomaticPartnerLevel(characterLevel);

    entries.push({
      id: partnerId,
      level,
      skills: granted[key]?.skills || [],
      mounted: Boolean(granted[key]?.mounted),
      outsideLimit: false,
      fromGrant: key,
    });
  }

  for (const grant of FEATURE_PARTNER_GRANTS) {
    const chosen = classFeatureChoices.some(
      (choice) =>
        choice.classId === grant.classId &&
        choice[grant.choiceKey] === grant.choiceValue,
    );

    if (!chosen) {
      continue;
    }

    const classLevel = classLevels[grant.classId] || 0;

    entries.push({
      id: grant.partnerId,
      level: classLevel >= SACRED_MOUNT_MASTER_LEVEL ? "master" : "veteran",
      skills: [],
      mounted: Boolean(granted[grant.key]?.mounted),
      outsideLimit: false,
      fromGrant: grant.key,
    });
  }

  const pick = (key: string, definition: PartnerDefinition) => {
    const chosen = granted[key]?.partnerId;

    return definition.alternatives?.includes(chosen!)
      ? chosen!
      : definition.partnerId;
  };

  for (const powerId of deityPowers) {
    const definition = DEITY_POWER_PARTNERS[powerId];

    if (definition) {
      entries.push({
        id: pick(powerId, definition),
        level: getAutomaticPartnerLevel(characterLevel),
        skills: granted[powerId]?.skills || [],
        mounted: Boolean(granted[powerId]?.mounted),
        outsideLimit: false,
        fromGrant: powerId,
        alternatives: definition.alternatives,
      });
    }
  }

  for (const giftId of giftIds) {
    const definition = GIFT_PARTNERS[giftId];

    if (definition) {
      entries.push({
        id: pick(giftId, definition),
        level:
          divineStatus >= definition.master
            ? "master"
            : divineStatus >= definition.veteran
              ? "veteran"
              : "beginner",
        skills: granted[giftId]?.skills || [],
        mounted: false,
        outsideLimit: false,
        fromGrant: giftId,
        alternatives: definition.alternatives,
        extraEffects: definition.extraEffects,
        skillChoice: definition.skillChoice,
      });
    }
  }

  return entries;
}

// Bônus numéricos de habilidades que trazem parceiros, separados do bônus do
// parceiro em si (acumulam com ele): escudeiro (+1 na Defesa com armadura),
// pajem (+2 em Diplomacia) e a montaria do cavaleiro (+5 em Adestramento e
// Cavalgar).
export function getPowerPartnerBonuses({
  powerChoices = [],
  classFeatureChoices = [],
  wearingArmor = false,
}: {
  powerChoices?: PowerChoiceEntry[];
  classFeatureChoices?: ClassFeatureChoices[];
  wearingArmor?: boolean;
} = {}) {
  const bonuses = {
    defense: 0,
    skillBonuses: {} as Record<string, number>,
  };
  const has = (classId: string, id: string) =>
    powerChoices.some(
      (choice) =>
        choice.type === "class" &&
        choice.classId === classId &&
        choice.id === id,
    );

  if (has("knight", "squire") && wearingArmor) {
    bonuses.defense += 1;
  }
  if (has("knight", "page")) {
    bonuses.skillBonuses.diplomacy = 2;
  }
  if (
    classFeatureChoices.some(
      (choice) => choice.classId === "knight" && choice.knightPath === "mount",
    )
  ) {
    bonuses.skillBonuses.animalHandling = 5;
    bonuses.skillBonuses.ride = 5;
  }

  return bonuses;
}

// Junta os parceiros escolhidos com os das origens e calcula o poder de cada
// um. `originPartners` guarda o que o jogador definiu sobre o parceiro da
// origem: { choice (alikunhá), skills, mounted }.
export function resolvePartnerEntries({
  partners: entries = [],
  originId = null,
  originPartners = {},
  originPowers = [],
  characterLevel = 1,
  classLevels = {},
  grantedEntries = [],
}: {
  partners?: PartnerSelection[];
  originId?: string | null;
  originPartners?: Record<string, PartnerOptions>;
  originPowers?: string[];
  characterLevel?: number;
  classLevels?: Record<string, number>;
  grantedEntries?: ResolvedPartner[];
} = {}): ResolvedPartner[] {
  const automatic = getAutomaticPartnerLevel(characterLevel);
  const resolved: ResolvedPartner[] = (
    Array.isArray(entries) ? entries : []
  ).map((entry) => ({
    ...entry,
    level:
      entry?.sacred && partnerCatalog[entry.id]?.kind === "mount"
        ? getSacredMountLevel(classLevels.paladin || 0)
        : automatic,
  }));
  const grant = getOriginPartnerGrant(originId);

  if (isOriginGrantActive(grant, originPowers)) {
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

  return [...resolved, ...grantedEntries].map(trimExcessSkills);
}

// Ao voltar a um nível menor (remover o nível ou desfazer a subida), o parceiro
// volta a exigir menos perícias: as escolhas além do limite são descartadas.
function trimExcessSkills(entry: ResolvedPartner): ResolvedPartner {
  const choice = getEntrySkillChoice(entry);

  return choice &&
    Array.isArray(entry.skills) &&
    entry.skills.length > choice.count
    ? { ...entry, skills: entry.skills.slice(0, choice.count) }
    : entry;
}

// Perícias que o parceiro escolhe (Ajudante): quantas e quanto cada uma dá.
export function getPartnerSkillChoice(partnerId?: string, level?: string) {
  const choice = partnerCatalog[partnerId!]?.skillChoices;

  return choice?.[level as PartnerLevel]
    ? {
        ...choice[level as PartnerLevel],
        excludedSkills: choice.excludedSkills || [],
      }
    : null;
}

// Escolha de perícias da entrada: a do parceiro no catálogo ou uma própria da
// habilidade que o concede (`entry.skillChoice`).
export function getEntrySkillChoice(
  entry?: Partial<PartnerEntry> | null,
): Required<SkillChoice> | null {
  return entry?.skillChoice
    ? {
        excludedSkills: [],
        ...entry.skillChoice,
      }
    : getPartnerSkillChoice(entry?.id, entry?.level);
}

function getSinglePartnerEffects(entry: PartnerEntry) {
  const partner = partnerCatalog[entry?.id];

  if (
    !partner ||
    !PARTNER_LEVELS.includes(entry.level!) ||
    (partner.kind === "mount" && !entry.mounted)
  ) {
    return null;
  }

  const effect = partner.effects?.[entry.level!];
  const choice = getEntrySkillChoice(entry);
  const skillBonuses: Record<string, number> = { ...(effect?.skills || {}) };

  for (const [skillId, bonus] of Object.entries(
    entry.extraEffects?.skills || {},
  )) {
    skillBonuses[skillId] = Math.max(skillBonuses[skillId] || 0, bonus);
  }

  for (const skillId of choice ? entry.skills || [] : []) {
    skillBonuses[skillId] = (skillBonuses[skillId] || 0) + choice!.bonus;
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
export function getPartnerEffects(entries: PartnerEntry[] = []) {
  const total = {
    defense: 0,
    savingThrows: 0,
    skillBonuses: {} as Record<string, number>,
  };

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

// Exigências do parceiro: divindade, classe, status divino ou devoção a um deus
// que tem paladinos.
export function isPartnerRequirementMet(
  partner: Partner,
  {
    deityId,
    classLevels,
    divineStatus,
  }: {
    deityId?: string | null;
    classLevels: Record<string, number>;
    divineStatus: number;
  },
) {
  const requirement = partner.requirement || {};

  return (
    (!requirement.deity || requirement.deity === deityId) &&
    (!requirement.classId || Boolean(classLevels[requirement.classId])) &&
    (!requirement.divineStatus || divineStatus > 0) &&
    (!requirement.paladinDeity ||
      Boolean(
        deities[deityId!] && deityAllowsClass(deities[deityId!]!, "paladin"),
      ))
  );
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
}: {
  entries?: PartnerEntry[];
  characterLevel?: number;
  divineStatus?: number;
  deityId?: string | null;
  classLevels?: Record<string, number>;
  originId?: string | null;
  originPartners?: Record<string, PartnerOptions>;
} = {}) {
  const errors: string[] = [];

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
    errors.push(ALIKUNHA_ERROR);
  }

  const seen = new Set<string>();

  entries.forEach((entry, index) => {
    const partner = partnerCatalog[entry?.id];
    const label = partner?.name || `parceiro ${index + 1}`;

    if (!partner) {
      errors.push(`Escolha um parceiro válido (${label}).`);
      return;
    }
    if (seen.has(entry.id) && !entry.fromOrigin && !entry.fromGrant) {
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

    if (
      !isPartnerRequirementMet(partner, { deityId, classLevels, divineStatus })
    ) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }

    const choice = getEntrySkillChoice(entry);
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
