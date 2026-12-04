import {
  applyRaceModifiers,
} from "@/features/tormenta20-character-creator/lib/rules-engine/attributes.js";
import {
  calculateSkillBonus,
} from "@/features/tormenta20-character-creator/lib/rules-engine/calculations.js";
import {
  resolveRaceChoices,
} from "@/features/tormenta20-character-creator/lib/rules-engine/choices.js";
import {
  getRaceFeatureDetails,
  races,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/races.js";
import {
  raceFeatureDescriptions,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/race-feature-descriptions.js";

const zeroAttributes = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("auditoria das raças de Tormenta20 v1.3", () => {
  test("confere os modificadores de atributo das 17 raças", () => {
    const expected = {
      human: {},
      dwarf: { constitution: 2, wisdom: 1, dexterity: -1 },
      dahllan: { wisdom: 2, dexterity: 1, intelligence: -1 },
      elf: { intelligence: 2, dexterity: 1, constitution: -1 },
      goblin: { dexterity: 2, intelligence: 1, charisma: -1 },
      lefou: { charisma: -1 },
      minotaur: { strength: 2, constitution: 1, wisdom: -1 },
      qareen: { charisma: 2, intelligence: 1, wisdom: -1 },
      golem: { strength: 2, constitution: 1, charisma: -1 },
      hynne: { dexterity: 2, charisma: 1, strength: -1 },
      kliren: { intelligence: 2, charisma: 1, strength: -1 },
      medusa: { dexterity: 2, charisma: 1 },
      osteon: { constitution: -1 },
      merfolk: {},
      sylph: { charisma: 2, dexterity: 1, strength: -2 },
      suraggel: {},
      trog: { constitution: 2, strength: 1, intelligence: -1 },
    };
    const expectedFeatures = {
      human: ["versatile"],
      dwarf: [
        "rock-knowledge",
        "slow-and-steady",
        "tough-as-stone",
        "heredrimm-tradition",
      ],
      dahllan: ["friend-of-plants", "allihanna-armor", "wild-empathy"],
      elf: ["grace-of-glorienn", "magical-blood", "elven-senses"],
      goblin: ["ingenious", "spelunker", "slender-pest", "street-rat"],
      lefou: ["spawn-of-tormenta", "deformity"],
      minotaur: ["horns", "rigid-hide", "scent", "fear-of-heights"],
      qareen: ["wishes", "elemental-resistance", "mystic-tattoo"],
      golem: [
        "chassis",
        "artificial-creature",
        "created-purpose",
        "elemental-source",
      ],
      hynne: ["thrower", "small-and-stout", "saving-luck"],
      kliren: ["hybrid", "ingenuity", "fragile-bones", "vanguard"],
      medusa: ["spawn-of-megalokk", "venomous-nature", "stunning-gaze"],
      osteon: [
        "bone-armor",
        "posthumous-memory",
        "skeletal-nature",
        "price-of-undeath",
      ],
      merfolk: [
        "song-of-the-seas",
        "master-of-the-trident",
        "amphibious-transformation",
      ],
      sylph: ["butterfly-wings", "nature-spirit", "faerie-magic"],
      suraggel: ["divine-heritage", "holy-light", "unholy-shadows"],
      trog: ["foul-odor", "bite", "reptilian", "cold-blooded"],
    };
    const expectedSourcePages = {
      human: 19,
      dwarf: 20,
      dahllan: 21,
      elf: 22,
      goblin: 23,
      lefou: 24,
      minotaur: 25,
      qareen: 26,
      golem: 27,
      hynne: 27,
      kliren: 28,
      medusa: 28,
      osteon: 29,
      merfolk: 29,
      sylph: 30,
      suraggel: 30,
      trog: 31,
    };

    expect(Object.keys(races)).toHaveLength(17);

    for (const [raceId, modifiers] of Object.entries(expected)) {
      expect(races[raceId].attributeModifiers).toEqual(modifiers);
      expect(races[raceId].features).toEqual(expectedFeatures[raceId]);
      expect(races[raceId].sourcePage).toBe(expectedSourcePages[raceId]);
    }

    expect(races.human.flexibleBonuses).toEqual({
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    });
    expect(races.lefou.flexibleBonuses.allowedAttributes).toEqual([
      "strength",
      "dexterity",
      "constitution",
      "intelligence",
      "wisdom",
    ]);
    expect(races.osteon.flexibleBonuses.allowedAttributes).toEqual([
      "strength",
      "dexterity",
      "intelligence",
      "wisdom",
      "charisma",
    ]);
    expect(races.merfolk.flexibleBonuses).toEqual({
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    });
    expect(races.suraggel.alternativeAttributeSets).toEqual({
      aggelus: { wisdom: 2, charisma: 1 },
      sulfure: { dexterity: 2, intelligence: 1 },
    });
  });

  test("aplica corretamente modificadores fixos, flexíveis e de linhagem", () => {
    const flexibleChoices = {
      human: ["strength", "dexterity", "constitution"],
      lefou: ["strength", "dexterity", "constitution"],
      osteon: ["strength", "dexterity", "wisdom"],
      merfolk: ["strength", "dexterity", "constitution"],
    };

    for (const [raceId, flexibleAttributes] of Object.entries(flexibleChoices)) {
      const result = applyRaceModifiers(zeroAttributes, raceId, {
        flexibleAttributes,
      });
      const expected = { ...zeroAttributes };

      for (const [attribute, modifier] of Object.entries(
        races[raceId].attributeModifiers,
      )) {
        expected[attribute] += modifier;
      }

      for (const attribute of flexibleAttributes) {
        expected[attribute] += 1;
      }

      expect(result).toEqual(expected);
    }

    expect(
      applyRaceModifiers(zeroAttributes, "suraggel", { lineage: "aggelus" }),
    ).toEqual({
      ...zeroAttributes,
      wisdom: 2,
      charisma: 1,
    });
    expect(
      applyRaceModifiers(zeroAttributes, "suraggel", { lineage: "sulfure" }),
    ).toEqual({
      ...zeroAttributes,
      dexterity: 2,
      intelligence: 1,
    });
  });

  test("associa as 55 habilidades às raças e respeita as habilidades condicionais do suraggel", () => {
    const associatedFeatureIds = Object.values(races).flatMap(
      (race) => race.features,
    );

    expect(new Set(associatedFeatureIds).size).toBe(55);
    expect(associatedFeatureIds.sort()).toEqual(
      Object.keys(raceFeatureDescriptions).sort(),
    );
    expect(races.suraggel.conditionalFeatures).toEqual({
      aggelus: ["holy-light"],
      sulfure: ["unholy-shadows"],
    });
    expect(getRaceFeatureDetails("suraggel", {}).map(({ id }) => id)).toEqual([
      "divine-heritage",
    ]);
    expect(
      getRaceFeatureDetails("suraggel", { lineage: "aggelus" }).map(
        ({ id }) => id,
      ),
    ).toEqual(["divine-heritage", "holy-light"]);
    expect(
      getRaceFeatureDetails("suraggel", { lineage: "sulfure" }).map(
        ({ id }) => id,
      ),
    ).toEqual(["divine-heritage", "unholy-shadows"]);

    for (const raceId of Object.keys(races)) {
      const choices =
        raceId === "suraggel" ? { lineage: "aggelus" } : {};
      const details = getRaceFeatureDetails(raceId, choices);

      expect(details).toHaveLength(
        races[raceId].features.length -
          (raceId === "suraggel" ? 2 : 0) +
          (races[raceId].conditionalFeatures?.[choices.lineage]?.length || 0),
      );

      for (const feature of details) {
        expect(feature.name.trim().length).toBeGreaterThan(0);
        expect(feature.description.trim().length).toBeGreaterThan(0);
      }
    }
  });

  test("preserva características especiais e restrições das 17 raças", () => {
    expect(races.dwarf.traits).toMatchObject({
      darkvision: true,
      undergroundPerceptionBonus: 2,
      undergroundSurvivalBonus: 2,
      movement: 6,
      ignoresArmorAndLoadMovementPenalty: true,
      hitPoints: { initial: 3, perLevel: 1 },
    });
    expect(races.dahllan.traits).toMatchObject({
      grantedSpells: [{ id: "controlar-plantas", attribute: "wisdom" }],
      defenseBonus: {
        value: 2,
        cost: 1,
        duration: "scene",
        activation: "movement",
      },
      animalEmpathy: true,
    });
    expect(races.elf.traits).toMatchObject({
      movement: 12,
      manaPerLevel: 1,
      twilightVision: true,
      skillBonuses: { mysticism: 2, perception: 2 },
    });
    expect(races.goblin.traits).toMatchObject({
      darkvision: true,
      climbMovementEqualsLandMovement: true,
      size: "small",
      movement: 9,
      skillBonuses: { fortitude: 2 },
      minimumRecovery: "character-level",
    });
    expect(races.lefou.traits).toMatchObject({
      creatureType: "monster",
      resistanceBonusAgainstLefouAndTormenta: 5,
      deformitySkillBonuses: {
        count: 2,
        bonus: 2,
        countsAsTormentaPower: true,
        doesNotCauseCharismaPenalty: true,
      },
      canTradeOneDeformityBonusForTormentaPower: true,
      tradedTormentaPowerDoesNotCauseCharismaPenalty: true,
    });
    expect(races.minotaur.traits).toMatchObject({
      naturalWeapon: {
        damage: "1d6",
        critical: "x2",
        damageType: "piercing",
        extraAttackCost: 1,
        oncePerRound: true,
        requiresOtherWeaponAttack: true,
      },
      defenseBonus: 1,
      noFlatFootedAgainstUnseenEnemiesInCloseRange: true,
      totalConcealmentMissChance: 20,
      shakenAdjacentToFallOfAtLeast: 3,
    });
    expect(races.qareen.choices.elementalResistance).toEqual([
      "cold",
      "electricity",
      "fire",
      "acid",
      "light",
      "darkness",
    ]);
    expect(races.qareen.traits).toMatchObject({
      requestedSpellCostReduction: 1,
      elementalDamageReduction: 10,
    });
    expect(races.golem.traits).toMatchObject({
      movement: 6,
      defenseBonus: 2,
      armorPenalty: -2,
      armorDonningTimeHours: 24,
      creatureType: "construct",
      immunities: ["fatigue", "metabolic-effects", "poison"],
      doesNotNeed: ["breathing", "food", "sleep"],
      restRequirement: {
        requiredInertHoursPerDay: 8,
        recoversHitPointsAndMana: true,
        ignoresRestQuality: true,
      },
      elementalImmunity: true,
      elementalMagicHealing: 0.5,
    });
    expect(races.hynne.traits).toMatchObject({
      size: "small",
      movement: 6,
      thrownWeaponDamageStep: 1,
      skillBonuses: { deception: 2 },
      dexterityForAthletics: true,
      rerollSavingThrowCost: 1,
    });
    expect(races.kliren.traits).toMatchObject({
      bonusTrainedSkillCount: 1,
      addIntelligenceToSkillCheckCost: 2,
      extraImpactDamagePerDie: 1,
      firearmProficiency: true,
      skillBonusChoices: {
        craft: { bonus: 2, selectionKey: "vanguardCraftSpecialization" },
      },
    });
    expect(races.medusa.traits).toMatchObject({
      creatureType: "monster",
      darkvision: true,
      poisonResistance: 5,
      weaponPoison: {
        activation: "movement",
        cost: 1,
        hitPointLoss: "1d12",
      },
      stunningGaze: {
        range: "close",
        activation: "movement",
        cost: 1,
        save: "fortitude",
        difficultyAttribute: "charisma",
        durationRounds: 1,
        oncePerScene: true,
      },
    });
    expect(races.osteon.traits).toMatchObject({
      damageReduction: { cutting: 5, cold: 5, piercing: 5 },
      creatureType: "undead",
      darkvision: true,
      healingLightDealsDamage: true,
      darknessDamageRestoresHitPoints: true,
      restRequirement: {
        requiredHoursPerDay: 8,
        requiredEnvironment: ["starlight", "underground"],
        recoversHitPointsAndMana: true,
        ignoresRestQuality: true,
        failureEffect: "hunger",
      },
    });
    expect(races.merfolk.traits).toMatchObject({
      tridentIsSimpleWeapon: true,
      bonusDamageWith: {
        weapons: ["javelin", "spear", "trident"],
        bonus: 2,
      },
      breatheUnderwater: true,
      swimmingMovement: 12,
      landMovement: 9,
      manaRecoveryRequiresWaterAfterDays: 1,
    });
    expect(races.sylph.traits).toMatchObject({
      size: "tiny",
      hoverHeight: 1.5,
      movement: 9,
      ignoresDifficultTerrain: true,
      immuneToFallDamage: true,
      fallDamageImmunityEndsWhenUnconscious: true,
      flight: { movement: 12, costPerRound: 1 },
      creatureType: "spirit",
      twilightVision: true,
      canSpeakWithAnimals: true,
    });
    expect(races.suraggel.traits).toMatchObject({
      creatureType: "spirit",
      darkvision: true,
      aggelus: {
        skillBonuses: { diplomacy: 2, insight: 2 },
        grantedSpell: { id: "luz", attribute: "charisma", type: "divine" },
      },
      sulfure: {
        skillBonuses: { deception: 2, stealth: 2 },
        grantedSpell: {
          id: "escuridao",
          attribute: "intelligence",
          type: "divine",
        },
      },
    });
    expect(races.trog.traits).toMatchObject({
      foulOdor: {
        activation: "standard",
        cost: 2,
        range: "close",
        excludedRaces: ["trog"],
        save: "fortitude",
        saveAgainst: "poison",
        difficultyAttribute: "constitution",
        duration: "1d6-rounds",
        successfulSaveImmunityDays: 1,
      },
      naturalWeapon: {
        damage: "1d6",
        critical: "x2",
        damageType: "piercing",
        extraAttackCost: 1,
        oncePerRound: true,
        requiresOtherWeaponAttack: true,
      },
      creatureType: "monster",
      darkvision: true,
      defenseBonus: 1,
      stealthBonusWithoutArmorOrHeavyClothing: 5,
      extraColdDamagePerDie: 1,
    });
  });

  test("aplica Vanguardista somente à especialização escolhida pelo kliren", () => {
    const common = {
      skillId: "craft",
      attributes: { intelligence: 2 },
      level: 1,
      trained: true,
      raceId: "kliren",
      raceChoices: { vanguardCraftSpecialization: "Alquimista" },
    };
    expect(
      resolveRaceChoices({
        raceId: "kliren",
        selections: { vanguardCraftSpecialization: "Alquimista" },
      }).valid,
    ).toBe(true);
    expect(
      resolveRaceChoices({ raceId: "kliren", selections: {} }).valid,
    ).toBe(false);
    expect(
      calculateSkillBonus({
        ...common,
        skillSpecialization: "Alquimista",
      }),
    ).toBe(6);
    expect(
      calculateSkillBonus({
        ...common,
        skillSpecialization: "Armeiro",
      }),
    ).toBe(4);
  });

  test("mantém as ressalvas normativas das habilidades raciais", () => {
    expect(raceFeatureDescriptions["posthumous-memory"].description).toContain(
      "outra raça humanoide que não seja humana",
    );
    expect(raceFeatureDescriptions.deformity.description).toContain(
      "não causa perda de Carisma",
    );
    expect(raceFeatureDescriptions.scent.description).toContain(
      "não possa perceber",
    );
    expect(raceFeatureDescriptions["spawn-of-tormenta"].description).toContain(
      "lefou e pela Tormenta",
    );
    expect(
      raceFeatureDescriptions["song-of-the-seas"].description,
    ).not.toContain("magias divinas");
    expect(
      raceFeatureDescriptions["friend-of-plants"].description,
    ).not.toContain("magia divina");
    expect(raceFeatureDescriptions.vanguard.description).toContain(
      "uma especialidade à sua escolha",
    );
  });
});
