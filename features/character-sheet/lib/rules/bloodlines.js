import { sorcererBloodlines } from "./data/class-powers/index.js";
import { spells } from "./data/spells/index.js";

export function resolveSorcererBloodline({
  bloodlineId,
  tier = "basic",
  classLevel = 1,
  characterChoices = {},
  knownSpellIds = [],
}) {
  const bloodline = sorcererBloodlines[bloodlineId];

  if (!bloodline) {
    return {
      valid: false,
      errors: ["Escolha uma linhagem sobrenatural válida."],
    };
  }
  if (!["basic", "improved", "superior"].includes(tier)) {
    return { valid: false, errors: ["Patamar de linhagem inválido."] };
  }

  const errors = [];
  const selected = { bloodlineId, tier };

  if (tier === "improved" && classLevel < 6) {
    errors.push("A herança aprimorada exige pelo menos 6 níveis de arcanista.");
  }
  if (tier === "superior" && classLevel < 11) {
    errors.push("A herança superior exige pelo menos 11 níveis de arcanista.");
  }
  if (tier === "superior" && !characterChoices.hasImprovedHeritage) {
    errors.push("A herança superior exige Herança Aprimorada.");
  }

  if (
    bloodlineId === "draconic" &&
    !bloodline.damageTypes.includes(characterChoices.damageType)
  ) {
    errors.push("Escolha um tipo de dano válido para a linhagem dracônica.");
  }

  if (bloodlineId === "fey" && tier === "basic") {
    const selectedSpell = spells.find(
      (spell) => spell.id === characterChoices.spellId,
    );
    if (
      !selectedSpell ||
      selectedSpell.circle !== 1 ||
      !["enchantment", "illusion"].includes(selectedSpell.school)
    ) {
      errors.push(
        "Escolha uma magia arcana ou divina de 1º círculo de Encantamento ou Ilusão.",
      );
    }
  }

  if (bloodlineId === "red" && tier === "improved") {
    if (
      !Array.isArray(characterChoices.spellIds) ||
      characterChoices.spellIds.length !== characterChoices.tormentaPowerCount
    ) {
      errors.push("Escolha uma magia para cada poder da Tormenta que possuir.");
    } else if (
      new Set(characterChoices.spellIds).size !==
      characterChoices.spellIds.length
    ) {
      errors.push(
        "As magias escolhidas para a linhagem rubra devem ser diferentes.",
      );
    } else if (
      characterChoices.spellIds.some(
        (id) => !spells.some((spell) => spell.id === id),
      )
    ) {
      errors.push("Escolha magias válidas para a linhagem rubra.");
    } else if (
      characterChoices.spellIds.some((id) => !knownSpellIds.includes(id))
    ) {
      errors.push(
        "As magias da linhagem rubra devem estar entre as magias conhecidas do personagem.",
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selected : null,
    rules: bloodline[tier],
  };
}
