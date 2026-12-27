import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

export function getOriginStartingEquipment(originId) {
  const equipment = originStartingEquipment[originId];

  if (!equipment) {
    throw new Error(
      `Equipamento inicial não encontrado para a origem: ${originId}.`,
    );
  }

  return equipment;
}

export function resolveOriginStartingEquipment({
  originId,
  choices = {},
  trainedSkillIds,
}) {
  const equipment = getOriginStartingEquipment(originId);
  const errors = [];
  const selected = [];

  equipment.forEach((entry, index) => {
    if (entry.chooseOne) {
      const choice = choices[index];

      if (!entry.chooseOne.includes(choice)) {
        errors.push(
          `Escolha uma opção válida para o item inicial ${index + 1}.`,
        );
        return;
      }

      selected.push({ item: choice });
      return;
    }

    if (entry.chooseItems) {
      const items = choices[index];

      if (
        !Array.isArray(items) ||
        items.length === 0 ||
        items.some(
          (item) =>
            !item ||
            typeof item.item !== "string" ||
            !item.item.trim() ||
            !Number.isFinite(item.value) ||
            item.value < 0,
        )
      ) {
        errors.push("Informe um ou mais itens válidos para a origem Amnésico.");
        return;
      }

      const totalValue = items.reduce((total, item) => total + item.value, 0);

      if (totalValue > entry.maximumTotalValue) {
        errors.push(
          `Os itens iniciais não podem ultrapassar T$ ${entry.maximumTotalValue}.`,
        );
        return;
      }

      selected.push(...items);
      return;
    }

    if (entry.chooseItem) {
      const item = choices[index];

      if (
        !item ||
        typeof item.item !== "string" ||
        !item.item.trim() ||
        !Number.isFinite(item.value) ||
        item.value < 0 ||
        item.value > entry.maximumValue
      ) {
        errors.push(`Escolha um item válido de até T$ ${entry.maximumValue}.`);
        return;
      }

      selected.push(item);
      return;
    }

    if (entry.chooseSkill) {
      const skillId = choices[index];
      const skill = typeof skillId === "string" ? skills[skillId] : null;
      const validSkill =
        Boolean(skill) &&
        (Array.isArray(entry.chooseSkill)
          ? entry.chooseSkill.includes(skillId)
          : skill.attribute === entry.chooseSkill);

      if (!validSkill) {
        errors.push("Escolha uma perícia válida para o benefício da origem.");
        return;
      }

      if (
        Array.isArray(trainedSkillIds) &&
        skill.trainedOnly &&
        !trainedSkillIds.includes(skillId)
      ) {
        errors.push(
          `A perícia ${skill.name} exige treinamento para receber o benefício do item.`,
        );
        return;
      }

      selected.push({ ...entry, selectedSkill: skillId });
      return;
    }

    selected.push(entry);
  });

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selected : [],
  };
}
