import {
  weapons,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  applyOriginAttributeBonus,
  combineOriginEffects,
  describeOriginChoices,
  getExpectedOriginPowers,
  getGrantedPowerEffects,
  getOriginConditionalDefense,
  getOriginDefenseTraits,
  getOriginDynamicBonuses,
  getOriginEffects,
  getOriginSkills,
  getOriginSpellOptions,
  getOriginWeaponBonuses,
  getRegionalOriginDefaults,
  mergeOriginEffects,
  validateOriginChoices,
} from "@/features/character-sheet/lib/rules/origin-effects.ts";
import { collectProficiencies } from "@/features/character-sheet/lib/rules/proficiency.ts";
import type {
  DraftEquipment,
  EquipmentEntry,
  OriginSelections,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type {
  AttributeModifiers,
  Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";

const weaponById = (id: string) => weapons.find((weapon) => weapon.id === id);
type RaceEffects = Parameters<typeof mergeOriginEffects>[0];

const warrior = { classId: "warrior" };

describe("features/character-sheet/lib/rules/origin-effects.ts", () => {
  describe(".getOriginSpellOptions()", () => {
    test("Com escolha de magia arcana", () => {
      const options = getOriginSpellOptions("arcaneSpell");
      expect(options.map(({ id }) => id)).toContain("alarme");
      expect(
        options.every(({ circle, type }) => circle === 1 && type === "arcane"),
      ).toBe(true);
    });

    test("Com escolha livre de magia", () => {
      const options = getOriginSpellOptions("outsider");
      expect(options.map(({ id }) => id)).toEqual(
        expect.arrayContaining(["alarme", "escudo-da-fe"]),
      );
      expect(options.every(({ circle }) => circle === 1)).toBe(true);
    });
  });

  describe(".getOriginSkills()", () => {
    test("Com perícia trocada por outra", () => {
      expect(getOriginSkills("legionario")).toEqual(["war"]);
      expect(
        getOriginSkills("legionario", {
          skillReplacements: { war: "initiative" },
        }),
      ).toEqual(["initiative"]);
    });
  });

  describe(".getExpectedOriginPowers()", () => {
    test("Com poder concedido pela origem", () => {
      expect(getExpectedOriginPowers("competidor-do-circuito")).toEqual([
        "competidor-do-circuito",
        "torcida",
      ]);
    });

    test("Com poder geral escolhido", () => {
      expect(
        getExpectedOriginPowers("cosmopolita", { generalPower: "esquiva" }),
      ).toEqual(["cosmopolita", "esquiva"]);
      expect(getExpectedOriginPowers("cosmopolita")).toEqual(["cosmopolita"]);
    });
  });

  describe(".getRegionalOriginDefaults()", () => {
    test("Com origem que treina Ofício", () => {
      expect(getRegionalOriginDefaults("pescador")).toEqual({
        originSkills: ["craft", "survival"],
        originPowers: ["pescador"],
        originSpecialSelections: { craftSpecialization: "fisher" },
      });
    });

    test("Com origem do Livro Base", () => {
      expect(getRegionalOriginDefaults("acolyte")).toBeNull();
    });
  });

  describe(".getOriginEffects()", () => {
    test("Com origem sem efeitos especiais", () => {
      expect(getOriginEffects("acolyte")).toMatchObject({
        attributeBonus: {},
        skillBonuses: {},
        defenseBonus: 0,
        hitPoints: 0,
        additionalMana: 0,
      });
    });

    test.each([
      ["cativo-das-fadas", { spirits: 2, magic: 2 }, {}],

      ["querido-filho", {}, { cold: 5, darkness: 5 }],
    ])(
      "Com resistências e reduções de %s",
      (originId, resistances, reductions) => {
        const effects = getOriginEffects(originId);

        expect(effects.resistances).toEqual(resistances);
        expect(effects.damageReductionByType).toEqual(reductions);
      },
    );

    test("Com bônus de PV, PM, deslocamento, carga e resistência", () => {
      expect(getOriginEffects("naufrago")).toMatchObject({
        hitPoints: 5,
        additionalMana: 2,
      });
      expect(getOriginEffects("mensageiro")).toMatchObject({
        movement: 3,
        resistances: { all: 2 },
      });
      expect(getOriginEffects("contrabandista").loadCapacityBonus).toBe(2);
    });

    test("Com tatuagem de Defesa ou de resistência a magia", () => {
      const withTattoo = (tattoo: string) => {
        const { defenseBonus, resistances } = getOriginEffects("tamalu", {
          tattoo,
        });
        return { defenseBonus, resistances };
      };

      expect(withTattoo("spellResistance")).toEqual({
        defenseBonus: 0,
        resistances: { magic: 2 },
      });
      expect(withTattoo("defense")).toEqual({
        defenseBonus: 1,
        resistances: {},
      });
    });

    test("Com e sem visão no escuro pela raça", () => {
      const human = getOriginEffects("querido-filho", {}, { raceId: "human" });
      const dwarf = getOriginEffects("querido-filho", {}, { raceId: "dwarf" });

      expect(human.hasDarkvisionFromRace).toBe(false);
      expect(human.skillBonuses.perception).toBeUndefined();
      expect(dwarf.hasDarkvisionFromRace).toBe(true);
      expect(dwarf.skillBonuses.perception).toBe(2);
      expect(human.grantsDarkvision).toBe(true);
      expect(dwarf.grantsDarkvision).toBe(false);
    });

    test("Com bônus que depende do treinamento na perícia", () => {
      const mysticism = (trainedSkills: string[]) =>
        getOriginEffects("estudante-da-academia", {}, { trainedSkills })
          .skillBonuses.mysticism;
      expect(mysticism([])).toBeUndefined();
      expect(mysticism(["mysticism"])).toBe(2);
    });

    test("Com cópia da habilidade Magias pelo Duplo Feérico", () => {
      const mana = (selections: OriginSelections) =>
        getOriginEffects("duplo-faerico", selections).additionalMana;
      expect(mana({ featureClassId: "bard", featureId: "spellcasting" })).toBe(
        1,
      );
      expect(mana({ featureClassId: "rogue", featureId: "expertise" })).toBe(0);
    });

    test("Com Carisma como atributo-chave da perícia do Espião", () => {
      expect(
        getOriginEffects("espiao", { skill: "stealth" }).skillAttributes,
      ).toEqual({ stealth: "charisma" });
      expect(getOriginEffects("espiao").skillAttributes).toEqual({});
    });

    test("Com poder de classe escolhido pelo Cosmopolita", () => {
      expect(
        getOriginEffects("cosmopolita", { classPower: "warrior:grazing-blow" })
          .borrowedClassPowers,
      ).toMatchObject([{ classId: "warrior", power: { id: "grazing-blow" } }]);
      expect(
        getOriginEffects("cosmopolita", { generalPower: "esquiva" })
          .borrowedClassPowers,
      ).toEqual([]);
    });
  });

  describe(".applyOriginAttributeBonus()", () => {
    test("Com atributo escolhido pela origem", () => {
      expect(
        applyOriginAttributeBonus(
          { wisdom: 1, strength: 2 } as Attributes,
          "aspirante-a-heroi",
          { attribute: "wisdom" },
        ),
      ).toEqual({ wisdom: 2, strength: 2 });
    });

    test("Com atributo fixo da origem", () => {
      expect(
        applyOriginAttributeBonus(
          { constitution: 2 } as Attributes,
          "cria-da-favela",
        ),
      ).toEqual({ constitution: 3 });
    });

    test("Com origem sem bônus de atributo", () => {
      expect(
        applyOriginAttributeBonus({ wisdom: 1 } as Attributes, "legionario"),
      ).toEqual({
        wisdom: 1,
      });
    });
  });

  describe(".getOriginDynamicBonuses()", () => {
    test("Com Carisma somado aos PM, limitado pelo nível e sem armadura pesada", () => {
      const mana = (
        charisma: number,
        level: number,
        wearingHeavyArmor = false,
      ) =>
        getOriginDynamicBonuses(getOriginEffects("amazona-de-hippion"), {
          attributes: { charisma },
          level,
          wearingHeavyArmor,
        }).additionalMana;
      expect(mana(3, 1)).toBe(1);
      expect(mana(3, 5)).toBe(3);
      expect(mana(-1, 5)).toBe(0);
      expect(mana(3, 5, true)).toBe(0);
    });

    test("Com PV fixos e por nível", () => {
      const hitPoints = (originId: string, level: number) =>
        getOriginDynamicBonuses(getOriginEffects(originId), { level })
          .additionalHitPoints;
      expect(hitPoints("insurgente-tapistano", 1)).toBe(3);
      expect(hitPoints("insurgente-tapistano", 5)).toBe(7);
      expect(hitPoints("pescador-parrudo", 5)).toBe(3);
    });
  });

  describe(".mergeOriginEffects()", () => {
    test("Com efeitos de raça e de origem", () => {
      const race = {
        defenseBonus: 1,
        additionalMana: 2,
        skillBonuses: { perception: 1 },
        loadCapacityBonus: 1,
        borrowedClassPowers: [],
        // Só os campos que o teste confere.
      } as Partial<RaceEffects> as RaceEffects;
      const merged = mergeOriginEffects(
        race,
        getOriginEffects("escudeiro-da-luz"),
      );
      expect(merged).toMatchObject({
        defenseBonus: 3,
        additionalMana: 5,
        loadCapacityBonus: 1,
      });
      expect(
        mergeOriginEffects(race, getOriginEffects("explorador-de-ruinas")),
      ).toMatchObject({
        skillBonuses: { perception: 3, reflexes: 2 },
        originMovement: 3,
      });
    });
  });

  describe(".getGrantedPowerEffects()", () => {
    test("Com bônus de perícia, Defesa e PM por nível ímpar", () => {
      const effects = getGrantedPowerEffects(
        ["astucia-da-serpente", "escamas-draconicas", "bencao-do-mana"],
        { level: 5, attributes: {} },
      );

      expect(effects.skillBonuses).toEqual({
        deception: 2,
        stealth: 2,
        insight: 2,
        fortitude: 2,
      });
      expect(effects.defenseBonus).toBe(2);
      expect(effects.additionalMana).toBe(3);
    });

    test("Com Sabedoria somada e atributo trocado só quando é melhor", () => {
      const effects = getGrantedPowerEffects(
        ["dom-da-furtividade", "jurista-divino", "navegador-sagrado"],
        {
          level: 1,
          attributes: { wisdom: 3, intelligence: 1, dexterity: 4 },
        },
      );

      expect(effects.skillBonuses.stealth).toBe(3);
      expect(effects.skillAttributes).toEqual({ nobility: "wisdom" });
    });

    test("Com capacidade de carga por Sabedoria", () => {
      const load = (attributes: AttributeModifiers) =>
        getGrantedPowerEffects(["andarilho-carregado"], { attributes })
          .loadAttribute;
      expect(load({ wisdom: 3, strength: 1 })).toBe("wisdom");
      expect(load({ wisdom: 1, strength: 1 })).toBeNull();
    });

    test("Com poder sem efeito numérico", () => {
      expect(getGrantedPowerEffects(["poder-sem-efeito"])).toEqual(
        getOriginEffects(null),
      );
    });
  });

  describe(".combineOriginEffects()", () => {
    test("Com herança planar, soma Defesa e capacidade de carga", () => {
      const none = getOriginEffects(null);
      const combined = combineOriginEffects(
        { ...none, defenseBonus: 2 },
        { ...none, loadCapacityBonus: 2 },
      );

      expect(combined.defenseBonus).toBe(2);
      expect(combined.loadCapacityBonus).toBe(2);
    });

    test("Com efeitos de origem e de poder concedido", () => {
      const combined = combineOriginEffects(
        getOriginEffects("escudeiro-da-luz"),
        getGrantedPowerEffects(["escamas-draconicas", "bencao-do-mana"], {
          level: 1,
        }),
      );
      expect(combined).toMatchObject({
        defenseBonus: 4,
        additionalMana: 4,
        skillBonuses: { fortitude: 2 },
      });
    });
  });

  describe(".validateOriginChoices()", () => {
    test("Com origem desconhecida", () => {
      expect(validateOriginChoices("nao-existe")).toEqual([
        "Origem regional não encontrada.",
      ]);
    });

    test("Com perícia repetida trocada por outra de classe", () => {
      expect(
        validateOriginChoices(
          "legionario",
          { skillReplacements: { war: "initiative" } },
          { ...warrior, trainedElsewhere: ["war"] },
        ),
      ).toEqual([]);
    });

    test("Com troca de perícia inválida", () => {
      const errors = (
        skillReplacements: Record<string, string>,
        trainedElsewhere = ["war"],
      ) =>
        validateOriginChoices(
          "legionario",
          { skillReplacements },
          { ...warrior, trainedElsewhere },
        );
      expect(errors({ war: "initiative" }, [])).toEqual([
        "Guerra só pode ser trocada se você já for treinado nela por outra fonte.",
      ]);
      expect(errors({ war: "diplomacy" })).toEqual([
        "A perícia substituta deve ser uma perícia de classe.",
      ]);
      expect(errors({ war: "war" })).toEqual([
        "Escolha uma perícia válida para substituir a da origem.",
      ]);
      expect(errors({ fight: "initiative" })).toEqual([
        "A troca de perícia não corresponde à origem escolhida.",
      ]);
    });

    test("Sem atributo escolhido no Aspirante a Herói", () => {
      expect(validateOriginChoices("aspirante-a-heroi", {}, warrior)).toEqual([
        "Escolha o atributo que recebe +1.",
      ]);
      expect(
        validateOriginChoices(
          "aspirante-a-heroi",
          { attribute: "wisdom" },
          warrior,
        ),
      ).toEqual([]);
    });

    test("Com poder geral do Cosmopolita", () => {
      const errors = (
        selections: OriginSelections,
        isGeneralPowerEligible?: () => boolean,
      ) =>
        validateOriginChoices("cosmopolita", selections, {
          ...warrior,
          isGeneralPowerEligible,
        });
      expect(errors({ generalPower: "esquiva" })).toEqual([]);
      expect(errors({})).toEqual(["Escolha o poder geral do Cosmopolita."]);
      expect(errors({ generalPower: "esquiva" }, () => false)).toEqual([
        "Pré-requisitos não atendidos para Esquiva.",
      ]);
    });

    test("Com poder da própria classe no Cosmopolita", () => {
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "warrior:grazing-blow" },
          warrior,
        ),
      ).toEqual([]);
    });

    test("Com poder de outra classe ou com os dois tipos no Cosmopolita", () => {
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "rogue:ambush" },
          warrior,
        ),
      ).toEqual(["Escolha um poder da sua classe."]);
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "warrior:grazing-blow", generalPower: "esquiva" },
          warrior,
        ),
      ).toEqual(["Escolha apenas um poder: geral ou de classe."]);
    });

    test("Com poder de classe da Futura Lenda", () => {
      const errors = (classPower: string | undefined) =>
        validateOriginChoices("futura-lenda", { classPower }, warrior);
      expect(errors("warrior:grazing-blow")).toEqual([]);
      expect(errors(undefined)).toEqual([
        "Escolha um poder da sua classe para Futura Lenda.",
      ]);
      expect(errors("rogue:ambush")).toEqual([
        "Escolha um poder da sua classe para Futura Lenda.",
      ]);
    });

    test("Com poder de combate ou da Tormenta no Estandarte Vivo", () => {
      const errors = (selections: OriginSelections) =>
        validateOriginChoices("estandarte-vivo", selections, warrior);
      expect(errors({ tormentaPower: "antenas" })).toEqual([]);
      expect(errors({ combatPower: "ataque-poderoso" })).toEqual([]);
      expect(errors({})).toEqual([
        "Escolha um poder de combate ou da Tormenta.",
      ]);
      expect(
        errors({ combatPower: "ataque-poderoso", tormentaPower: "antenas" }),
      ).toEqual(["Escolha apenas um poder: de combate ou da Tormenta."]);
    });

    test("Com habilidade copiada pelo Duplo Feérico", () => {
      const errors = (selections: OriginSelections) =>
        validateOriginChoices("duplo-faerico", selections, warrior);
      expect(
        errors({ featureClassId: "rogue", featureId: "expertise" }),
      ).toEqual([]);
      expect(
        errors({ featureClassId: "warrior", featureId: "special-attack-4" }),
      ).toEqual(["Escolha uma classe diferente da sua para o Duplo Feérico."]);
      expect(
        errors({ featureClassId: "rogue", featureId: "special-attack-4" }),
      ).toEqual(["Escolha uma habilidade de 1º nível dessa classe."]);
      expect(
        errors({ featureClassId: "bard", featureId: "spellcasting" }),
      ).toEqual(["Escolha a magia de 1º círculo que o Duplo Feérico aprende."]);
      expect(
        errors({
          featureClassId: "bard",
          featureId: "spellcasting",
          spellId: "alarme",
        }),
      ).toEqual([]);
    });

    test("Com magia, atributo, modo e natureza de De Outro Mundo", () => {
      const complete = {
        spellId: "escudo-da-fe",
        attribute: "wisdom",
        mode: "technology",
        nature: "mundane",
      };
      expect(
        validateOriginChoices("de-outro-mundo", complete, warrior),
      ).toEqual([]);
      expect(
        validateOriginChoices(
          "de-outro-mundo",
          { ...complete, nature: "" },
          warrior,
        ),
      ).toEqual(["Escolha se o efeito é mágico ou mundano."]);
      expect(validateOriginChoices("de-outro-mundo", {}, warrior)).toHaveLength(
        4,
      );
    });

    test("Com magia do Estudante da Academia", () => {
      const errors = (spellId: string | undefined) =>
        validateOriginChoices("estudante-da-academia", { spellId }, warrior);
      expect(errors("alarme")).toEqual([]);
      expect(errors(undefined)).toEqual([
        "Escolha uma magia arcana de 1º círculo.",
      ]);
      expect(errors("escudo-da-fe")).toEqual([
        "Escolha uma magia arcana de 1º círculo.",
      ]);
    });

    test("Com tatuagem do Tamalu", () => {
      const errors = (selections: OriginSelections) =>
        validateOriginChoices("tamalu", selections, warrior);
      expect(errors({ tattoo: "defense" })).toEqual([]);
      expect(errors({ tattoo: "spell", spellId: "escudo-da-fe" })).toEqual([]);
      expect(errors({})).toEqual(["Escolha o benefício da tatuagem mística."]);
      expect(errors({ tattoo: "spell" })).toEqual([
        "Escolha a magia de 1º círculo da tatuagem.",
      ]);
    });

    test("Com perícia do Espião", () => {
      const message =
        "Escolha a perícia (exceto Luta ou Pontaria) que usará Carisma.";
      expect(validateOriginChoices("espiao", {})).toEqual([message]);
      expect(validateOriginChoices("espiao", { skill: "fight" })).toEqual([
        message,
      ]);
      expect(validateOriginChoices("espiao", { skill: "stealth" })).toEqual([]);
    });

    test("Com poder de Música do Menestrel", () => {
      expect(validateOriginChoices("menestrel", {})).toEqual([
        "Escolha o poder de Música do Menestrel.",
      ]);
      expect(
        validateOriginChoices("menestrel", {
          musicPower: "music-healing-melody",
        }),
      ).toEqual([]);
    });
  });

  describe(".describeOriginChoices()", () => {
    test("Com a magia escolhida na tatuagem", () => {
      expect(
        describeOriginChoices("tamalu", { tattoo: "spell", spellId: "alarme" }),
      ).toEqual([
        "Tatuagem: Lançar uma magia de 1º círculo (Sabedoria) (Alarme)",
      ]);
    });

    test("Com poder geral ou de classe do Cosmopolita", () => {
      expect(
        describeOriginChoices("cosmopolita", { generalPower: "esquiva" }),
      ).toEqual(["Poder: Esquiva"]);
      expect(
        describeOriginChoices("cosmopolita", {
          classPower: "warrior:grazing-blow",
        }),
      ).toEqual([expect.stringMatching(/^Poder de classe: .+/)]);
      expect(describeOriginChoices("acolyte")).toEqual([]);
    });
  });

  describe(".getOriginConditionalDefense()", () => {
    test("Com gládio e escudo pesado do Legionário", () => {
      const items: EquipmentEntry[] = [
        { type: "weapon", id: "gladius", quantity: 1 },
      ];
      const defense = (equipment: Partial<DraftEquipment>) =>
        getOriginConditionalDefense(getOriginEffects("legionario"), {
          equipment,
        });
      expect(defense({ shieldId: "heavy-shield", items })).toBe(1);
      expect(defense({ shieldId: "light-shield", items })).toBe(0);
      expect(defense({ shieldId: "heavy-shield", items: [] })).toBe(0);
    });

    test("Com escudo e proficiência prévia do Andarilho Ubaneri", () => {
      const effects = getOriginEffects("andarilho-ubaneri");

      expect(
        getOriginConditionalDefense(effects, {
          equipment: { shieldId: "light-shield", items: [] },
          classProficiencies: ["shields"],
        }),
      ).toBe(1);
      expect(
        getOriginConditionalDefense(effects, {
          equipment: { shieldId: "light-shield", items: [] },
          classProficiencies: [],
        }),
      ).toBe(0);
    });
  });

  describe(".getOriginDefenseTraits()", () => {
    test("Com e sem armadura pesada", () => {
      const effects = getOriginEffects("selvagem-sanguinario");
      expect(getOriginDefenseTraits(effects).damageReduction).toBe(1);
      expect(
        getOriginDefenseTraits(effects, { wearingHeavyArmor: true })
          .damageReduction,
      ).toBe(0);
    });
  });

  describe(".getOriginWeaponBonuses()", () => {
    test("Com arma da lista da origem e arma de fora dela", () => {
      const effects = getOriginEffects("anao-de-armas");

      expect(
        getOriginWeaponBonuses(effects, weaponById("warhammer")).damage,
      ).toBe(2);
      expect(getOriginWeaponBonuses(effects, weaponById("pick")).damage).toBe(
        2,
      );
      expect(
        getOriginWeaponBonuses(effects, weaponById("longsword")).damage,
      ).toBe(0);
    });

    test("Com bônus por tipo de dano da arma", () => {
      const baker = getOriginEffects("padeiro");
      expect(getOriginWeaponBonuses(baker, weaponById("club")).damage).toBe(1);
      expect(getOriginWeaponBonuses(baker, weaponById("dagger")).damage).toBe(
        0,
      );
    });

    test("Com e sem proficiência prévia na arma", () => {
      const guardian = getOriginEffects("guardiao-glacial");
      expect(
        getOriginWeaponBonuses(guardian, weaponById("longbow"), {
          classProficiencies: ["martial-weapons"],
        }).damage,
      ).toBe(2);
      expect(
        getOriginWeaponBonuses(guardian, weaponById("longbow")),
      ).toMatchObject({ damage: 0, lines: ["Proficiência da origem."] });
    });

    test("Com arma exótica fora da proficiência da classe", () => {
      const effects = getOriginEffects("nitamuraniano");
      const context = { classProficiencies: ["martial-weapons"] };

      expect(
        getOriginWeaponBonuses(effects, weaponById("katana"), context).damage,
      ).toBe(0);
      expect(
        getOriginWeaponBonuses(effects, weaponById("longbow"), context).damage,
      ).toBe(2);
    });

    test("Com dano perdido ao usar armadura pesada", () => {
      const effects = getOriginEffects("selvagem-sanguinario");
      expect(
        getOriginWeaponBonuses(effects, weaponById("longsword")).damage,
      ).toBe(1);
      expect(
        getOriginWeaponBonuses(effects, weaponById("longsword"), {
          wearingHeavyArmor: true,
        }).damage,
      ).toBe(0);
    });

    test("Com espada bastarda e escudo pesado do Desertor", () => {
      const effects = getOriginEffects("desertor-da-supremacia");
      const sword = weaponById("bastard-sword");
      const items: EquipmentEntry[] = [
        { type: "weapon", id: "bastard-sword", quantity: 1 },
      ];

      expect(
        getOriginWeaponBonuses(effects, sword, {
          equipment: { items, shieldId: "heavy-shield" },
        }).attack,
      ).toBe(2);
      expect(
        getOriginWeaponBonuses(effects, sword, {
          equipment: { items, shieldId: "light-shield" },
        }).attack,
      ).toBe(0);
    });

    test("Com margem de ameaça maior no gládio do Legionário", () => {
      const threat = (shieldId: string) =>
        getOriginWeaponBonuses(
          getOriginEffects("legionario"),
          weaponById("gladius"),
          {
            equipment: {
              shieldId,
              items: [{ type: "weapon", id: "gladius", quantity: 1 }],
            },
          },
        ).threat;
      expect(threat("heavy-shield")).toBe(1);
      expect(threat("light-shield")).toBe(0);
    });

    test("Com poderes concedidos que exigem proficiência", () => {
      const effects = combineOriginEffects(
        getOriginEffects(null),
        getGrantedPowerEffects(["armas-da-destruicao", "armas-da-ambicao"]),
      );
      const sword = {
        id: "longsword",
        proficiency: "martial",
        group: "melee",
      } as Weapon;

      expect(
        getOriginWeaponBonuses(effects, sword, {
          alreadyProficient: collectProficiencies({
            base: ["martial-weapons"],
          }),
        }),
      ).toMatchObject({ damage: 1, attack: 1, threat: 1 });
      expect(
        getOriginWeaponBonuses(effects, sword, {
          alreadyProficient: collectProficiencies({ base: [] }),
        }),
      ).toMatchObject({ damage: 0, attack: 0, threat: 0 });
    });
  });
});
