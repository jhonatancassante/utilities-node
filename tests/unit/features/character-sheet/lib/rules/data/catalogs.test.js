import {
  ammunition,
  armors,
  classes,
  classPowers,
  classProgressions,
  deities,
  equipmentItems,
  generalPowers,
  grantedPowers,
  itemImprovements,
  magicPowers,
  originPowers,
  origins,
  races,
  skills,
  specialMaterials,
  spells,
  tormentaPowers,
  weapons,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { raceFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/race-feature-descriptions.js";
import {
  getRaceFeatureDetails,
  racesWithFeatureDetails,
} from "@/features/character-sheet/lib/rules/data/races.js";
import { SPELL_SCHOOL_IDS } from "@/features/character-sheet/lib/rules/constants.js";

const filled = (value) => typeof value === "string" && value.trim() !== "";
const duplicates = (ids) =>
  ids.filter((id, index) => ids.indexOf(id) !== index);

const arrayCatalogs = {
  weapons,
  armors,
  ammunition,
  equipmentItems,
  itemImprovements,
  specialMaterials,
  origins,
};
const objectCatalogs = {
  races,
  classes,
  skills,
  deities,
  generalPowers,
  grantedPowers,
  originPowers,
  tormentaPowers,
};

// Varre requisitos aninhados (all/any) e devolve cada condição de uma folha.
function leafRequirements(requirement) {
  if (!requirement || typeof requirement !== "object") {
    return [];
  }
  if (Array.isArray(requirement)) {
    return requirement.flatMap(leafRequirements);
  }
  return Object.entries(requirement).flatMap(([key, value]) =>
    key === "all" || key === "any" ? leafRequirements(value) : [[key, value]],
  );
}

describe("features/character-sheet/lib/rules/data/*.js", () => {
  describe("Identificadores", () => {
    test.each(Object.entries(arrayCatalogs))(
      "%s: ids são únicos",
      (_name, catalog) => {
        expect(duplicates(catalog.map(({ id }) => id))).toEqual([]);
      },
    );

    test.each(Object.entries(objectCatalogs))(
      "%s: o id de cada entrada é a sua chave",
      (_name, catalog) => {
        const mismatches = Object.entries(catalog)
          .filter(([key, entry]) => entry.id !== key)
          .map(([key]) => key);

        expect(mismatches).toEqual([]);
      },
    );

    test("classPowers: ids são únicos dentro de cada classe", () => {
      for (const [classId, powers] of Object.entries(classPowers)) {
        expect([classId, duplicates(powers.map(({ id }) => id))]).toEqual([
          classId,
          [],
        ]);
      }
    });

    test("spells: o par (tipo, id) é único", () => {
      expect(duplicates(spells.map(({ type, id }) => `${type}:${id}`))).toEqual(
        [],
      );
    });
  });

  describe("Nomes e descrições", () => {
    test.each([
      ...Object.entries(arrayCatalogs),
      ...Object.entries(objectCatalogs).map(([name, catalog]) => [
        name,
        Object.values(catalog),
      ]),
    ])("%s: toda entrada tem nome", (_name, entries) => {
      expect(entries.filter(({ name }) => !filled(name))).toEqual([]);
    });

    test.each([
      ["generalPowers", generalPowers],
      ["grantedPowers", grantedPowers],
      ["originPowers", originPowers],
      ["tormentaPowers", tormentaPowers],
      ["magicPowers", magicPowers],
    ])("%s: todo poder tem descrição", (_name, catalog) => {
      expect(
        Object.values(catalog).filter(
          ({ description }) => !filled(description),
        ),
      ).toEqual([]);
    });

    test("classPowers: todo poder tem nome e descrição do efeito", () => {
      const incomplete = Object.values(classPowers)
        .flat()
        .filter(
          ({ name, effectDescription }) =>
            !filled(name) || !filled(effectDescription),
        );

      expect(incomplete).toEqual([]);
    });

    test("itemImprovements: toda melhoria descreve o efeito", () => {
      expect(
        itemImprovements.filter(
          ({ effectDescription }) => !filled(effectDescription),
        ),
      ).toEqual([]);
    });
  });

  describe("Referências", () => {
    const powerIds = new Set([
      ...Object.keys(generalPowers),
      ...Object.keys(tormentaPowers),
      ...Object.keys(originPowers),
      ...Object.keys(grantedPowers),
      ...Object.values(classPowers).flatMap((powers) =>
        powers.map(({ id }) => id),
      ),
      ...Object.keys(magicPowers),
    ]);

    test("requisitos de poderes apontam para ids existentes", () => {
      const broken = [];
      const catalogs = {
        generalPowers,
        grantedPowers,
        tormentaPowers,
      };

      for (const [name, catalog] of Object.entries(catalogs)) {
        for (const [id, power] of Object.entries(catalog)) {
          for (const [kind, value] of leafRequirements(power.requirements)) {
            const exists = {
              power: () => powerIds.has(value),
              trainedSkill: () =>
                value === "chosen-skill" ||
                value.startsWith("craft-") ||
                value in skills,
              deity: () => value in deities,
              classId: () => value in classes,
            }[kind];

            if (exists && !exists()) {
              broken.push(`${name}.${id} → ${kind}:${value}`);
            }
          }
        }
      }

      expect(broken).toEqual([]);
    });

    test("itemImprovements: requires e incompatible apontam para melhorias existentes", () => {
      const ids = new Set(itemImprovements.map(({ id }) => id));
      const broken = itemImprovements.flatMap((improvement) =>
        [...(improvement.requires || []), ...(improvement.incompatible || [])]
          .filter((id) => !ids.has(id))
          .map((id) => `${improvement.id} → ${id}`),
      );

      expect(broken).toEqual([]);
    });

    test("itemImprovements: incompatibilidades são simétricas", () => {
      const byId = Object.fromEntries(
        itemImprovements.map((improvement) => [improvement.id, improvement]),
      );
      const asymmetric = itemImprovements.flatMap((improvement) =>
        (improvement.incompatible || [])
          .filter(
            (id) => !(byId[id]?.incompatible || []).includes(improvement.id),
          )
          .map((id) => `${improvement.id} ↔ ${id}`),
      );

      expect(asymmetric).toEqual([]);
    });

    test("deities: poderes concedidos existem e citam a própria divindade", () => {
      const broken = [];

      for (const deity of Object.values(deities)) {
        for (const powerId of deity.grantedPowers) {
          const power = grantedPowers[powerId];
          const deityIds = power
            ? leafRequirements(power.requirements)
                .filter(([kind]) => kind === "deity")
                .map(([, value]) => value)
            : [];

          if (!power || !deityIds.includes(deity.id)) {
            broken.push(`${deity.id} → ${powerId}`);
          }
        }
      }

      expect(broken).toEqual([]);
    });

    test("deities: o inverso também vale (poder cita a divindade → divindade lista o poder)", () => {
      const broken = [];

      for (const power of Object.values(grantedPowers)) {
        for (const [kind, value] of leafRequirements(power.requirements)) {
          if (
            kind === "deity" &&
            !deities[value]?.grantedPowers.includes(power.id)
          ) {
            broken.push(`${power.id} → ${value}`);
          }
        }
      }

      expect(broken).toEqual([]);
    });

    test("origins: perícias e poderes existem nos catálogos", () => {
      const broken = origins.flatMap((origin) => [
        ...origin.skills
          .filter((id) => !(id in skills))
          .map((id) => `${origin.id} → perícia ${id}`),
        ...origin.powers
          .filter(
            (id) =>
              !(
                id in generalPowers ||
                id in tormentaPowers ||
                id in originPowers
              ),
          )
          .map((id) => `${origin.id} → poder ${id}`),
      ]);

      expect(broken).toEqual([]);
    });
  });

  describe("Valores e intervalos", () => {
    test.each([
      ["weapons", weapons],
      ["armors", armors],
      ["ammunition", ammunition],
      ["equipmentItems", equipmentItems],
    ])(
      "%s: preço não negativo e espaços nulos ou positivos",
      (_name, entries) => {
        const invalid = entries.filter(
          ({ price, spaces }) =>
            !Number.isFinite(price) ||
            price < 0 ||
            (spaces !== null && !(Number.isFinite(spaces) && spaces > 0)),
        );

        expect(invalid.map(({ id }) => id)).toEqual([]);
      },
    );

    test("armors: bônus de Defesa positivo e penalidade não positiva", () => {
      const invalid = armors.filter(
        ({ category, defenseBonus, armorPenalty }) =>
          // O broquel não dá bônus na Defesa (Heróis de Arton, p. 225).
          !(
            defenseBonus > 0 ||
            (category === "shield" && defenseBonus === 0)
          ) || !(armorPenalty <= 0),
      );

      expect(invalid.map(({ id }) => id)).toEqual([]);
    });

    test("specialMaterials: preço adicional definido para todas as categorias", () => {
      const categories = [
        "weapon",
        "lightArmor",
        "heavyArmor",
        "shield",
        "esoteric",
      ];
      const incomplete = specialMaterials.filter((material) =>
        categories.some(
          (category) => !(material.additionalPrice[category] >= 0),
        ),
      );

      expect(incomplete.map(({ id }) => id)).toEqual([]);
    });

    test("races e classes: página do livro é um inteiro positivo", () => {
      const invalid = [...Object.values(races), ...Object.values(classes)]
        .filter(
          ({ sourcePage }) => !(Number.isInteger(sourcePage) && sourcePage > 0),
        )
        .map(({ id }) => id);

      expect(invalid).toEqual([]);
    });
  });

  describe("spells", () => {
    test("toda magia tem tipo, círculo de 1 a 5, escola e campos obrigatórios", () => {
      const invalid = spells.filter(
        (spell) =>
          !["arcane", "divine"].includes(spell.type) ||
          !(
            Number.isInteger(spell.circle) &&
            spell.circle >= 1 &&
            spell.circle <= 5
          ) ||
          !SPELL_SCHOOL_IDS.includes(spell.school) ||
          !filled(spell.execution) ||
          !filled(spell.range) ||
          !filled(spell.duration) ||
          !filled(spell.description) ||
          !(filled(spell.target) || filled(spell.area) || filled(spell.effect)),
      );

      expect(invalid.map(({ type, id }) => `${type}:${id}`)).toEqual([]);
    });

    test("nenhuma magia guarda uma área como se fosse alvo", () => {
      const invalid = spells.filter(({ target }) =>
        /^(esfera|cone|cubo|linha|cilindro|quadrado)\b/i.test(target || ""),
      );

      expect(invalid.map(({ id }) => id)).toEqual([]);
    });

    test("aprimoramentos têm custo em PM e nunca 'Truque' fora do 1º círculo", () => {
      const invalid = spells.flatMap(({ type, id, enhancements = [] }) =>
        enhancements
          .filter(({ cost }) => !/^\+\d+ PM/.test(cost) && cost !== "Truque")
          .map(({ cost }) => `${type}:${id}:${cost}`),
      );

      expect(invalid).toEqual([]);
    });

    test("conferências com o Jogo do Ano v1.3", () => {
      const find = (type, id) =>
        spells.find((spell) => spell.type === type && spell.id === id);

      expect(find("arcane", "marionete").circle).toBe(4);
      expect(find("divine", "muralha-de-ossos")).toBeDefined();
      expect(find("arcane", "relampago-flamejante-de-reynard")).toMatchObject({
        execution: "duas rodadas",
      });
      expect(find("divine", "furia-do-panteao")).toMatchObject({
        area: "cubo de 90 m",
      });
      expect(find("arcane", "mata-dragao").range).toBe("pessoal");
    });
  });

  describe("Raças", () => {
    test("toda habilidade racial tem nome e descrição, sem sobras no catálogo", () => {
      const featureIds = Object.values(races).flatMap(
        ({ features }) => features,
      );

      expect([...new Set(featureIds)].sort()).toEqual(
        Object.keys(raceFeatureDescriptions).sort(),
      );

      for (const [raceId, race] of Object.entries(races)) {
        const details = getRaceFeatureDetails(raceId);

        expect(details).toHaveLength(race.features.length);
        expect(racesWithFeatureDetails[raceId].featureDetails).toEqual(details);
        expect(
          details.filter(
            ({ name, description }) => !filled(name) || !filled(description),
          ),
        ).toEqual([]);
      }
    });

    test("magias concedidas ou escolhidas pelas raças existem no catálogo", () => {
      const spellIds = new Set(spells.map(({ id }) => id));
      const referenced = [
        ...races.merfolk.choices.songOfTheSeas,
        ...races.sylph.choices.faerieMagic,
        ...races.dahllan.traits.grantedSpells.map(({ id }) => id),
        races.suraggel.traits.aggelus.grantedSpell.id,
        races.suraggel.traits.sulfure.grantedSpell.id,
      ];

      expect(referenced.filter((id) => !spellIds.has(id))).toEqual([]);
    });
  });

  describe("classProgressions", () => {
    test("poderes de classe do 2º ao 20º nível e características só entre os níveis 1 e 20", () => {
      for (const [classId, progression] of Object.entries(classProgressions)) {
        // O vassalo só recebe poderes de cavaleiro em níveis fixos (p. 42).
        expect([classId, progression.classPowerLevels]).toEqual([
          classId,
          classId === "vassal"
            ? [2, 4, 6, 7, 12, 14, 16, 18]
            : Array.from({ length: 19 }, (_, index) => index + 2),
        ]);

        const outOfRange = Object.entries(progression.featuresByLevel).filter(
          ([level, features]) =>
            !(Number(level) >= 1 && Number(level) <= 20) ||
            !Array.isArray(features) ||
            features.length === 0,
        );

        expect([classId, outOfRange]).toEqual([classId, []]);
      }
    });
  });

  describe("weapons", () => {
    test("habilidades de arma são nomes preenchidos, sem repetição", () => {
      const invalid = weapons.filter(
        ({ abilities }) =>
          abilities &&
          (!abilities.every(filled) ||
            new Set(abilities).size !== abilities.length),
      );

      expect(invalid.map(({ id }) => id)).toEqual([]);
    });

    test("Katana é adaptável e ágil", () => {
      expect(weapons.find(({ id }) => id === "katana").abilities).toEqual([
        "Adaptável",
        "Ágil",
      ]);
    });
  });

  describe("Correções do Jogo do Ano v1.3", () => {
    test("listas de perícias de classe e arma alternativa", () => {
      const byId = (id) => classes[id];

      expect(byId("inventor").trainedSkills.chooseFrom).not.toContain(
        "nobility",
      );
      expect(byId("fighter").trainedSkills.fixed ?? []).not.toContain(
        "survival",
      );
      expect(JSON.stringify(byId("noble").trainedSkills)).toContain(
        "intimidation",
      );
      expect(
        weapons.find(({ id }) => id === "katana").alternateUse,
      ).toMatchObject({ hands: 2 });
    });

    test("nenhum material usa a grafia 'lefou' em efeitos de lefeu", () => {
      expect(
        JSON.stringify(specialMaterials).match(/lefou/gi)?.length ?? 0,
      ).toBeLessThanOrEqual(1);
    });
  });
});
