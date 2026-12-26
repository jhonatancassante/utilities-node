import { buildSheetView } from "@/features/character-sheet/lib/sheet-view.js";
import { collectEnchantmentEffects } from "@/features/character-sheet/lib/rules/enchantments.js";
import {
  getProficiencyLabel,
  getSkillName,
} from "@/features/character-sheet/lib/labels.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { spellManaCosts } from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

// Dados da ficha em PDF: só texto e números já calculados, sem React nem
// pdf-lib. Assim a ficha impressa e a da tela saem do mesmo cálculo e este
// módulo é testável sem navegador.

const RANGE_LABELS = Object.freeze({
  short: "Curto",
  medium: "Médio",
  long: "Longo",
  special: "Especial",
});

const DAMAGE_TYPE_LABELS = Object.freeze({
  slashing: "Corte",
  piercing: "Perfuração",
  bludgeoning: "Impacto",
  "slashing/piercing": "Corte/Perfuração",
  "bludgeoning/piercing": "Impacto/Perfuração",
  acid: "Ácido",
});

const WEAPONS_BY_ID = new Map(weapons.map((weapon) => [weapon.id, weapon]));

export function getTrainingBonus(level) {
  return level <= 6 ? 2 : level <= 14 ? 4 : 6;
}

function buildSkillRows({ rows, attributes, level }) {
  return rows.map((row) => {
    const catalogId = row.id.startsWith("craft-") ? "craft" : row.id;
    const attribute = skills[catalogId]?.attribute;
    const total = Number.isFinite(row.score) ? row.score : null;
    const halfLevel = Math.floor(level / 2);
    const attributeBonus = Number(attributes?.[attribute]) || 0;
    const training = row.trained ? getTrainingBonus(level) : 0;

    return {
      id: row.id,
      name: row.name || getSkillName(catalogId),
      attributeLabel: attribute ? ATTRIBUTE_LABELS[attribute] : "",
      trained: Boolean(row.trained),
      trainedOnly: Boolean(row.trainedOnly),
      armorPenalty: Boolean(skills[catalogId]?.armorPenalty),
      total,
      halfLevel,
      attributeBonus,
      training,
      other:
        total === null ? null : total - halfLevel - attributeBonus - training,
    };
  });
}

function buildAttacks({ equipmentItems, skillRows }) {
  const score = (id) => skillRows.find((row) => row.id === id)?.total ?? null;

  return (equipmentItems || [])
    .filter((entry) => entry.type === "weapon")
    .map((entry) => {
      const weapon = WEAPONS_BY_ID.get(entry.id);

      if (!weapon) {
        return null;
      }

      const ranged = weapon.group === "ranged";
      // Bônus fixos de ataque e dano da arma mágica e dos encantos (os
      // encantos não se acumulam: vale o maior de cada).
      const enchant = collectEnchantmentEffects(
        entry.enchantmentIds || [],
        "weapon",
      );
      const attackBonus = (weapon.attackBonus || 0) + enchant.attackBonus;
      const damageBonus = (weapon.damageBonus || 0) + enchant.damageBonus;
      const baseScore = score(ranged ? "aim" : "fight");

      return {
        name: entry.displayName || weapon.name,
        bonus: baseScore === null ? null : baseScore + attackBonus,
        damage: weapon.damage
          ? weapon.damage
              .split("/")
              .map((part) => (damageBonus ? `${part}+${damageBonus}` : part))
              .join("/")
          : "—",
        critical: weapon.critical || "—",
        type: DAMAGE_TYPE_LABELS[weapon.damageType] || "—",
        range: RANGE_LABELS[weapon.range] || "—",
      };
    })
    .filter(Boolean);
}

function buildProficiencies({ classLevels = {}, proficiencies = [] } = {}) {
  const ids = new Set(["simple-weapons", ...proficiencies]);

  Object.keys(classLevels).forEach((classId) =>
    (classes[classId]?.proficiencies || []).forEach((id) => ids.add(id)),
  );

  return [...ids].map(getProficiencyLabel);
}

/**
 * Monta o modelo da ficha em PDF a partir do estado da criação.
 *
 * @param {object} character Retorno de `useCharacterDraft`.
 */
export function buildCharacterPdfModel(character) {
  const { view, draft, selectedOrigin, selectedDeity, progressionSummary } =
    character;
  const sheet = buildSheetView(character);
  const attributes = view.summaryAttributes || {};
  const skillRows = buildSkillRows({
    rows: view.summarySkillRows,
    attributes,
    level: sheet.level,
  });
  const [race = "", ...classPart] = sheet.subtitle.split(" · ");

  return {
    name: sheet.name,
    imageUrl: sheet.imageUrl || "",
    race,
    classLabel: classPart.join(" · "),
    origin: selectedOrigin?.name || "",
    deity: selectedDeity?.name || "",
    level: sheet.level,
    attributes: ATTRIBUTE_IDS.map((id) => ({
      id,
      label: ATTRIBUTE_LABELS[id],
      value: attributes[id] ?? null,
    })),
    hitPoints: view.summaryHitPoints ?? null,
    mana: view.summaryMana ?? null,
    defense: sheet.defense,
    experience: sheet.experience,
    size: sheet.size,
    movement: sheet.movement,
    attacks: buildAttacks({
      equipmentItems: draft.equipment?.items,
      skillRows,
    }),
    proficiencies: buildProficiencies(progressionSummary || {}),
    skills: skillRows,
    powerGroups: [
      { label: "Habilidades raciais", entries: sheet.powerGroups.racial },
      {
        label: "Habilidades e poderes de classe",
        entries: sheet.powerGroups.classFeatures,
      },
      { label: "Poderes e benefícios", entries: sheet.powerGroups.powers },
    ].filter((group) => group.entries.length > 0),
    // `manaCost` é o custo básico do círculo, sem aprimoramentos.
    spells: sheet.spells.map((group) => ({
      ...group,
      spells: group.spells.map((spell) => ({
        ...spell,
        manaCost: spellManaCosts[spell.circle] ?? null,
      })),
    })),
    equipment: sheet.equipment,
    partners: [
      ...sheet.partnerGroups.partners.map((entry) => ({
        ...entry,
        kind: "partner",
      })),
      ...sheet.partnerGroups.mounts.map((entry) => ({
        ...entry,
        kind: "mount",
      })),
    ],
    money: sheet.money,
  };
}
