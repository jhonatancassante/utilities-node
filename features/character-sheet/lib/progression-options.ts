import { SPELL_SCHOOLS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  arcanistFamiliarOptions,
  barbarianTotems,
  druidAnimalCompanionTypes,
  druidWildShapeForms,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { trainerMascots } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

// Uma variante sempre tem a classe de que parte.
export const classOptions = Object.values(classes)
  .map((characterClass) =>
    characterClass.variant
      ? {
          ...characterClass,
          name: `${characterClass.name} (variante de ${classes[characterClass.baseClassId!]!.name})`,
        }
      : characterClass,
  )
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

// Opções como pares [valor, rótulo].
type OptionPair = [id: string, label: string];

export const hunterTerrainOptions: OptionPair[] = [
  ["aquatic", "Aquático"],
  ["arctic", "Ártico"],
  ["hill", "Colina"],
  ["desert", "Deserto"],
  ["forest", "Floresta"],
  ["mountain", "Montanha"],
  ["swamp", "Pântano"],
  ["plains", "Planície"],
  ["underground", "Subterrâneo"],
  ["urban", "Urbano"],
  ["tormenta", "Área de Tormenta"],
];
export const skillOptions = Object.values(skills).sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);
export const spellSchoolOptions = Object.entries(SPELL_SCHOOLS);
export const extraPowerOptions: Record<
  string,
  { key: string; label: string; options: OptionPair[] }
> = {
  "foco-em-magia": {
    key: "schoolId",
    label: "Escola de magia escolhida",
    options: spellSchoolOptions,
  },
  "school-specialist": {
    key: "schoolId",
    label: "Escola de magia escolhida",
    options: spellSchoolOptions,
  },
  familiar: {
    key: "familiarId",
    label: "Benefício do familiar",
    options: Object.entries(arcanistFamiliarOptions).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  "spirit-totem": {
    key: "totemId",
    label: "Animal totêmico",
    options: Object.entries(barbarianTotems).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  mascot: {
    key: "mascotId",
    label: "Mascote",
    options: Object.entries(trainerMascots).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  "animal-companion": {
    key: "companionType",
    label: "Tipo de companheiro animal",
    options: Object.entries(druidAnimalCompanionTypes).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  automaton: {
    key: "automatonType",
    label: "Tipo do autômato",
    options: [
      ["helper", "Ajudante"],
      ["assassin", "Assassino"],
      ["shooter", "Atirador"],
      ["combatant", "Combatente"],
      ["guardian", "Guardião"],
      ["mount", "Montaria"],
      ["watcher", "Vigilante"],
    ],
  },
  parceiro: {
    key: "partnerType",
    label: "Tipo do parceiro",
    options: [
      ["helper", "Ajudante"],
      ["adept", "Adepto"],
      ["assassin", "Assassino"],
      ["shooter", "Atirador"],
      ["combatant", "Combatente"],
      ["destroyer", "Destruidor"],
      ["strong", "Fortão"],
      ["guardian", "Guardião"],
      ["summoner", "Magivocador"],
      ["medic", "Médico"],
      ["tracker", "Perseguidor"],
      ["watcher", "Vigilante"],
    ],
  },
  "wild-shape": {
    key: "formId",
    label: "Forma selvagem",
    options: Object.entries(druidWildShapeForms).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
};
