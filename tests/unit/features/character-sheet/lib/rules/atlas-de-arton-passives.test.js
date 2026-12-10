import { atlasOrigins } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/origins.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { validateOriginChoices } from "@/features/character-sheet/lib/rules/origin-effects.js";
import { getOriginStartingItems } from "@/features/character-sheet/lib/rules/starting-items.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import {
  getOriginConditionalDefense,
  getOriginDefenseTraits,
  getOriginEffects,
  getOriginWeaponBonuses,
} from "@/features/character-sheet/lib/rules/origin-effects.js";
import { findCatalogItem } from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {
  buildDefenseTraits,
  buildEquipmentList,
} from "@/features/character-sheet/lib/sheet-view.js";

const weaponById = (id) => weapons.find((weapon) => weapon.id === id);

const baseDraft = {
  name: "Aventureiro",
  gender: "female",
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  deityId: "",
  worshipGood: false,
  baseAttributes: {
    strength: 2,
    dexterity: 1,
    constitution: 2,
    intelligence: 0,
    wisdom: 2,
    charisma: 0,
  },
  flexibleAttributes: ["strength", "dexterity", "wisdom"],
  raceSelections: {},
  classChoices: {},
  classSkillGroupSelections: { 0: "aim" },
  classSkills: ["fight", "athletics"],
  intelligenceSkills: [],
  deityPowers: [],
  versatilitySkills: ["acrobatics", "deception"],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
};

const validate = (originId, overrides = {}) =>
  validateCharacterCreation(
    draftReducer(
      { ...baseDraft, originSpecialSelections: {}, ...overrides },
      { type: "changeOrigin", originId },
    ),
  );

