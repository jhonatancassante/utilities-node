import {
  getClassName,
  getDeityName,
  getDistinctionName,
  getFeatureLabel,
  getPowerName,
  getProficiencyLabel,
  getSkillName,
  SKILL_REQUIREMENT_SPECIALIZATION_LABELS,
} from "@/features/character-sheet/lib/labels.ts";
import {
  ARCANIST_PATH_LABELS,
  ATTRIBUTE_LABELS,
  type ArcanistPath,
} from "@/features/character-sheet/lib/rules/constants.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  classPowers,
  sorcererBloodlines,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";

// Texto em português dos pré-requisitos de poderes, para a interface.

function getSkillRequirementName(skillId: string) {
  const [baseSkillId, specialization] = skillId.split("-", 2) as [
    string,
    string | undefined,
  ];
  const skillName =
    skills[skillId]?.name || skills[baseSkillId]?.name || skillId;

  return specialization
    ? `${skillName} (${SKILL_REQUIREMENT_SPECIALIZATION_LABELS[specialization] || specialization})`
    : skillName;
}

export function describeClassPowerRequirement(
  requirement: string,
  classId: string,
): string {
  if (requirement.startsWith("class-feature:")) {
    const [, requiredClassId, featureId, expectedValue] = requirement.split(
      ":",
    ) as [string, string, string, string];
    const className = classes[requiredClassId]?.name || requiredClassId;
    if (requiredClassId === "trainer" && featureId === "mount") {
      return "Melhor amigo montaria";
    }
    const featureName =
      (
        {
          knightPath: "Caminho do Cavaleiro",
          training: "Treino Especializado",
        } as Record<string, string>
      )[featureId] || featureId;
    const optionName =
      (
        {
          mount: "Montaria",
          bastion: "Bastião",
          numbers: "Conquistar pelos Números",
        } as Record<string, string>
      )[expectedValue] || expectedValue;
    return featureName + " (" + className + "): " + optionName;
  }

  if (requirement.startsWith("devotee-except:")) {
    return "Devoto de uma divindade (exceto Lena e Marah)";
  }

  if (requirement.startsWith("class-level:")) {
    return (
      "Nível " +
      requirement.split(":")[1] +
      " de " +
      (classes[classId]?.name || "classe")
    );
  }

  if (requirement.startsWith("attribute:")) {
    const [, attribute, minimum] = requirement.split(":") as [
      string,
      AttributeId,
      string,
    ];
    return (ATTRIBUTE_LABELS[attribute] || attribute) + " " + minimum;
  }

  if (requirement.startsWith("spell:")) {
    const spellId = requirement.slice(6);

    return (
      "Magia: " +
      (spells.find((spell) => spell.id === spellId)?.name || spellId)
    );
  }

  if (requirement.startsWith("trained:")) {
    const skillId = requirement.slice(8);
    return "Treinamento em " + getSkillRequirementName(skillId);
  }

  if (requirement.startsWith("path:")) {
    const paths = requirement
      .slice(5)
      .split("-or-")
      .map((path) => ARCANIST_PATH_LABELS[path as ArcanistPath] || path);
    return "Caminho: " + paths.join(" ou ");
  }

  if (requirement.startsWith("power:")) {
    const names = requirement
      .slice(6)
      .split("-or-")
      .map((id) => {
        const classPower = Object.values(classPowers)
          .flat()
          .find((power) => power.id === id);
        return (
          classPower?.name ||
          generalPowers[id]?.name ||
          tormentaPowers[id]?.name ||
          grantedPowers[id]?.name ||
          spells.find((spell) => spell.id === id)?.name ||
          id
        );
      });
    return "Poder: " + names.join(" ou ");
  }

  if (requirement.startsWith("bloodline:")) {
    const id = requirement.slice("bloodline:".length);
    return (
      "Linhagem: " +
      (sorcererBloodlines[id as keyof typeof sorcererBloodlines]?.name || id)
    );
  }

  if (requirement.startsWith("druid-of:")) {
    const deityId = requirement.slice("druid-of:".length);
    return (
      "Druida de " + (deityId === "arton" ? "Arton" : getDeityName(deityId))
    );
  }

  if (requirement.startsWith("not-power:")) {
    return describeClassPowerRequirement(
      requirement.slice("not-".length),
      classId,
    ).replace("Poder: ", "Não ter o poder: ");
  }

  if (requirement.startsWith("prefix:")) {
    const [, prefix, minimum] = requirement.split(":") as [
      string,
      string,
      string,
    ];
    const label = (
      {
        "stance-": "Posturas de Combate",
        "combo-": "poderes de Combo",
      } as Record<string, string | undefined>
    )[prefix];
    return `Quantidade de ${label || prefix}: ${minimum}`;
  }

  const labels: Record<string, string> = {
    "major-deity-devotee": "Devoto de uma divindade maior",
    devotee: "Devoto de uma divindade",
    "musical-instrument": "Instrumento musical",
    "shield-proficiency": "Proficiência com escudos",
    "heavy-armor": "Armadura pesada",
    "any-mass-power": "Poder de massa",
  };

  return labels[requirement] || requirement;
}

