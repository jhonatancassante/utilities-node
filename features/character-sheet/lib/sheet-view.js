import { spellsByName } from "@/features/character-sheet/lib/spell-options.js";
import { getInventoryItemName } from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

// Dados prontos para a ficha final (abas Defesa, Poderes, Magias e
// Equipamento). Só monta e formata o que o motor de regras já calculou.

export const SIZE_LABELS = Object.freeze({
  tiny: "Minúsculo",
  small: "Pequeno",
  medium: "Médio",
  large: "Grande",
  huge: "Enorme",
  colossal: "Colossal",
});

// Magias arcanas e divinas compartilham o id: vale a primeira da lista.
const SPELLS_BY_ID = new Map();
for (const spell of spellsByName) {
  if (!SPELLS_BY_ID.has(spell.id)) {
    SPELLS_BY_ID.set(spell.id, spell);
  }
}
const ARMORS_BY_ID = new Map(armors.map((armor) => [armor.id, armor]));

// 1 quadrado equivale a 1,5 m.
export function metersToSquares(meters) {
  return Math.round((meters / 1.5) * 10) / 10;
}

function movementRow(label, meters) {
  return { label, meters, squares: metersToSquares(meters) };
}

export function buildMovementRows(movement) {
  if (!movement) {
    return [];
  }

  const rows = [movementRow("Terrestre", movement.land)];

  if (movement.climbing) {
    rows.push(movementRow("Escalada", movement.climbing));
  }

  if (movement.swimming) {
    rows.push(movementRow("Natação", movement.swimming));
  }

  if (movement.flight) {
    rows.push(movementRow("Voo", movement.flight.movement));
  }

  return rows;
}

export function buildDefenseBreakdown({ defense, equipmentLoad }) {
  if (defense === undefined || defense === null) {
    return null;
  }

  const armor = equipmentLoad?.armorDefense || 0;
  const shield = equipmentLoad?.shieldDefense || 0;

  return {
    total: defense,
    base: 10,
    armor,
    shield,
    // Atributos, habilidades e itens que somam à Defesa.
    other: defense - 10 - armor - shield,
    armorPenalty: equipmentLoad?.armorPenalty || 0,
  };
}

export function buildKnownSpells(knownSpellsByClass = {}) {
  return Object.entries(knownSpellsByClass).flatMap(([classId, ids]) => {
    const spells = (ids || [])
      .map((id) => SPELLS_BY_ID.get(id))
      .filter(Boolean)
      .map((spell) => ({
        id: spell.id,
        name: spell.name,
        circle: spell.circle,
        description: spell.description || "",
      }))
      .sort(
        (a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt-BR"),
      );

    return spells.length > 0
      ? [{ classId, className: classes[classId]?.name || classId, spells }]
      : [];
  });
}

export function buildEquipmentList(equipment, equipmentLoad) {
  const armor = ARMORS_BY_ID.get(equipment?.armorId);
  const shield = ARMORS_BY_ID.get(equipment?.shieldId);

  return {
    armorName: armor?.name || "",
    shieldName: shield?.name || "",
    items: (equipment?.items || []).map((entry) => ({
      name: getInventoryItemName(entry),
      quantity: entry.quantity ?? 1,
    })),
    carriedSpaces: equipmentLoad?.carriedSpaces ?? null,
    carryingCapacity: equipmentLoad?.carryingCapacity ?? null,
    overloaded: Boolean(equipmentLoad?.overloaded),
  };
}

export function buildSheetView(character) {
  const { draft, validation, progressionSummary, view, selectedRace } =
    character;
  const stats = progressionSummary?.stats ?? validation.derivedStats;
  const equipmentLoad =
    progressionSummary?.equipmentLoad ?? validation.equipmentLoad;

  return {
    name: draft.name.trim() || "Personagem sem nome",
    imageUrl: draft.imageUrl,
    subtitle: `${selectedRace?.name || "Raça"} · ${view.summaryClassLabel}`,
    level: view.summaryLevel,
    size: SIZE_LABELS[stats?.size] || "—",
    movement: buildMovementRows(stats?.movement),
    defense: buildDefenseBreakdown({
      defense: view.summaryDefense,
      equipmentLoad,
    }),
    spells: buildKnownSpells(draft.knownSpellsByClass),
    equipment: buildEquipmentList(draft.equipment, equipmentLoad),
  };
}