describe("features/character-sheet/lib/rules/origin-effects.js (efeitos passivos do Atlas)", () => {
  describe("Armas do Ameaças de Arton", () => {
    test("A Tabela 3-1 está no catálogo, com fonte e página", () => {
      const fromThreats = weapons.filter(
        ({ source, magic }) => source === SOURCE_THREATS_OF_ARTON && !magic,
      );

      expect(fromThreats.map(({ name }) => name).sort()).toEqual(
        [
          "Porrete",
          "Zarabatana",
          "Neko-te",
          "Gládio",
          "Tetsubo",
          "Traque",
          "Arcabuz",
          "Bacamarte",
          "Açoite finntroll",
          "Espada vespa",
          "Pistola-punhal",
          "Mordida do diabo",
          "Presa de serpente",
          "Lança de fogo",
          "Shuriken",
          "Arpão",
        ].sort(),
      );
      expect(fromThreats.every(({ sourcePage }) => sourcePage === 394)).toBe(
        true,
      );
      expect(weaponById("gladius")).toMatchObject({
        damage: "1d6",
        critical: "19/x3",
        damageType: "piercing",
        price: 12,
      });
      expect(weaponById("arquebus")).toMatchObject({
        damage: "2d10",
        proficiency: "firearms",
      });
    });

    test("Os itens iniciais de origem encontram o gládio no catálogo", () => {
      expect(findCatalogItem("Gládio")).toMatchObject({
        type: "weapon",
        item: { id: "gladius" },
      });
    });
  });

  describe("Resistências e redução de dano", () => {
    test.each([
      ["bandoleiro-da-fortaleza", { fear: 5 }, {}],
      ["cativo-das-fadas", { spirits: 2, magic: 2 }, {}],
      ["prisioneiro-das-catacumbas", { traps: 5, movement: 5 }, {}],
      ["turista-da-academia", { magic: 2 }, {}],
      ["recruta-da-fenix", {}, { fire: 5 }],
      ["guardiao-glacial", {}, { cold: 5 }],
      ["querido-filho", {}, { cold: 5, darkness: 5 }],
    ])("%s", (originId, resistances, reductions) => {
      const effects = getOriginEffects(originId);

      expect(effects.resistances).toEqual(resistances);
      expect(effects.damageReductionByType).toEqual(reductions);
    });

    test("Tamalu com a tatuagem de resistência recebe resistência a magia +2", () => {
      expect(
        getOriginEffects("tamalu", { tattoo: "spellResistance" }).resistances,
      ).toEqual({ magic: 2 });
      expect(
        getOriginEffects("tamalu", { tattoo: "defense" }).resistances,
      ).toEqual({});
    });

    test("Selvagem Sanguinário perde RD 1 e o dano com armadura pesada", () => {
      const effects = getOriginEffects("selvagem-sanguinario");

      expect(getOriginDefenseTraits(effects).damageReduction).toBe(1);
      expect(
        getOriginDefenseTraits(effects, { wearingHeavyArmor: true })
          .damageReduction,
      ).toBe(0);
      expect(
        getOriginWeaponBonuses(effects, weaponById("longsword")).damage,
      ).toBe(1);
      expect(
        getOriginWeaponBonuses(effects, weaponById("longsword"), {
          wearingHeavyArmor: true,
        }).damage,
      ).toBe(0);
    });

    test("A aba de defesa lista origem e equipamento somados", () => {
      const lines = buildDefenseTraits({
        equipmentLoad: {
          wearingHeavyArmor: false,
          combatEffects: { magicResistance: 2, damageReduction: 1 },
        },
        originEffects: getOriginEffects("selvagem-sanguinario"),
      });

      expect(lines).toContain("Resistência a magia +2.");
      expect(lines).toContain("Redução de dano 2.");
      expect(lines).toContain(
        "+1 em rolagens de dano com armas (sem armadura pesada).",
      );
      expect(
        buildDefenseTraits({
          equipmentLoad: {},
          originEffects: getOriginEffects("querido-filho"),
        }),
      ).toEqual([
        "Redução de frio 5.",
        "Redução de trevas 5.",
        "Visão no escuro (origem).",
      ]);
      expect(
        buildDefenseTraits({
          equipmentLoad: {},
          originEffects: getOriginEffects("tocado-pelo-indomavel"),
        }),
      ).toEqual([
        "+2 em rolagens de dano com armas naturais e ataques desarmados.",
      ]);
    });
  });

  describe("Querido Filho", () => {
    test("Quem não tem visão no escuro a recebe; quem já tem ganha +2 em Percepção", () => {
      const human = getOriginEffects("querido-filho", {}, { raceId: "human" });
      const dwarf = getOriginEffects("querido-filho", {}, { raceId: "dwarf" });

      expect(human.hasDarkvisionFromRace).toBe(false);
      expect(human.skillBonuses.perception).toBeUndefined();
      expect(dwarf.hasDarkvisionFromRace).toBe(true);
      expect(dwarf.skillBonuses.perception).toBe(2);
      expect(human.grantsDarkvision).toBe(true);
      expect(dwarf.grantsDarkvision).toBe(false);
    });
  });

  describe("Bônus por arma", () => {
    test("Anão de Armas soma +2 só nas armas tradicionais anãs", () => {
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

    test("Nômade Sar-Allan soma +2 com alfanjes, arcos curtos e cimitarras", () => {
      const effects = getOriginEffects("nomade-sar-allan");

      for (const id of ["falchion", "shortbow", "scimitar"]) {
        expect(getOriginWeaponBonuses(effects, weaponById(id)).damage).toBe(2);
      }
      expect(
        getOriginWeaponBonuses(effects, weaponById("longbow")).damage,
      ).toBe(0);
    });

    test("Guardião Glacial e Lenhador recebem +2 de dano só se já eram proficientes", () => {
      const guardian = getOriginEffects("guardiao-glacial");
      const martial = ["martial-weapons"];

      expect(
        getOriginWeaponBonuses(guardian, weaponById("longbow"), {
          classProficiencies: martial,
        }).damage,
      ).toBe(2);
      expect(
        getOriginWeaponBonuses(guardian, weaponById("longbow"), {
          classProficiencies: [],
        }),
      ).toMatchObject({
        damage: 0,
        lines: ["Proficiência da origem."],
      });
      expect(
        getOriginWeaponBonuses(
          getOriginEffects("lenhador-de-tollon"),
          weaponById("handaxe"),
          { classProficiencies: martial },
        ).damage,
      ).toBe(2);
    });

    test("Nitamuraniano: katana é exótica, então só o arco longo ganha o dano", () => {
      const effects = getOriginEffects("nitamuraniano");
      const context = { classProficiencies: ["martial-weapons"] };

      expect(
        getOriginWeaponBonuses(effects, weaponById("katana"), context).damage,
      ).toBe(0);
      expect(
        getOriginWeaponBonuses(effects, weaponById("longbow"), context).damage,
      ).toBe(2);
    });

    test("Desertor: +2 no ataque com espada bastarda e escudo pesado", () => {
      const effects = getOriginEffects("desertor-da-supremacia");
      const sword = weaponById("bastard-sword");
      const items = [{ type: "weapon", id: "bastard-sword", quantity: 1 }];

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

    test("Legionário: +1 na margem de ameaça e +1 na Defesa com gládio e escudo pesado", () => {
      const effects = getOriginEffects("legionario");
      const equipment = {
        shieldId: "heavy-shield",
        items: [{ type: "weapon", id: "gladius", quantity: 1 }],
      };

      expect(
        getOriginWeaponBonuses(effects, weaponById("gladius"), { equipment })
          .threat,
      ).toBe(1);
      expect(getOriginConditionalDefense(effects, { equipment })).toBe(1);
      expect(
        getOriginConditionalDefense(effects, {
          equipment: { ...equipment, shieldId: "light-shield" },
        }),
      ).toBe(0);
      expect(
        getOriginConditionalDefense(effects, {
          equipment: { shieldId: "heavy-shield", items: [] },
        }),
      ).toBe(0);
    });

    test("Andarilho Ubaneri: escudo +1 na Defesa se a classe já tinha a proficiência", () => {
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

    test("A ficha anota os bônus de origem nas armas do inventário", () => {
      const equipment = {
        armorId: "",
        shieldId: "",
        items: [{ type: "weapon", id: "warhammer", quantity: 1 }],
      };
      const list = buildEquipmentList(
        equipment,
        {},
        {
          originEffects: getOriginEffects("anao-de-armas"),
          classProficiencies: ["martial-weapons"],
        },
      );

      expect(list.groups[0].entries[0].description).toContain(
        "Dano +2 (origem).",
      );
    });
  });

  describe("No motor de criação", () => {
    const items = [{ type: "weapon", id: "gladius", quantity: 1 }];

    test("Legionário soma +1 na Defesa só com gládio e escudo pesado", () => {
      const equipped = validate("legionario", {
        equipment: { armorId: "", shieldId: "heavy-shield", items },
      });
      const noGladius = validate("legionario", {
        equipment: { armorId: "", shieldId: "heavy-shield", items: [] },
      });

      expect(equipped.errors).toEqual([]);
      expect(equipped.derivedStats.defense).toBe(
        noGladius.derivedStats.defense + 1,
      );
    });

    test("Procurado recebe +5 em Intimidação", () => {
      const wanted = validate("procurado-vivo-ou-morto");

      expect(getOriginEffects("procurado-vivo-ou-morto").skillBonuses).toEqual({
        intimidation: 5,
      });
      expect(wanted.errors).toEqual([]);
    });
  });

  describe("Cobertura", () => {
    test("Todo efeito de combate declarado referencia armas existentes", () => {
      const ids = new Set(weapons.map(({ id }) => id));

      for (const { effects } of atlasOrigins) {
        const referenced = [
          ...(effects.weaponProficiencies || []),
          ...(effects.weaponDamageBonuses || []).flatMap(
            ({ weapons: list = [] }) => list,
          ),
          ...(effects.weaponConditionals || []).map(({ weapon }) => weapon),
        ];

        for (const id of referenced) {
          expect(ids.has(id)).toBe(true);
        }
      }
    });
  });

  describe("Cosmopolita: poder de classe", () => {
    const own = { classId: "warrior" };

    test("Aceita um poder da própria classe no lugar do poder geral", () => {
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "warrior:grazing-blow" },
          own,
        ),
      ).toEqual([]);
      expect(
        getOriginEffects("cosmopolita", { classPower: "warrior:grazing-blow" })
          .borrowedClassPowers,
      ).toHaveLength(1);
    });

    test("Recusa poder de outra classe e a escolha dos dois tipos ao mesmo tempo", () => {
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "rogue:ambush" },
          own,
        ),
      ).not.toEqual([]);
      expect(
        validateOriginChoices(
          "cosmopolita",
          { classPower: "warrior:grazing-blow", generalPower: "esquiva" },
          own,
        ),
      ).not.toEqual([]);
    });

    test("Na progressão exige 2 níveis na classe", () => {
      const run = (count) =>
        validateCharacterProgression({
          levels: Array.from({ length: count }, () => ({
            classId: "warrior",
          })),
          attributes: { constitution: 1, dexterity: 1, strength: 1 },
          originId: "cosmopolita",
          originSelections: { classPower: "warrior:grazing-blow" },
        });

      expect(run(1).errors.join(" ")).toMatch(/pelo menos 2 níveis/);
      expect(run(2).errors.join(" ")).not.toMatch(/Cosmopolita/);
    });
  });

  describe("Itens de origem com valor e espaços", () => {
    test("Itens com valor em T$ e espaços do livro chegam ao inventário", () => {
      const fisherman = getOriginStartingItems("pescador-parrudo", {});
      const baron = getOriginStartingItems("barao-arruinado", {});

      expect(
        fisherman.find(({ name }) => /Peixes raros/.test(name)),
      ).toMatchObject({ value: 50, spaces: 1 });
      expect(baron.find(({ name }) => /Anel/.test(name))).toMatchObject({
        value: 200,
      });
      expect(
        getOriginStartingItems("receptador-das-nuvens", {})[0],
      ).toMatchObject({ value: 300, spaces: 2 });
    });
  });
});
