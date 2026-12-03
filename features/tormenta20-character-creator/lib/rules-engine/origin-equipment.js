import { originStartingEquipment } from "./data/origin-equipment.js";

export function getOriginStartingEquipment(originId) {
  const equipment = originStartingEquipment[originId];

  if (!equipment) {
    throw new Error(`Equipamento inicial não encontrado para a origem: ${originId}.`);
  }

  return equipment;
}

export function resolveOriginStartingEquipment({ originId, choices = {} }) {
  const equipment = getOriginStartingEquipment(originId);
  const errors = [];
  const selected = [];

  equipment.forEach((entry, index) => {
    if (entry.chooseOne) {
      const choice = choices[index];

      if (!entry.chooseOne.includes(choice)) {
        errors.push(`Escolha uma opção válida para o item inicial ${index + 1}.`);
        return;
      }

      selected.push({ item: choice });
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
