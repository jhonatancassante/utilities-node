import { attributes } from "@/features/tormenta20-character-creator/lib/rules-engine/data/attributes.js";
import { deities } from "@/features/tormenta20-character-creator/lib/rules-engine/data/deities.js";
import { classes } from "@/features/tormenta20-character-creator/lib/rules-engine/data/classes.js";
import { origins } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origins.js";
import { races } from "@/features/tormenta20-character-creator/lib/rules-engine/data/races.js";
import { skills } from "@/features/tormenta20-character-creator/lib/rules-engine/data/skills.js";
import { spells } from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";

describe("catálogos de Tormenta20", () => {
  test("disponibiliza os seis atributos", () => {
    expect(attributes.names).toHaveLength(6);
  });

  test("disponibiliza as 17 raças e as 14 classes básicas", () => {
    expect(Object.keys(races)).toHaveLength(17);
    expect(Object.keys(classes)).toHaveLength(14);
  });

  test("disponibiliza as perícias e origens do catálogo inicial", () => {
    expect(Object.keys(skills)).toHaveLength(29);
    expect(origins).toHaveLength(35);
    expect(Object.keys(deities)).toHaveLength(20);
  });
  test("todas as magias raciais apontam para magias catalogadas", () => {
    const spellIds = new Set(spells.map(({ id }) => id));

    expect(
      races.merfolk.choices.songOfTheSeas.every((id) => spellIds.has(id)),
    ).toBe(true);

    expect(
      races.sylph.choices.faerieMagic.every((id) => spellIds.has(id)),
    ).toBe(true);

    expect(
      races.dahllan.traits.grantedSpells.every(({ id }) => spellIds.has(id)),
    ).toBe(true);

    expect(
      spellIds.has(races.suraggel.traits.aggelus.grantedSpell.id),
    ).toBe(true);

    expect(
      spellIds.has(races.suraggel.traits.sulfure.grantedSpell.id),
    ).toBe(true);
  });

});
