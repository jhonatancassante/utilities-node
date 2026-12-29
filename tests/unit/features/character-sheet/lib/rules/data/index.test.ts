import { AGE_COMPLICATIONS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/ages.ts";
import { heroesArtifacts } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/artifacts.ts";
import {
  intelligentItemMajorPowers,
  intelligentItemMinorPowers,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/intelligent-items.ts";
import {
  ammunition,
  armors,
  classes,
  classPowers,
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
} from "@/features/character-sheet/lib/rules/data/index.ts";
import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import type { GrantedSpell } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

const duplicates = (ids: readonly string[]) =>
  ids.filter((id, index) => ids.indexOf(id) !== index);
const idsOf = (entries: readonly { id: string }[]) =>
  entries.map(({ id }) => id);

type WithSkillBonuses = { skillBonuses?: SkillBonuses };
// A raça traz uma lista; cada linhagem do suraggel, uma magia só.
type SpellSource =
  { grantedSpells?: GrantedSpell[]; grantedSpell?: GrantedSpell } | undefined;

// Condições das folhas de um requisito, com all/any aninhados.
function leafRequirements(
  requirement: Requirement | undefined,
): [string, unknown][] {
  const nested = requirement?.all || requirement?.any;

  return nested
    ? nested.flatMap(leafRequirements)
    : Object.entries(requirement || {});
}

// Integridade entre os catálogos dos vários livros: um id repetido esconde um
// item na busca por id, e uma referência inexistente quebra a ficha.
describe("features/character-sheet/lib/rules/data/index.ts", () => {
  describe("weapons", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(weapons))).toEqual([]);
    });
  });

  describe("armors", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(armors))).toEqual([]);
    });
  });

  describe("ammunition", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(ammunition))).toEqual([]);
    });
  });

  describe("equipmentItems", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(equipmentItems))).toEqual([]);
    });
  });

  describe("specialMaterials", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(specialMaterials))).toEqual([]);
    });
  });

  describe("classes", () => {
    test("Com a chave igual ao id de cada entrada", () => {
      expect(idsOf(Object.values(classes))).toEqual(Object.keys(classes));
    });
  });

  describe("skills", () => {
    test("Bônus de idade, artefatos e itens inteligentes citam perícias existentes", () => {
      const cited = [
        ...(
          [...AGE_COMPLICATIONS, ...heroesArtifacts] as WithSkillBonuses[]
        ).flatMap(({ skillBonuses }) => Object.keys(skillBonuses || {})),
        ...[
          ...intelligentItemMinorPowers,
          ...intelligentItemMajorPowers,
        ].flatMap(({ skills: ids }) => ids || []),
      ];

      expect(cited.length).toBeGreaterThan(0);
      expect(cited.filter((id) => !(id in skills))).toEqual([]);
    });

    test("Com a chave igual ao id de cada entrada", () => {
      expect(idsOf(Object.values(skills))).toEqual(Object.keys(skills));
    });
  });

  describe("deities", () => {
    test("Com a chave igual ao id de cada entrada", () => {
      expect(idsOf(Object.values(deities))).toEqual(Object.keys(deities));
    });
  });

  describe("originPowers", () => {
    test("Com a chave igual ao id de cada entrada", () => {
      expect(idsOf(Object.values(originPowers))).toEqual(
        Object.keys(originPowers),
      );
    });
  });

  describe("races", () => {
    test("Com a chave igual ao id de cada entrada", () => {
      expect(idsOf(Object.values(races))).toEqual(Object.keys(races));
    });

    test("Com magias concedidas ou oferecidas que existem no catálogo", () => {
      const spellIds = new Set(idsOf(spells));
      const referenced = Object.values(races).flatMap(({ choices, traits }) => [
        ...((choices?.songOfTheSeas as string[]) || []),
        ...((choices?.faerieMagic as string[]) || []),
        ...idsOf(
          ([traits, traits?.aggelus, traits?.sulfure] as SpellSource[]).flatMap(
            (source) =>
              [source?.grantedSpells, source?.grantedSpell]
                .flat()
                .filter(Boolean) as GrantedSpell[],
          ),
        ),
      ]);

      expect(referenced).toContain("luz");
      expect(referenced.filter((id) => !spellIds.has(id))).toEqual([]);
    });
  });

  describe("classPowers", () => {
    test("Sem ids repetidos dentro de cada classe", () => {
      expect(
        Object.entries(classPowers).flatMap(([classId, powers]) =>
          duplicates(idsOf(powers)).map((id) => `${classId}:${id}`),
        ),
      ).toEqual([]);
    });
  });

  describe("spells", () => {
    test("Sem par de tipo e id repetido", () => {
      expect(duplicates(spells.map(({ type, id }) => `${type}:${id}`))).toEqual(
        [],
      );
    });
  });

  describe("grantedPowers", () => {
    test("Com magias ensinadas que existem no catálogo", () => {
      const spellIds = new Set(idsOf(spells));

      expect(
        Object.values(grantedPowers).flatMap((power) =>
          (power.grantedSpells || [])
            .filter((id) => !spellIds.has(id))
            .map((id) => `${power.id}: ${id}`),
        ),
      ).toEqual([]);
    });
  });

  describe("generalPowers", () => {
    test("Com requisitos que citam só ids existentes, como nos concedidos e da Tormenta", () => {
      const powerIds = new Set([
        ...Object.keys(generalPowers),
        ...Object.keys(tormentaPowers),
        ...Object.keys(originPowers),
        ...Object.keys(grantedPowers),
        ...Object.keys(magicPowers),
        ...Object.values(classPowers).flatMap(idsOf),
      ]);
      const exists: Record<string, (id: string) => boolean> = {
        power: (id) => powerIds.has(id),
        trainedSkill: (id) =>
          id === "chosen-skill" || id.startsWith("craft-") || id in skills,
        deity: (id) => id in deities,
        classId: (id) => id in classes,
      };
      const broken = [generalPowers, grantedPowers, tormentaPowers]
        .flatMap(Object.values)
        .flatMap(({ id, requirements }) =>
          leafRequirements(requirements)
            .filter(
              ([kind, value]) => exists[kind] && !exists[kind](value as string),
            )
            .map(([kind, value]) => `${id}: ${kind} ${value}`),
        );

      expect(broken).toEqual([]);
    });
  });

  describe("itemImprovements", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(itemImprovements))).toEqual([]);
    });

    test("Com exigências existentes e incompatibilidades nos dois sentidos", () => {
      const byId = Object.fromEntries(
        itemImprovements.map((improvement) => [improvement.id, improvement]),
      );
      const broken = itemImprovements.flatMap(
        ({ id, requires = [], incompatible = [] }) => [
          ...requires
            .filter((otherId) => !byId[otherId])
            .map((otherId) => `${id} exige ${otherId}`),
          ...incompatible
            .filter((otherId) => !byId[otherId]?.incompatible?.includes(id))
            .map((otherId) => `${id} incompatível com ${otherId}`),
        ],
      );

      expect(broken).toEqual([]);
    });
  });

  describe("origins", () => {
    test("Sem ids repetidos entre os livros", () => {
      expect(duplicates(idsOf(origins))).toEqual([]);
    });

    test("Com perícias e poderes que existem nos catálogos", () => {
      const broken = origins.flatMap((origin) => [
        ...origin.skills.filter((id) => !(id in skills)),
        ...origin.powers.filter(
          (id) =>
            !(id in generalPowers) &&
            !(id in tormentaPowers) &&
            !(id in originPowers),
        ),
      ]);

      expect(broken).toEqual([]);
    });
  });
});