function powerCategoryLabel(category: string) {
  return (
    (
      {
        combat: "combate",
        destiny: "destino",
        magic: "magia",
        tormenta: "Tormenta",
        race: "raça",
        group: "grupo",
      } as Record<string, string>
    )[category] || category
  );
}

const raceNames = (ids: string[]) =>
  ids.map((id) => races[id]?.name ?? id).join(" ou ");

export function formatGeneralPowerRequirement(requirement: string): string {
  const raceMatch = requirement.match(/^raça (.+)$/);
  if (raceMatch && !raceMatch[1]!.startsWith("diferente de ")) {
    return `Raça: ${raceNames(raceMatch[1]!.split(" ou "))}`;
  }

  const notRaceMatch = requirement.match(/^raça diferente de (.+)$/);
  if (notRaceMatch) {
    return `Raça diferente de ${raceNames(notRaceMatch[1]!.split(" ou "))}`;
  }

  const raceChoiceMatch = requirement.match(
    /^(lineage|elementalResistance) (.+)$/,
  );
  if (raceChoiceMatch) {
    const [, key, values] = raceChoiceMatch as unknown as [
      string,
      string,
      string,
    ];
    return `${key === "lineage" ? "Linhagem" : "Elemento"}: ${values.split(" ou ").join(" ou ")}`;
  }

  const pathMatch = requirement.match(/^caminho (\w+): (.+)$/);
  if (pathMatch) {
    const pathNames: Record<string, string> = {
      wizard: "Mago",
      witch: "Bruxo",
      sorcerer: "Feiticeiro",
    };

    return `Caminho do ${getClassName(pathMatch[1]!)}: ${pathMatch[2]!
      .split(" ou ")
      .map((path) => pathNames[path] || path)
      .join(" ou ")}`;
  }

  const groupMatch = requirement.match(/^povo (.+)$/);
  if (groupMatch) {
    return `Povo ${groupMatch[1]!.charAt(0).toUpperCase()}${groupMatch[1]!.slice(1)}`;
  }

  const maximumMatch = requirement.match(/^(\w+) (-?\d+) ou menor$/);
  if (maximumMatch) {
    return `${ATTRIBUTE_LABELS[maximumMatch[1] as AttributeId] || maximumMatch[1]!} ${maximumMatch[2]!} ou menor`;
  }

  const attributeMatch = requirement.match(/^(\w+) (\d+)$/);
  if (attributeMatch) {
    const [, attributeId, minimum] = attributeMatch as unknown as [
      string,
      AttributeId,
      string,
    ];
    return `${ATTRIBUTE_LABELS[attributeId] || attributeId} ${minimum}`;
  }

  const characterLevelMatch = requirement.match(/^nível de personagem (\d+)$/);
  if (characterLevelMatch) {
    return `${characterLevelMatch[1]!}º nível de personagem`;
  }

  const classLevelMatch = requirement.match(/^nível (\d+) na classe (.+)$/);
  if (classLevelMatch) {
    const [, level, classId] = classLevelMatch as unknown as [
      string,
      string,
      string,
    ];
    return `${level}º nível de ${getClassName(classId)}`;
  }

  const powerMatch = requirement.match(/^poder (.+)$/);
  if (powerMatch) {
    const powerId = powerMatch[1]!;
    const classPower = Object.values(classPowers)
      .flat()
      .find((power) => power.id === powerId);
    const powerName =
      generalPowers[powerId]?.name ||
      tormentaPowers[powerId]?.name ||
      grantedPowers[powerId]?.name ||
      distinctionPowers[powerId]?.name ||
      classPower?.name ||
      spells.find((spell) => spell.id === powerId)?.name;
    return powerName || powerId;
  }

  const skillMatch = requirement.match(/^treinamento em (.+)$/);
  if (skillMatch) {
    const skillId = skillMatch[1]!;
    if (skillId === "chosen-skill") {
      return "Treinamento na perícia escolhida";
    }
    return `Treinamento em ${getSkillRequirementName(skillId)}`;
  }

  const proficiencyMatch = requirement.match(/^proficiência: (.+)$/);
  if (proficiencyMatch) {
    const proficiencyId = proficiencyMatch[1]!;
    return `Proficiência em ${getProficiencyLabel(proficiencyId).toLocaleLowerCase("pt-BR")}`;
  }

  const deityMatch = requirement.match(/^devoção a (.+)$/);
  if (deityMatch) {
    const deityId = deityMatch[1]!;
    return `Devoção a ${getDeityName(deityId)}`;
  }

  const classMatch = requirement.match(/^classe (.+)$/);
  if (classMatch) {
    const classId = classMatch[1]!;
    return getClassName(classId);
  }

  const featureMatch = requirement.match(/^habilidade de classe (.+)$/);
  if (featureMatch) {
    const featureId = featureMatch[1]!;
    return getFeatureLabel(featureId);
  }

  const alternativeMatch = requirement.match(
    /^um dos seguintes requisitos: (.+)$/,
  );
  if (alternativeMatch) {
    // Sem repetir nomes: o Abençoado do Paladino e o do Santo são ids distintos.
    return [
      ...new Set(
        alternativeMatch[1]!.split(" ou ").map(formatGeneralPowerRequirement),
      ),
    ].join(" ou ");
  }

  const distinctionMatch = requirement.match(/^distinção (.+)$/);
  if (distinctionMatch) {
    return `Distinção ${getDistinctionName(distinctionMatch[1]!)}`;
  }

  const distinctionPowersMatch = requirement.match(
    /^(\d+) poderes da distinção (.+)$/,
  );
  if (distinctionPowersMatch) {
    return `${distinctionPowersMatch[1]!} poderes da distinção ${getDistinctionName(distinctionPowersMatch[2]!)}`;
  }

  const spellMatch = requirement.match(/^magia (.+)$/);
  if (spellMatch) {
    return `Magia ${getPowerName(spellMatch[1]!)}`;
  }

  const categoryPowersMatch = requirement.match(/^(\d+) poderes de (.+)$/);
  if (categoryPowersMatch) {
    return `${categoryPowersMatch[1]!} poderes de ${powerCategoryLabel(categoryPowersMatch[2]!)}`;
  }

  const tormentaPowersMatch = requirement.match(/^(\d+) poderes da Tormenta$/);
  if (tormentaPowersMatch) {
    return `${tormentaPowersMatch[1]!} poderes da Tormenta`;
  }

  return requirement;
}

