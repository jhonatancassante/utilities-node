import { attributes } from "@/features/tormenta20-character-creator/lib/rules-engine/data/attributes.js";
import { deities } from "@/features/tormenta20-character-creator/lib/rules-engine/data/deities.js";
import { classes } from "@/features/tormenta20-character-creator/lib/rules-engine/data/classes.js";
import { origins } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origins.js";
import {
  getRaceFeatureDetails,
  races,
  racesWithFeatureDetails,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/races.js";
import { raceFeatureDescriptions } from "@/features/tormenta20-character-creator/lib/rules-engine/data/race-feature-descriptions.js";
import { skills } from "@/features/tormenta20-character-creator/lib/rules-engine/data/skills.js";
import { spells } from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";
import { generalPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/general-powers.js";
import { grantedPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/granted-powers.js";
import { tormentaPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/tormenta-powers.js";
import { originPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origin-powers.js";
import { originStartingEquipment } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origin-equipment.js";
import { weapons } from "@/features/tormenta20-character-creator/lib/rules-engine/data/weapons.js";
import { armors } from "@/features/tormenta20-character-creator/lib/rules-engine/data/armors.js";
import { equipmentItems } from "@/features/tormenta20-character-creator/lib/rules-engine/data/items.js";
import { ammunition } from "@/features/tormenta20-character-creator/lib/rules-engine/data/ammunition.js";
import { itemImprovements } from "@/features/tormenta20-character-creator/lib/rules-engine/data/item-improvements.js";
import { specialMaterials } from "@/features/tormenta20-character-creator/lib/rules-engine/data/special-materials.js";
import { classProgressions } from "@/features/tormenta20-character-creator/lib/rules-engine/data/class-progressions.js";
import { classPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/class-powers.js";
import { magicPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/magic-powers.js";

describe("catálogos de Tormenta20", () => {
  test("disponibiliza os seis atributos", () => {
    expect(attributes.names).toHaveLength(6);
  });

  test("disponibiliza as 17 raças e as 14 classes básicas", () => {
    expect(Object.keys(races)).toHaveLength(17);
    expect(Object.keys(classes)).toHaveLength(14);
  });

  test("fornece descrições para todas as habilidades raciais", () => {
    expect(Object.keys(raceFeatureDescriptions)).toHaveLength(55);

    for (const [raceId, race] of Object.entries(races)) {
      const featureDetails = getRaceFeatureDetails(raceId);

      expect(featureDetails).toHaveLength(race.features.length);
      expect(racesWithFeatureDetails[raceId].featureDetails).toEqual(
        featureDetails,
      );

      for (const feature of featureDetails) {
        expect(feature.name).toEqual(expect.any(String));
        expect(feature.description).toEqual(expect.any(String));
        expect(feature.description.trim().length).toBeGreaterThan(0);
      }
    }
  });

  test("explicita a restrição racial de Memória Póstuma", () => {
    expect(raceFeatureDescriptions["posthumous-memory"].description).toContain(
      "outra raça humanoide que não seja humana",
    );
  });

  test("identifica Luz como magia arcana em Magia das Fadas", () => {
    const feature = getRaceFeatureDetails("sylph").find(
      ({ id }) => id === "faerie-magic",
    );

    expect(feature.description).toContain("Luz é lançada como magia arcana");
  });

  test("preserva restrições e recuperação das habilidades raciais da v1.3", () => {
    expect(races.minotaur.traits.naturalWeapon).toMatchObject({
      extraAttackCost: 1,
      oncePerRound: true,
      requiresOtherWeaponAttack: true,
    });
    expect(races.trog.traits.naturalWeapon).toMatchObject({
      extraAttackCost: 1,
      oncePerRound: true,
      requiresOtherWeaponAttack: true,
    });
    expect(races.trog.traits.foulOdor).toMatchObject({
      activation: "standard",
      cost: 2,
      range: "close",
      excludedRaces: ["trog"],
      save: "fortitude",
      saveAgainst: "poison",
      difficultyAttribute: "constitution",
      duration: "1d6-rounds",
      successfulSaveImmunityDays: 1,
    });
    expect(races.medusa.traits.stunningGaze).toMatchObject({
      save: "fortitude",
      difficultyAttribute: "charisma",
      oncePerScene: true,
    });
    expect(races.golem.traits).toMatchObject({
      noBenefitFromFoodItems: true,
      restRequirement: {
        requiredInertHoursPerDay: 8,
        recoversHitPointsAndMana: true,
        ignoresRestQuality: true,
      },
    });
    const rubySteel = specialMaterials.find(({ id }) => id === "ruby-steel");
    expect(rubySteel.effect.weapon).toContain("imunidade a crítico de lefou");
    expect(rubySteel.effect.esoteric).toContain("imunidades a dano de lefou");
    expect(rubySteel.effect.weapon).not.toContain("lefeu");

    const redMatter = specialMaterials.find(({ id }) => id === "red-matter");
    expect(redMatter.effect.any).toContain(
      "–2 em testes de perícias baseadas em Carisma",
    );
    expect(redMatter.effect.armor).toContain("Lefou ignoram este efeito");
    expect(redMatter.effect.armor).not.toContain("Lefeu");

    const eternalIce = specialMaterials.find(({ id }) => id === "eternal-ice");
    expect(eternalIce.effect.armor).toContain("Redução de dano de fogo");

    expect(races.suraggel.sourcePage).toBe(30);
    expect(races.trog.sourcePage).toBe(31);
    expect(races.sylph.traits).toMatchObject({
      immuneToFallDamage: true,
      fallDamageImmunityEndsWhenUnconscious: true,
    });
    expect(races.osteon.traits.noBenefitFromFoodItems).toBe(true);
    expect(races.osteon.traits.restRequirement).toEqual({
      requiredHoursPerDay: 8,
      requiredEnvironment: ["starlight", "underground"],
      recoversHitPointsAndMana: true,
      ignoresRestQuality: true,
      failureEffect: "hunger",
    });
  });

  test("disponibiliza as perícias e origens do catálogo inicial", () => {
    expect(Object.keys(skills)).toHaveLength(29);
    expect(origins).toHaveLength(35);
    expect(Object.keys(deities)).toHaveLength(20);
  });
  test("confere os catálogos de poderes e progressões da edição v1.3", () => {
    expect(Object.keys(generalPowers)).toHaveLength(68);
    expect(
      Object.values(generalPowers).every(
        ({ description }) =>
          typeof description === "string" && description.length > 0,
      ),
    ).toBe(true);
    expect(generalPowers["desarmar-aprimorado"].description).toContain("1d8");
    expect(generalPowers["desarmar-aprimorado"].description).toContain("1d6");
    expect(Object.keys(grantedPowers)).toHaveLength(72);
    expect(
      Object.values(grantedPowers).every(
        ({ description }) =>
          typeof description === "string" && description.length > 0,
      ),
    ).toBe(true);
    expect(Object.keys(tormentaPowers)).toHaveLength(22);
    expect(
      Object.values(tormentaPowers).every(
        ({ description }) =>
          typeof description === "string" && description.length > 0,
      ),
    ).toBe(true);
    expect(Object.keys(originPowers)).toHaveLength(35);
    expect(
      Object.values(originPowers).every(
        ({ description }) =>
          typeof description === "string" && description.length > 0,
      ),
    ).toBe(true);
    expect(Object.keys(magicPowers)).toHaveLength(8);
    expect(
      Object.values(magicPowers).every(
        ({ description }) =>
          typeof description === "string" && description.length > 0,
      ),
    ).toBe(true);
    expect(Object.keys(classProgressions)).toHaveLength(14);
    expect(
      Object.values(classProgressions).every(
        ({ classPowerLevels, featuresByLevel }) =>
          classPowerLevels.length === 19 &&
          classPowerLevels.every((level, index) => level === index + 2) &&
          Object.entries(featuresByLevel).every(
            ([level, features]) =>
              Number(level) >= 1 &&
              Number(level) <= 20 &&
              Array.isArray(features) &&
              features.length > 0,
          ),
      ),
    ).toBe(true);
    expect(Object.keys(classPowers)).toHaveLength(14);
    expect(Object.values(classPowers).flat()).toHaveLength(296);
    expect(
      Object.values(classPowers)
        .flat()
        .every(
          ({ effectDescription }) =>
            typeof effectDescription === "string" &&
            effectDescription.length > 0,
        ),
    ).toBe(true);
  });

  test("confere as habilidades das armas conforme a edição v1.3", () => {
    const weaponsWithAbilities = Object.fromEntries(
      weapons
        .filter(({ abilities }) => abilities)
        .map(({ name, abilities }) => [name, abilities]),
    );

    expect(weaponsWithAbilities).toEqual({
      Bordão: ["Dupla"],
      Pique: ["Alongada"],
      Cimitarra: ["Ágil"],
      Mangual: ["Versátil"],
      Tridente: ["Versátil"],
      Alabarda: ["Alongada"],
      "Lança montada": ["Alongada"],
      Florete: ["Ágil"],
      Chicote: ["Ágil", "Versátil"],
      "Espada bastarda": ["Adaptável"],
      Katana: ["Adaptável", "Ágil"],
      "Corrente de espinhos": ["Ágil", "Dupla", "Versátil"],
      "Machado táurico": ["Desbalanceada"],
    });
  });

  test("confere os catálogos de equipamentos e melhorias", () => {
    expect(Object.keys(originStartingEquipment)).toHaveLength(35);
    expect(weapons).toHaveLength(40);
    expect(weapons.find(({ id }) => id === "spear").thrown).toBe(true);
    expect(weapons.find(({ id }) => id === "pike").reach).toBe(true);
    expect(weapons.find(({ id }) => id === "lance").reach).toBe(true);
    expect(weapons.find(({ id }) => id === "sling").usesStrengthForDamage).toBe(
      true,
    );
    expect(
      weapons.find(({ id }) => id === "longbow").usesStrengthForDamage,
    ).toBe(true);
    expect(weapons.find(({ id }) => id === "shortbow").mounted).toBe(true);
    expect(armors).toHaveLength(12);
    expect(equipmentItems).toHaveLength(121);
    expect(ammunition).toHaveLength(4);
    expect(itemImprovements).toHaveLength(29);
    expect(
      itemImprovements.find(({ id }) => id === "custom-fit").effect
        .armorPenalty,
    ).toBe(2);
    expect(specialMaterials).toHaveLength(6);
  });

  test("confere o catálogo completo de magias arcanas e divinas", () => {
    expect(spells.filter(({ type }) => type === "arcane")).toHaveLength(124);
    expect(spells.filter(({ type }) => type === "divine")).toHaveLength(102);
    expect(spells).toHaveLength(226);
    expect(new Set(spells.map(({ id }) => id)).size).toBe(198);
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

    expect(spellIds.has(races.suraggel.traits.aggelus.grantedSpell.id)).toBe(
      true,
    );

    expect(spellIds.has(races.suraggel.traits.sulfure.grantedSpell.id)).toBe(
      true,
    );
  });

  test("preserva o limite de Inteligência de Voz dos Monstros", () => {
    expect(grantedPowers["voz-dos-monstros"].description).toContain(
      "Inteligência –4 ou menor",
    );
  });
});

describe("auditoria dos catálogos de poderes", () => {
  test("registra Sabedoria como atributo-chave de todos os poderes concedidos", () => {
    expect(
      Object.values(grantedPowers).every(
        ({ keyAttribute }) => keyAttribute === "wisdom",
      ),
    ).toBe(true);
  });

  test("mantém os poderes concedidos alinhados às listas de cada divindade", () => {
    for (const [deityId, deity] of Object.entries(deities)) {
      for (const powerId of deity.grantedPowers) {
        const requirements = grantedPowers[powerId]?.requirements;
        const deityRequirements =
          requirements?.any ||
          requirements?.all?.find((requirement) => requirement.any)?.any ||
          [];

        expect(
          deityRequirements.map(({ deity: requiredDeity }) => requiredDeity),
        ).toContain(deityId);
      }
    }
  });

  test("todas as escolhas de poderes das origens existem em seus catálogos", () => {
    for (const origin of origins) {
      for (const powerId of origin.powers) {
        expect(
          originPowers[powerId] ||
            generalPowers[powerId] ||
            tormentaPowers[powerId],
        ).toBeDefined();
      }
    }
  });

  test("preserva custos e requisitos dos aprimoramentos mágicos", () => {
    expect(generalPowers["celebrar-ritual"].requirements.all).toEqual(
      expect.arrayContaining([
        { classFeature: "spellcasting" },
        { minLevel: 8 },
      ]),
    );
    expect(magicPowers["celebrar-ritual"].requirements.all).toEqual(
      expect.arrayContaining([
        { classFeature: "spellcasting" },
        { minLevel: 8 },
      ]),
    );
    expect(magicPowers["celebrar-ritual"].effect).toMatchObject({
      spellManaLimitMultiplier: 2,
      executionMinutes: 60,
      executionTimeRule: "one-hour-or-double-normal-time-whichever-is-longer",
      materialCostPerManaPoint: 10,
      cannotStoreInMagicItems: true,
    });
    expect(generalPowers["magia-acelerada"].description).toContain("+4 PM");
    expect(generalPowers["magia-ampliada"].description).toContain("+2 PM");
    expect(generalPowers["magia-discreta"].description).toContain("+2 PM");
  });

  test("preserva as correções textuais dos poderes concedidos", () => {
    expect(grantedPowers["almejar-o-impossivel"].description).toContain(
      "19 ou mais no dado",
    );
    expect(grantedPowers["transmissao-da-loucura"].description).toContain(
      "(CD Car)",
    );
    expect(grantedPowers["liberdade-divina"].description).toContain(
      "efeitos de movimento",
    );
  });
});
