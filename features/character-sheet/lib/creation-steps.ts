// Etapas do passo a passo de criação. Cada etapa lista os campos que mostra; a
// validação diz de que campo é cada pendência (`{ field, message }`). O que não
// tem campo cai na revisão final, então nada passa sem ser notado.

import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.ts";
import { getRaceModifierSlots } from "@/features/character-sheet/lib/rules/attributes.ts";
import {
  raceAllowsOrigin,
  raceHasCreationChoices,
} from "@/features/character-sheet/lib/rules/choices.ts";
import type { Issue } from "@/features/character-sheet/lib/rules/issues.ts";

export type CreationStep = {
  id: string;
  label: string;
  fields: string[];
};

export const CREATION_STEPS: readonly CreationStep[] = Object.freeze([
  {
    id: "basics",
    label: "Identidade e raça",
    fields: [
      "name",
      "image",
      "race",
      "class",
      "origin",
      "classPath",
      "bloodline",
      "schools",
      "spells",
      "companion",
      "prototypeType",
      "prototypeItem",
      "prototypeItems",
      "age",
    ],
  },
  { id: "attributes", label: "Atributos", fields: ["attributes"] },
  {
    id: "origin",
    label: "Origem",
    fields: ["originBenefits", "craft-originSkills", "craft-gameMasterSkill"],
  },
  {
    id: "deity",
    label: "Divindade",
    fields: ["deity", "pantheonEnergy", "fundamentalist", "deityPowers"],
  },
  {
    id: "race",
    label: "Escolhas da raça",
    fields: [
      "raceAttributes",
      "versatility",
      "craft-versatilitySkills",
      "deformity",
      "vanguardCraft",
      "racialSkills",
      "craft-racialSkills",
      "raceChoices",
      "craft-posthumousMemory",
    ],
  },
  {
    id: "skills",
    label: "Perícias",
    fields: [
      "craft-fixedClassSkills",
      "classSkillGroups",
      "craft-classSkillGroupSelections",
      "classSkills",
      "craft-classSkills",
      "intelligenceSkills",
      "craft-intelligenceSkills",
      "specialist",
    ],
  },
  {
    id: "equipment",
    label: "Equipamento",
    fields: [
      "originEquipment",
      "inventory",
      "enchantments",
      "hands",
      "armor",
      "shield",
      "load",
      "money",
    ],
  },
  { id: "partners", label: "Parceiros e montaria", fields: ["partners"] },
  { id: "review", label: "Revisão", fields: [] },
]);

// Raças que não escolhem origem (como o golem) não passam pela etapa de
// origem, e raças sem escolhas próprias (como o anão) não passam pela etapa
// de escolhas da raça: elas somem do passo a passo e os erros delas caem na
// revisão.
// Com raças abertas, a etapa de escolhas da raça também aparece nas raças que
// têm modificadores de atributo fixos, para distribuí-los.
// No 1º nível, a de parceiros só aparece para quem tem ou recebe algum.
export function getCreationSteps(
  raceId: string,
  {
    openRaces = false,
    ageBracket,
    level = 1,
    showPartners = false,
  }: {
    openRaces?: boolean;
    ageBracket?: string;
    level?: number;
    showPartners?: boolean;
  } = {},
) {
  return CREATION_STEPS.filter(
    ({ id }) =>
      (id !== "origin" ||
        (raceAllowsOrigin(raceId) && ageAllowsOrigin(ageBracket))) &&
      (id !== "race" ||
        raceHasCreationChoices(raceId) ||
        (openRaces && getRaceModifierSlots(raceId).length > 0)) &&
      (id !== "partners" || level > 1 || showPartners),
  );
}

// Agrupa as pendências por etapa, sem repetir textos na mesma etapa. A revisão
// recebe as que nenhuma etapa visível mostra.
export function groupErrorsByStep(
  issues: readonly Issue[],
  steps = CREATION_STEPS,
): Record<string, string[]> {
  const groups = Object.fromEntries(
    steps.map(({ id }) => [id, new Set<string>()]),
  );

  for (const { field, message } of issues) {
    // Sem campo (`null`), nenhuma etapa a mostra.
    const step = steps.find(({ fields }) => fields.includes(field!));

    groups[step?.id ?? "review"]!.add(message);
  }

  return Object.fromEntries(
    Object.entries(groups).map(([id, messages]) => [id, [...messages]]),
  );
}

// Junta as pendências sem repetir. A evolução confere as magias de novo, com a
// classe na frente ("Bardo: ...") e a conta do nível atual: quando ela já cobra
// a classe inicial, as magias iniciais não entram.
export function mergeErrors({
  className,
  errors,
  spellErrors,
  progressionErrors,
}: {
  className: string | undefined;
  errors: readonly string[];
  spellErrors: readonly string[];
  progressionErrors: readonly string[];
}) {
  const checkedByProgression = progressionErrors.some((error) =>
    error.startsWith(`${className}: `),
  );

  return [
    ...new Set([
      ...errors,
      ...(checkedByProgression ? [] : spellErrors),
      ...progressionErrors,
    ]),
  ];
}

// A etapa de índice `index` só pode avançar quando nela não há pendências.
// Na revisão, qualquer pendência (inclusive da evolução) bloqueia.
export function canAdvanceFrom(
  index: number,
  issues: readonly Issue[],
  extraErrors: readonly string[] = [],
  steps = CREATION_STEPS,
) {
  const step = steps[index];

  if (!step) {
    return false;
  }

  if (step.id === "review") {
    return issues.length === 0 && extraErrors.length === 0;
  }

  return groupErrorsByStep(issues, steps)[step.id]!.length === 0;
}