// Requisito que falta a um poder na criação (nível 1), no texto curto usado
// nas listas de poderes da criação de personagem.
export function formatMissingPowerRequirement(requirement: string) {
  const levelMatch = requirement.match(/^nível de personagem (\d+)$/);
  if (levelMatch) {
    return levelMatch[1]! + "º nível de personagem";
  }

  const powerMatch = requirement.match(/^poder (.+)$/);
  if (powerMatch) {
    const id = powerMatch[1]!;
    return getPowerName(id);
  }

  const skillMatch = requirement.match(/^treinamento em (.+)$/);
  if (skillMatch) {
    const id = skillMatch[1]!;
    return getSkillName(id);
  }

  const attributeMatch = requirement.match(/^(\w+) (\d+)$/);
  if (attributeMatch) {
    const attribute = ATTRIBUTE_LABELS[attributeMatch[1] as AttributeId];
    return attribute ? attribute + " " + attributeMatch[2]! : requirement;
  }

  if (requirement.startsWith("proficiência: ")) {
    const id = requirement.slice("proficiência: ".length);
    return (
      "proficiência em " + getProficiencyLabel(id).toLocaleLowerCase("pt-BR")
    );
  }

  if (requirement.startsWith("habilidade de classe ")) {
    const id = requirement.slice("habilidade de classe ".length);
    return getFeatureLabel(id);
  }

  if (requirement.startsWith("devoção a ")) {
    const id = requirement.slice("devoção a ".length);
    return "devoção a " + getDeityName(id);
  }

  if (requirement.startsWith("classe ")) {
    const id = requirement.slice("classe ".length);
    return getClassName(id);
  }

  return requirement;
}
