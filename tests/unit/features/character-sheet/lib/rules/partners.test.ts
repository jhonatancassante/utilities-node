import type { PartnerOptions } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import {
  type PartnerEntry,
  getAutomaticPartnerLevel,
  getGrantedPartnerEntries,
  getPartnerEffects,
  getPartnerLimit,
  getPowerPartnerBonuses,
  getSacredMountLevel,
  hasPartners,
  isPartnerRequirementMet,
  parseAlikunhaChoice,
  resolvePartnerEntries,
  validatePartners,
} from "@/features/character-sheet/lib/rules/partners.ts";
import {
  type Partner,
  partners,
} from "@/features/character-sheet/lib/rules/data/partners.ts";

type RequirementContext = Parameters<typeof isPartnerRequirementMet>[1];

describe("features/character-sheet/lib/rules/partners.ts", () => {
  describe(".getPartnerLimit()", () => {
    test("Com os níveis de cada patamar", () => {
      expect([1, 4, 5, 16, 17, 20].map(getPartnerLimit)).toEqual([
        1, 1, 2, 2, 3, 3,
      ]);
    });
  });

  describe(".getAutomaticPartnerLevel()", () => {
    test("Com veterano no 7º nível e mestre no 15º", () => {
      expect([1, 6, 7, 14, 15, 20].map(getAutomaticPartnerLevel)).toEqual([
        "beginner",
        "beginner",
        "veteran",
        "veteran",
        "master",
        "master",
      ]);
    });
  });

  describe(".getSacredMountLevel()", () => {
    test("Com mestre no 11º nível de paladino", () => {
      expect([5, 10, 11].map(getSacredMountLevel)).toEqual([
        "veteran",
        "veteran",
        "master",
      ]);
    });
  });

  describe(".parseAlikunhaChoice()", () => {
    test("Com tipo do elemento, de outro elemento e sem escolha", () => {
      expect(parseAlikunhaChoice("earth:alikunha-montaria")).toEqual({
        element: "earth",
        typeId: "alikunha-montaria",
      });
      expect(parseAlikunhaChoice("air:guardiao")).toBeNull();
      expect(parseAlikunhaChoice(undefined)).toBeNull();
    });
  });

  describe(".hasPartners()", () => {
    test("Sem parceiro nem quem o conceda", () => {
      expect(hasPartners()).toBe(false);
      expect(
        hasPartners({ classId: "warrior", originId: "acolyte", partners: [] }),
      ).toBe(false);
    });

    test("Com cada forma de ter ou receber parceiro", () => {
      const originId = "animal-friend";

      expect(hasPartners({ partners: [{ id: "cavalo" }] })).toBe(true);
      expect(hasPartners({ classId: "trainer" })).toBe(true);
      expect(hasPartners({ originId: "andarilho-ubaneri" })).toBe(true);
      expect(hasPartners({ originId, originPowers: [] })).toBe(false);
      expect(hasPartners({ originId, originPowers: ["special-friend"] })).toBe(
        true,
      );
      expect(
        hasPartners({
          partnerEntries: getGrantedPartnerEntries({
            deityPowers: ["companheiro-celeste"],
          }),
        }),
      ).toBe(true);
      expect(hasPartners({ partnerEntries: [{ id: "cavalo" }] })).toBe(false);
    });
  });

  describe(".resolvePartnerEntries()", () => {
    const resolve = (
      originId: string,
      originPartners: Record<string, PartnerOptions> = {},
    ) => resolvePartnerEntries({ partners: [], originId, originPartners });

    test("Com o nível do personagem aplicado aos escolhidos", () => {
      const level = (characterLevel: number) =>
        resolvePartnerEntries({
          partners: [{ id: "guardiao" }],
          characterLevel,
        })[0]!.level;

      expect([level(3), level(9), level(16)]).toEqual([
        "beginner",
        "veteran",
        "master",
      ]);
    });

    test("Com montaria sagrada seguindo o nível de paladino", () => {
      const level = (id: string) =>
        resolvePartnerEntries({
          partners: [{ id, sacred: true }],
          characterLevel: 5,
          classLevels: { paladin: 5 },
        })[0]!.level;
      expect(level("cavalo")).toBe("veteran");
      expect(level("guardiao")).toBe("beginner");
    });

    test("Com alikunhá escolhido e sem escolha", () => {
      expect(
        resolve("emissario-ubaneri", {
          alikunha: { choice: "water:guardiao" },
        }),
      ).toMatchObject([
        { id: "guardiao", level: "beginner", outsideLimit: true },
      ]);
      expect(resolve("emissario-ubaneri")).toEqual([]);
    });

    test("Com parceiro de origem dentro e fora do limite", () => {
      expect(resolve("ginete-de-tumarkhan")).toMatchObject([
        { id: "tumarkhan", outsideLimit: false },
      ]);
      expect(resolve("um-com-os-kami")).toMatchObject([
        { id: "kami", outsideLimit: true },
      ]);
    });

    test("Com parceiro de origem que depende de um poder", () => {
      const entries = (originPowers: string[]) =>
        resolvePartnerEntries({ originId: "animal-friend", originPowers });
      expect(entries([])).toEqual([]);
      expect(entries(["special-friend"])).toMatchObject([
        { id: "animal-de-estimacao", outsideLimit: true },
      ]);
    });

    test("Com parceiro de origem que não evolui", () => {
      expect(
        resolvePartnerEntries({
          originId: "irmao-sem-esporas",
          characterLevel: 20,
        })[0]!.level,
      ).toBe("beginner");
    });

    test("Com perícias além do que o nível permite", () => {
      const skills = ["medicine", "deception", "performance"];
      expect(
        resolvePartnerEntries({
          partners: [{ id: "ajudante", skills }],
          characterLevel: 1,
        })[0]!.skills,
      ).toEqual(["medicine", "deception"]);
    });
  });

  describe(".getPartnerEffects()", () => {
    test("Com efeitos diferentes em cada nível", () => {
      const at = (level: string) =>
        getPartnerEffects([{ id: "guardiao", level }]);

      expect(at("beginner")).toMatchObject({ defense: 2, savingThrows: 0 });
      expect(at("veteran")).toMatchObject({ defense: 3, savingThrows: 0 });
      expect(at("master")).toMatchObject({ defense: 4, savingThrows: 2 });
    });

    test("Com bônus nas perícias escolhidas do ajudante", () => {
      expect(
        getPartnerEffects([
          { id: "ajudante", level: "master", skills: ["stealth", "survival"] },
        ]).skillBonuses,
      ).toEqual({ stealth: 4, survival: 4 });
    });

    test("Com vários parceiros e o maior bônus de cada estatística", () => {
      const effects = getPartnerEffects([
        { id: "guardiao", level: "veteran" },
        { id: "guardiao", level: "beginner" },
        // @ts-expect-error: só arquivos inválidos trazem `false` aqui.
        { id: "paladino-unico", level: "master", fromOrigin: false },
        { id: "perseguidor", level: "beginner" },
        { id: "vigilante", level: "beginner" },
      ]);

      expect(effects.defense).toBe(3);
      expect(effects.skillBonuses.perception).toBe(2);
    });

    test("Com montaria montada e desmontada", () => {
      const entry = { id: "cao-de-caca", level: "veteran" };

      expect(getPartnerEffects([entry]).defense).toBe(0);
      expect(getPartnerEffects([{ ...entry, mounted: true }]).defense).toBe(2);
    });

    test("Com id e nível desconhecidos", () => {
      expect(
        getPartnerEffects([
          { id: "nada", level: "master" },
          { id: "guardiao", level: "lendario" },
        ]),
      ).toEqual({ defense: 0, savingThrows: 0, skillBonuses: {} });
    });
  });

  describe(".isPartnerRequirementMet()", () => {
    test("Sem requisito, com divindade, classe e status divino", () => {
      const isMet = (
        requirement: Partner["requirement"] | null,
        context: Partial<RequirementContext> = {},
      ) =>
        isPartnerRequirementMet(
          // Só a exigência é lida.
          { requirement } as Partner,
          { deityId: null, classLevels: {}, divineStatus: 0, ...context },
        );

      expect(isMet(null)).toBe(true);
      expect(isMet({ deity: "khalmyr" })).toBe(false);
      expect(isMet({ deity: "khalmyr" }, { deityId: "nimb" })).toBe(false);
      expect(isMet({ deity: "khalmyr" }, { deityId: "khalmyr" })).toBe(true);
      expect(isMet({ classId: "druid" })).toBe(false);
      expect(isMet({ classId: "druid" }, { classLevels: { druid: 1 } })).toBe(
        true,
      );
      expect(isMet({ divineStatus: true })).toBe(false);
      expect(isMet({ divineStatus: true }, { divineStatus: 1 })).toBe(true);
    });

    test("Com montaria só para devotos de deuses que têm paladinos", () => {
      const isMet = (deityId: string | null) =>
        // Sem `divineStatus`, que o pégaso não exige.
        isPartnerRequirementMet(partners.pegaso!, {
          deityId,
          classLevels: {},
        } as RequirementContext);

      expect(isMet(null)).toBe(false);
      expect(isMet("megalokk")).toBe(false);
      expect(isMet("khalmyr")).toBe(true);
      expect(isMet("valkaria")).toBe(true);
    });
  });

  describe(".validatePartners()", () => {
    const base = { characterLevel: 1, divineStatus: 0, classLevels: {} };
    const entry = (
      id: string,
      extra: Partial<PartnerEntry> = {},
    ): PartnerEntry => ({
      id,
      level: "beginner",
      skills: [],
      ...extra,
    });

    test("Com um e com dois parceiros no 1º nível", () => {
      expect(
        validatePartners({ ...base, entries: [entry("guardiao")] }),
      ).toEqual([]);
      expect(
        validatePartners({
          ...base,
          entries: [entry("guardiao"), entry("medico")],
        }).join(" "),
      ).toMatch(/limite é 1/);
    });

    test("Com montaria dentro e fora do limite", () => {
      const list = [entry("guardiao"), entry("cavalo")];

      expect(validatePartners({ ...base, entries: list })).not.toEqual([]);
      expect(
        validatePartners({
          ...base,
          entries: [list[0]!, { ...list[1]!, outsideLimit: true }],
        }),
      ).toEqual([]);
      expect(
        validatePartners({ ...base, characterLevel: 5, entries: list }),
      ).toEqual([]);
    });

    test("Com o mesmo parceiro escolhido duas vezes", () => {
      expect(
        validatePartners({
          ...base,
          characterLevel: 5,
          entries: [entry("guardiao"), entry("guardiao")],
        }).join(" "),
      ).toMatch(/mais de uma vez/);
    });

    test("Com perícias do ajudante ausentes, proibidas e válidas", () => {
      const run = (skillIds: string[]) =>
        validatePartners({
          ...base,
          entries: [entry("ajudante", { skills: skillIds })],
        });

      expect(run([]).join(" ").toLowerCase()).toContain("escolha 2 perícia");
      expect(run(["fight", "stealth"])).not.toEqual([]);
      expect(run(["stealth", "survival"])).toEqual([]);
    });

    test("Com perícias num parceiro que não as escolhe", () => {
      expect(
        validatePartners({
          ...base,
          entries: [entry("guardiao", { skills: ["stealth"] })],
        }).join(" "),
      ).toMatch(/não escolhe perícias/);
    });

    test("Com requisito de status divino do parceiro", () => {
      const entries = [entry("paladino-unico")];

      expect(validatePartners({ ...base, entries }).join(" ")).toMatch(/exige/);
      expect(validatePartners({ ...base, divineStatus: 1, entries })).toEqual(
        [],
      );
    });

    test("Com montaria sagrada abaixo do 5º nível de paladino", () => {
      const entries = [entry("cavalo", { sacred: true })];

      expect(validatePartners({ ...base, entries })).not.toEqual([]);
      expect(
        validatePartners({ ...base, classLevels: { paladin: 5 }, entries }),
      ).toEqual([]);
    });

    test("Sem a escolha do alikunhá", () => {
      expect(
        validatePartners({ entries: [], originId: "andarilho-ubaneri" }),
      ).toEqual([
        "Escolha o elemento e o tipo do alikunhá (parceiro da origem).",
      ]);
    });

    test("Com id ou lista inválidos", () => {
      expect(validatePartners({ ...base, entries: [entry("x")] })).toEqual([
        "Escolha um parceiro válido (parceiro 1).",
      ]);
      // @ts-expect-error: valor inválido de propósito.
      expect(validatePartners({ entries: null })).toEqual([
        "A lista de parceiros é inválida.",
      ]);
    });
  });

  describe(".getGrantedPartnerEntries()", () => {
    const druidChoice = (type: string) => ({
      type: "class" as const,
      classId: "druid",
      id: "animal-companion",
      options: { companionType: type },
    });

    test("Com companheiro animal no tipo da opção e nível da classe", () => {
      const at = (druidLevel: number) =>
        getGrantedPartnerEntries({
          powerChoices: [druidChoice("guardian"), druidChoice("tracker")],
          classLevels: { druid: druidLevel },
          characterLevel: druidLevel,
        });

      expect(at(3).map(({ id, level }) => [id, level])).toEqual([
        ["guardiao", "beginner"],
        ["perseguidor", "beginner"],
      ]);
      expect(at(7)[0]!.level).toBe("veteran");
      expect(at(15)[0]!.level).toBe("master");
      expect(at(3)[0]!.fromGrant).toBe("druid-companion:1");
      expect(at(3)[1]!.fromGrant).toBe("druid-companion:2");
    });

    test("Com autômato que evolui e homúnculo sempre iniciante", () => {
      const entries = getGrantedPartnerEntries({
        powerChoices: [
          {
            type: "class",
            classId: "inventor",
            id: "automaton",
            options: { automatonType: "combatant" },
          },
          { type: "class", classId: "inventor", id: "homunculus", options: {} },
        ],
        classLevels: { inventor: 15 },
        characterLevel: 15,
      });

      expect(entries.map(({ id, level }) => [id, level])).toEqual([
        ["combatente", "master"],
        ["ajudante", "beginner"],
      ]);
    });

    test("Com poder geral Parceiro no nível do personagem", () => {
      const [entry] = getGrantedPartnerEntries({
        powerChoices: [
          {
            type: "general",
            id: "parceiro",
            options: { partnerType: "guardian" },
          },
        ],
        classLevels: { warrior: 9 },
        characterLevel: 9,
      });

      expect(entry).toMatchObject({ id: "guardiao", level: "veteran" });
    });

    test("Com montaria do cavaleiro e do paladino", () => {
      const run = (
        classId: string,
        choiceKey: "knightPath" | "paladinBlessing",
        choiceValue: string,
        level: number,
      ) =>
        getGrantedPartnerEntries({
          classFeatureChoices: [{ classId, [choiceKey]: choiceValue }],
          classLevels: { [classId]: level },
          characterLevel: level,
        });

      expect(run("knight", "knightPath", "mount", 5)[0]).toMatchObject({
        id: "cavalo",
        level: "veteran",
      });
      expect(
        run("paladin", "paladinBlessing", "sacred-mount", 11)[0]!.level,
      ).toBe("master");
      expect(run("knight", "knightPath", "bastion", 5)).toEqual([]);
    });

    test("Com poderes concedidos e parceiro alternativo", () => {
      const entries = getGrantedPartnerEntries({
        deityPowers: ["companheiro-celeste", "companheiro-silvestre"],
        granted: { "companheiro-silvestre": { partnerId: "bogum" } },
        characterLevel: 3,
      });

      expect(entries.map(({ id }) => id)).toEqual(["luminar", "bogum"]);
      expect(entries[0]!.level).toBe("beginner");
    });

    test("Com alternativa inválida trocada pelo parceiro padrão", () => {
      const [entry] = getGrantedPartnerEntries({
        deityPowers: ["egide-dos-mares"],
        granted: { "egide-dos-mares": { partnerId: "cavalo" } },
      });

      expect(entry!.id).toBe("guardiao");
    });

    test("Com nível da dádiva conforme o status divino", () => {
      const level = (divineStatus: number) =>
        getGrantedPartnerEntries({
          giftIds: ["dadiva-paladino-unico"],
          divineStatus,
        })[0]!.level;
      expect([3, 4, 5].map(level)).toEqual(["beginner", "veteran", "master"]);
    });

    test("Com perícia extra escolhida na dádiva Clero", () => {
      const [entry] = getGrantedPartnerEntries({
        giftIds: ["dadiva-clero"],
        divineStatus: 1,
        granted: {
          "dadiva-clero": { partnerId: "medico", skills: ["medicine"] },
        },
      });

      expect(entry).toMatchObject({ id: "medico", level: "beginner" });
      expect(getPartnerEffects([entry!]).skillBonuses).toEqual({
        religion: 2,
        medicine: 2,
      });
      expect(
        validatePartners({
          entries: [entry!],
          characterLevel: 1,
          divineStatus: 1,
        }),
      ).toEqual([]);
      expect(
        validatePartners({
          entries: [{ ...entry!, skills: [] }],
          characterLevel: 1,
          divineStatus: 1,
        }).join(" "),
      ).toMatch(/Escolha 1 perícia/);
    });
  });

  describe(".getPowerPartnerBonuses()", () => {
    test("Com escudeiro, pajem e montaria do cavaleiro", () => {
      const knight = (id: string) => ({
        type: "class" as const,
        classId: "knight",
        id,
      });

      expect(
        getPowerPartnerBonuses({
          powerChoices: [knight("squire"), knight("page")],
          wearingArmor: true,
        }),
      ).toEqual({ defense: 1, skillBonuses: { diplomacy: 2 } });
      expect(
        getPowerPartnerBonuses({
          powerChoices: [knight("squire")],
          wearingArmor: false,
        }).defense,
      ).toBe(0);
      expect(
        getPowerPartnerBonuses({
          classFeatureChoices: [{ classId: "knight", knightPath: "mount" }],
        }).skillBonuses,
      ).toEqual({ animalHandling: 5, ride: 5 });
    });
  });
});
