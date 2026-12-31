import { readdir, readFile } from "node:fs/promises";

import { getCreationLevel } from "@/features/character-sheet/lib/creation-level.ts";
import {
  initialDraft,
  type CharacterDraft,
  type DraftEquipment,
  type EquipmentEntry,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  CREATION_STEPS,
  canAdvanceFrom,
  getCreationSteps,
  groupErrorsByStep,
  mergeErrors,
} from "@/features/character-sheet/lib/creation-steps.ts";
import type { Issue } from "@/features/character-sheet/lib/rules/issues.ts";

describe("features/character-sheet/lib/creation-steps.ts", () => {
  describe(".getCreationSteps()", () => {
    test("Com raça que não escolhe origem (golem)", () => {
      const withOrigin = getCreationSteps("human").map(({ id }) => id);
      const golem = getCreationSteps("golem").map(({ id }) => id);

      expect(withOrigin).toContain("origin");
      expect(golem).not.toContain("origin");
      expect(golem).toHaveLength(withOrigin.length - 1);
      expect(golem.at(-1)).toBe("review");
    });

    test("Com raça sem escolhas próprias (anão)", () => {
      const dwarf = getCreationSteps("dwarf").map(({ id }) => id);
      const human = getCreationSteps("human").map(({ id }) => id);

      expect(dwarf).not.toContain("race");
      expect(dwarf).toContain("origin");
      expect(human).toContain("race");
      expect(getCreationSteps("golem").map(({ id }) => id)).toContain("race");
    });

    const stepIds = (
      raceId: string,
      options?: Parameters<typeof getCreationSteps>[1],
    ) => getCreationSteps(raceId, options).map(({ id }) => id);

    test("Com criança, esconde a etapa de origem", () => {
      expect(stepIds("human", { ageBracket: "young" })).toContain("origin");
      expect(stepIds("human", { ageBracket: "child" })).not.toContain("origin");
    });

    test("No 1º nível, esconde a etapa de parceiros sem pular número", () => {
      const all = CREATION_STEPS.map(({ id }) => id);

      expect(stepIds("human")).toEqual(all.filter((id) => id !== "partners"));
      expect(stepIds("human", { level: 1 }).slice(-2)).toEqual([
        "equipment",
        "review",
      ]);
    });

    test("Com parceiro no 1º nível ou do 2º em diante, mostra a etapa", () => {
      const all = CREATION_STEPS.map(({ id }) => id);
      const levelByAge = getCreationLevel({ ageBracket: "mature" });

      expect(levelByAge).toBe(2);
      expect(stepIds("human", { showPartners: true })).toEqual(all);
      expect(stepIds("human", { level: 2 })).toEqual(all);
      expect(stepIds("human", { level: levelByAge })).toEqual(all);
    });
  });

  // Rascunho com as mudanças pedidas, passando pela validação de verdade.
  const validate = (changes: Partial<CharacterDraft>) =>
    validateCharacterCreation({ ...initialDraft, ...changes });
  const findStep = (issues: Issue[], text: string) =>
    Object.entries(groupErrorsByStep(issues))
      .filter(([, errors]) => errors.some((error) => error.includes(text)))
      .map(([id]) => id);

  describe(".groupErrorsByStep()", () => {
    test("Com o rascunho inicial, separa os erros e nenhum sobra para a revisão", () => {
      const groups = groupErrorsByStep(validate({}).issues);

      expect(groups.basics).toEqual([
        "Informe o nome do personagem.",
        "Escolha uma perícia do grupo obrigatório 1.",
      ]);
      expect(groups.attributes).toEqual([
        "Escolha 3 atributos para o bônus racial.",
      ]);
      expect(groups.origin).toEqual([
        "Escolha exatamente dois benefícios da origem.",
      ]);
      expect(groups.race).toEqual([
        "Escolha duas perícias para a habilidade Versátil.",
      ]);
      expect(groups.review).toEqual([]);
    });

    const equipmentWith = (changes: Partial<DraftEquipment>) => ({
      raceId: "dwarf",
      classId: "barbarian",
      equipment: { armorId: "", shieldId: "", items: [], ...changes },
    });
    const axe: EquipmentEntry = {
      type: "weapon",
      id: "battleaxe",
      quantity: 1,
      inUse: true,
    };

    test.each<[string, string, Partial<CharacterDraft>]>([
      [
        "attributes",
        "valor inválido para compra",
        { baseAttributes: { ...initialDraft.baseAttributes, strength: 9 } },
      ],
      ["attributes", "Khalmyr", { attributeMethod: "khalmyr" }],
      [
        "basics",
        "caminho de arcanista",
        { raceId: "dwarf", classId: "arcanist" },
      ],
      ["basics", "Protótipo", { classId: "inventor" }],
      ["basics", "melhor amigo", { classId: "trainer" }],
      ["deity", "Clérigo deve", { classId: "cleric" }],
      ["deity", "energia", { classId: "cleric", worshipPantheon: true }],
      ["skills", "opções da classe", { raceId: "dwarf" }],
      ["basics", "grupo obrigatório", { raceId: "dwarf", classId: "warrior" }],
      ["skills", "Especialista", { raceId: "dwarf", classId: "rogue" }],
      ["skills", "Ofício", { raceId: "dwarf", classSkills: ["craft"] }],
      ["origin", "Ofício", { originSkills: ["craft"] }],
      ["race", "Ofício", { versatilitySkills: ["craft"] }],
      ["race", "Vanguardista", { raceId: "kliren" }],
      ["race", "Deformidade", { raceId: "lefou" }],
      [
        "equipment",
        "Machado de batalha (1 mão), Machado de batalha (1 mão) e Escudo leve (1 mão) ocupam 3 mãos",
        equipmentWith({ shieldId: "light-shield", items: [axe, axe] }),
      ],
      [
        "equipment",
        "ultrapassa o máximo",
        equipmentWith({ items: [{ ...axe, inUse: false, quantity: 99 }] }),
      ],
      [
        "equipment",
        "precisam ter um nome",
        equipmentWith({
          items: [{ type: "custom", name: "", quantity: 1 } as EquipmentEntry],
        }),
      ],
      [
        "equipment",
        "encanto inexistente",
        equipmentWith({
          items: [{ ...axe, inUse: false, enchantmentIds: ["inexistente"] }],
        }),
      ],
      [
        "equipment",
        "Material especial não encontrado",
        equipmentWith({
          armorId: "leather-armor",
          armorMaterialId: "inexistente",
        }),
      ],
    ])("Na etapa %s, com o erro sobre %s", (stepId, text, changes) => {
      expect(findStep(validate(changes).issues, text)).toEqual([stepId]);
    });

    // A linhagem é validada na evolução, mas o feiticeiro a escolhe com a classe.
    test("Na etapa basics, com o erro sobre a linhagem do feiticeiro", () => {
      const issues = [{ field: "bloodline", message: "Linhagem." }];

      expect(groupErrorsByStep(issues).basics).toEqual(["Linhagem."]);
    });

    test("Com perícia repetida, a pendência fica na última etapa que a escolheu", () => {
      const { issues } = validate({
        raceId: "dwarf",
        classSkills: ["religion"],
        originSkills: ["religion"],
      });

      expect(findStep(issues, "mais de uma vez: Religião")).toEqual(["skills"]);
    });

    test("Com poder repetido, a pendência fica na última etapa que o escolheu", () => {
      const { issues } = validate({
        originPowers: ["medicina"],
        versatilityPower: "medicina",
      });

      expect(findStep(issues, "mais de uma vez: Medicina")).toEqual(["race"]);
    });

    test("Com cada classe, raça e origem sem escolhas, nada cai na revisão", () => {
      const drafts = [
        ...Object.keys(classes).map((classId) => ({ classId })),
        ...Object.keys(races).map((raceId) => ({ raceId })),
        ...Object.keys(races).map((raceId) => ({ raceId, openRaces: true })),
        ...origins.map(({ id }) => ({ originId: id })),
      ];

      for (const changes of drafts) {
        const { issues, errors } = validate(changes);

        expect({ changes, review: groupErrorsByStep(issues).review }).toEqual({
          changes,
          review: [],
        });
        expect(errors).toEqual([
          ...new Set(issues.map(({ message }) => message)),
        ]);
      }
    });

    // A origem vem depois e pede os atributos finais.
    test.each([
      ["suraggel", "a linhagem"],
      ["moreau", "a linhagem"],
      ["nagah", "o gênero"],
      ["duende", "a natureza do duende"],
      ["duende", "o tamanho do duende"],
    ])(
      "Com %s sem escolher %s, a pendência é da etapa Atributos",
      (raceId, name) => {
        expect(
          findStep(validate({ raceId }).issues, `opção válida para ${name}.`),
        ).toEqual(["attributes"]);
      },
    );

    // Um campo novo na validação precisa entrar em uma etapa; sem isso, o erro
    // só apareceria na revisão.
    test("Todo campo citado pelas regras pertence a uma etapa", async () => {
      const directory = "features/character-sheet/lib/rules";
      const known = new Set<string | undefined>(
        CREATION_STEPS.flatMap(({ fields }) => fields),
      );
      const reported = new Set<string | undefined>();

      for (const file of await readdir(directory)) {
        if (file.endsWith(".ts")) {
          const source = await readFile(`${directory}/${file}`, "utf8");

          for (const [, field] of source.matchAll(
            /(?:\breport(?:Step)?\(\s*|\bfield: )"([^"]+)"/g,
          )) {
            reported.add(field);
          }
        }
      }

      expect(reported.size).toBeGreaterThan(20);
      expect([...reported].filter((field) => !known.has(field))).toEqual([]);
    });

    test("Sem campo ou com a etapa escondida, a pendência vai para a revisão", () => {
      const steps = getCreationSteps("golem");
      const issues = [
        { field: "originBenefits", message: "Da origem." },
        { field: null, message: "Sem campo." },
      ];
      const groups = groupErrorsByStep(issues, steps);

      expect(groups.origin).toBeUndefined();
      expect(groups.review).toEqual(["Da origem.", "Sem campo."]);
      expect(canAdvanceFrom(1, issues, [], steps)).toBe(true);
      expect(canAdvanceFrom(steps.length - 1, issues, [], steps)).toBe(false);
    });

    test("Com a mesma mensagem em dois campos, conta uma vez na etapa", () => {
      const message = "Cada treinamento em Ofício…";

      expect(
        groupErrorsByStep([
          { field: "craft-classSkills", message },
          { field: "craft-intelligenceSkills", message },
        ]).skills,
      ).toEqual([message]);
    });
  });

  describe(".mergeErrors()", () => {
    test("Com a evolução cobrando a classe inicial, deixa só a conta dela", () => {
      expect(
        mergeErrors({
          className: "Arcanista",
          errors: ["Escolha uma origem."],
          spellErrors: ["Escolha 3 magias."],
          progressionErrors: [
            "Arcanista: Escolha 4 magias.",
            "Escolha uma origem.",
          ],
        }),
      ).toEqual(["Escolha uma origem.", "Arcanista: Escolha 4 magias."]);
    });

    test("Com a evolução cobrando só outra classe, mantém as magias iniciais", () => {
      expect(
        mergeErrors({
          className: "Clérigo",
          errors: [],
          spellErrors: ["Escolha 3 magias."],
          progressionErrors: ["Bardo: Escolha 3 escolas."],
        }),
      ).toEqual(["Escolha 3 magias.", "Bardo: Escolha 3 escolas."]);
    });
  });

  describe(".canAdvanceFrom()", () => {
    const issues = [{ field: "attributes", message: "Distribua os pontos." }];

    test("Com pendência em outra etapa e na própria etapa", () => {
      expect(canAdvanceFrom(0, issues)).toBe(true);
      expect(canAdvanceFrom(1, issues)).toBe(false);
    });

    test("Na revisão, com e sem pendências da ficha e da evolução", () => {
      const last = CREATION_STEPS.length - 1;

      expect(canAdvanceFrom(last, [])).toBe(true);
      expect(canAdvanceFrom(last, [], ["Escolha o tipo de Protótipo."])).toBe(
        false,
      );
      expect(canAdvanceFrom(last, issues)).toBe(false);
    });

    test("Com índice inexistente", () => {
      expect(canAdvanceFrom(99, [])).toBe(false);
    });
  });
});
