import {
  type Requirement,
  type RequirementCharacter,
  canChooseDeity,
  evaluateRequirements,
  getAvailableOptions,
  getRaceBonusSkillCount,
  hasMutuallyExclusiveSelections,
  raceAllowsOrigin,
  raceHasCreationChoices,
  resolveChoice,
  resolveClassSkillSelection,
  resolveHumanVersatility,
  resolveLefouDeformity,
  resolveOriginBenefits,
  resolveRaceChoices,
  resolveSpellSelection,
} from "@/features/character-sheet/lib/rules/choices.ts";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import type {
  HeritageOptions,
  PosthumousMemory,
  RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";

const isEligible = (
  requirements: Requirement | undefined,
  character: RequirementCharacter,
) => evaluateRequirements(requirements, character).eligible;

const canFollow = (
  deityId: string,
  character: Omit<Parameters<typeof canChooseDeity>[0], "deityId">,
) => canChooseDeity({ deityId, ...character }).eligible;

describe("features/character-sheet/lib/rules/choices.ts", () => {
  describe(".evaluateRequirements()", () => {
    test("Sem o poder exigido como pré-requisito", () => {
      const result = evaluateRequirements(
        generalPowers.inexpugnavel!.requirements,
        { level: 6, powers: [] },
      );

      expect(result).toEqual({
        eligible: false,
        missing: ["poder encouracado"],
      });
    });

    test("Com o poder exigido, no nível mínimo e um nível abaixo", () => {
      const { requirements } = generalPowers.inexpugnavel!;
      const powers = ["encouracado"];

      expect(isEligible(requirements, { level: 6, powers })).toBe(true);
      expect(isEligible(requirements, { level: 5, powers })).toBe(false);
    });

    test("Com proficiência, mas sem a perícia treinada exigida", () => {
      const { requirements } = generalPowers["estilo-de-arma-e-escudo"]!;
      const proficiencies = ["shields"];

      expect(
        isEligible(requirements, { proficiencies, trainedSkills: [] }),
      ).toBe(false);
      expect(
        isEligible(requirements, { proficiencies, trainedSkills: ["fight"] }),
      ).toBe(true);
      expect(
        isEligible(requirements, {
          proficiencies: [],
          trainedSkills: ["fight"],
        }),
      ).toBe(false);
    });

    test("Com o mesmo poder da Tormenta informado em duas listas", () => {
      const threePowers = ["anatomia-insana", "antenas", "carapaca"];

      expect(
        isEligible(tormentaPowers["legiao-aberrante"]!.requirements, {
          powers: threePowers,
          tormentaPowers: threePowers,
        }),
      ).toBe(false);
    });

    test("Com a quantidade de poderes da Tormenta e o poder específico", () => {
      const { requirements } = tormentaPowers["legiao-aberrante"]!;
      const withPowers = (...ids: string[]) =>
        isEligible(requirements, { tormentaPowers: ids });

      expect(withPowers("anatomia-insana", "antenas", "carapaca")).toBe(false);
      expect(
        withPowers("anatomia-insana", "antenas", "carapaca", "dentes-afiados"),
      ).toBe(true);
      expect(
        withPowers("antenas", "carapaca", "dentes-afiados", "visco-rubro"),
      ).toBe(false);
    });

    test("Com requisito de classe ou de habilidade de classe", () => {
      const immortality = grantedPowers["dom-da-imortalidade"]!.requirements;
      const theurgist = grantedPowers["teurgista-mistico"]!.requirements;

      expect(
        isEligible(immortality, { deity: "thyatis", classIds: ["warrior"] }),
      ).toBe(false);
      expect(
        isEligible(immortality, { deity: "thyatis", classIds: ["paladin"] }),
      ).toBe(true);
      expect(
        isEligible(immortality, { deity: "khalmyr", classIds: ["paladin"] }),
      ).toBe(false);
      expect(isEligible(theurgist, { deity: "wynna", classFeatures: [] })).toBe(
        false,
      );
      expect(
        isEligible(theurgist, {
          deity: "wynna",
          classFeatures: ["spellcasting"],
        }),
      ).toBe(true);
    });

    test("Com vários pré-requisitos pendentes, lista todos", () => {
      const { requirements } = generalPowers.fanatico!;

      expect(evaluateRequirements(requirements, { level: 1 })).toEqual({
        eligible: false,
        missing: ["poder encouracado", "nível de personagem 12"],
      });
      expect(
        isEligible(requirements, { level: 12, powers: ["encouracado"] }),
      ).toBe(true);
    });

    test("Com alternativas, basta cumprir uma delas", () => {
      const requirements = {
        any: [{ trainedSkill: "fight" }, { power: "esquiva" }],
      };

      expect(isEligible(requirements, { powers: ["esquiva"] })).toBe(true);
      expect(evaluateRequirements(requirements, {}).missing).toEqual([
        "um dos seguintes requisitos: treinamento em fight ou poder esquiva",
      ]);
    });

    test("Briga de Rua com Briga ou com Estilo Desarmado", () => {
      const { requirements } = generalPowers["briga-de-rua"]!;

      expect(isEligible(requirements, { powers: ["brawling"] })).toBe(true);
      expect(isEligible(requirements, { powers: ["estilo-desarmado"] })).toBe(
        true,
      );
      expect(isEligible(requirements, { powers: ["esquiva"] })).toBe(false);
    });

    test("Tradição Perdida só para não humano com a habilidade Magias", () => {
      const { requirements } = generalPowers["tradicao-perdida"]!;
      const classFeatures = ["spellcasting"];

      expect(isEligible(requirements, { raceId: "elf", classFeatures })).toBe(
        true,
      );
      expect(isEligible(requirements, { raceId: "human", classFeatures })).toBe(
        false,
      );
      expect(isEligible(requirements, { raceId: "elf" })).toBe(false);
    });

    test("Familiar de Elemento só para qareen com um dos quatro elementos", () => {
      const { requirements } = generalPowers["familiar-de-elemento"]!;
      const withElement = (
        raceId: string,
        elementalResistance: string | undefined,
      ) =>
        isEligible(requirements, {
          raceId,
          raceChoices: { elementalResistance },
        });

      expect(withElement("qareen", "fire")).toBe(true);
      expect(withElement("qareen", "light")).toBe(false);
      expect(withElement("qareen", undefined)).toBe(false);
      expect(withElement("elf", "fire")).toBe(false);
    });

    test("Exaltar Honra só para devoto de Lin-Wu com Abençoado ou Devoto Fiel", () => {
      const { requirements } = grantedPowers["exaltar-honra"]!;
      const withFeature = (deity: string, feature: string) =>
        isEligible(requirements, { deity, classFeatures: [feature] });

      expect(withFeature("linwu", "blessed")).toBe(true);
      // Abençoado do Santo.
      expect(withFeature("linwu", "saint-blessed")).toBe(true);
      expect(withFeature("linwu", "faithful-devotee")).toBe(true);
      expect(withFeature("linwu", "spellcasting")).toBe(false);
      expect(withFeature("khalmyr", "blessed")).toBe(false);
    });

    test("Com proficiência na arma escolhida, aceita qualquer tipo de arma", () => {
      const { requirements } = generalPowers["foco-em-arma"]!;

      expect(
        isEligible(requirements, { proficiencies: ["simple-weapons"] }),
      ).toBe(true);
      expect(
        isEligible(requirements, {
          proficiencies: ["shields", "martial-weapons"],
        }),
      ).toBe(true);
      expect(isEligible(requirements, { proficiencies: ["shields"] })).toBe(
        false,
      );
    });

    test("Com poder de distinção, exige distinção, patamar, atributo e poder", () => {
      const { requirements } =
        distinctionPowers["campeao-dojo-golpe-concentrado"]!;
      const character = {
        level: 5,
        distinctionIds: ["dojo-champion"],
        attributes: { wisdom: 2 },
        powers: ["brawling"],
      };

      expect(isEligible(requirements, character)).toBe(true);
      for (const missing of [
        { level: 4 },
        { distinctionIds: [] },
        { attributes: { wisdom: 1 } },
        { powers: [] },
      ]) {
        expect(isEligible(requirements, { ...character, ...missing })).toBe(
          false,
        );
      }
    });

    test.each<
      [string, Requirement, RequirementCharacter, RequirementCharacter, string]
    >([
      [
        "círculo de magia",
        { spellCircle: 2 },
        { maximumSpellCircle: 2 },
        { maximumSpellCircle: 1 },
        "capacidade de lançar magias de 2º círculo",
      ],
      [
        "nível em uma classe",
        { minClassLevel: 3, classId: "bard" },
        { classLevels: { bard: 3, warrior: 1 } },
        { classLevels: { bard: 2, warrior: 9 } },
        "nível 3 na classe bard",
      ],
      [
        "Caminho de classe",
        { classPath: { classId: "arcanist", paths: ["wizard", "witch"] } },
        { classPaths: { arcanist: "wizard" } },
        { classPaths: { arcanist: "sorcerer" } },
        "caminho arcanist: wizard ou witch",
      ],
      [
        "povo",
        { specialGroup: "duyshidakk" },
        { specialDevoteeGroup: "duyshidakk" },
        {},
        "povo duyshidakk",
      ],
      [
        "raça permitida",
        { races: ["elf", "half-elf"] },
        { raceId: "half-elf" },
        { raceId: "dwarf" },
        "raça elf ou half-elf",
      ],
      [
        "raça proibida",
        { notRaces: ["golem"] },
        { raceId: "dwarf" },
        { raceId: "golem" },
        "raça diferente de golem",
      ],
      [
        "escolha racial",
        { raceChoice: { key: "lineage", values: ["aggelus"] } },
        { raceChoices: { lineage: "aggelus" } },
        { raceChoices: { lineage: "sulfure" } },
        "lineage aggelus",
      ],
      [
        "atributo máximo",
        { attributeMaximum: "intelligence", maximum: 0 },
        { attributes: { intelligence: 0 } },
        { attributes: { intelligence: 1 } },
        "intelligence 0 ou menor",
      ],
      [
        "status divino",
        { divineStatus: 2 },
        { divineStatus: 2 },
        { divineStatus: 1 },
        "status divino 2",
      ],
      [
        "natureza divina",
        { divineNature: ["ascended-mortal"] },
        { divineNature: "ascended-mortal" },
        { divineNature: "outra" },
        "natureza divina ascended-mortal",
      ],
      [
        "quantidade de poderes da distinção",
        { distinctionPowers: 2, distinctionId: "tibarite" },
        {
          powers: ["tibarita-faro-para-tesouro", "tibarita-o-preco-do-sucesso"],
        },
        { powers: ["tibarita-faro-para-tesouro", "esquiva"] },
        "2 poderes da distinção tibarite",
      ],
      [
        "quantidade de poderes de grupo",
        { powerCategory: "group", minimum: 2 },
        { powers: ["exercito-de-um-grupo-so", "mao-amiga"] },
        { powers: ["exercito-de-um-grupo-so", "esquiva"] },
        "2 poderes de group",
      ],
      [
        "divindade qualquer",
        { hasDeity: true },
        { deity: "khalmyr" },
        {},
        "devoção a uma divindade",
      ],
      [
        "quantidade de poderes concedidos, sem contar repetidos",
        { minGrantedPowers: 2 },
        { grantedPowers: ["a", "b"] },
        { grantedPowers: ["a", "a"] },
        "2 poderes concedidos",
      ],
      [
        "quantidade de poderes de magia",
        { powerCategory: "magic", minimum: 2 },
        { powers: ["magia-acelerada", "magia-ampliada"] },
        { powers: ["magia-acelerada", "comandar"] },
        "2 poderes de magic",
      ],
      [
        "magia conhecida",
        { spell: "servo-divino" },
        { knownSpellIds: ["servo-divino"] },
        { knownSpellIds: ["luz"] },
        "magia servo-divino",
      ],
    ])(
      "Com requisito de %s cumprido e não cumprido",
      (_name, requirements, eligible, ineligible, message) => {
        expect(evaluateRequirements(requirements, eligible)).toEqual({
          eligible: true,
          missing: [],
        });
        expect(evaluateRequirements(requirements, ineligible)).toEqual({
          eligible: false,
          missing: [message],
        });
      },
    );
  });

  describe(".getAvailableOptions()", () => {
    test("Com opções já escolhidas e sem o requisito", () => {
      const options = [
        { id: "encouracado", requirements: { proficiency: "heavy-armor" } },
        { id: "inexpugnavel", requirements: { power: "encouracado" } },
        { id: "free", requirements: {} },
        { id: "repeatable", requirements: {}, repeatable: true },
      ];

      expect(
        getAvailableOptions(options, {
          level: 1,
          proficiencies: ["heavy-armor"],
          powers: [],
          selections: ["free", "repeatable"],
        }).map(({ id }) => id),
      ).toEqual(["encouracado", "repeatable"]);
    });

    test("Com poder que exclui a outra opção", () => {
      const options = [
        grantedPowers["dom-da-imortalidade"]!,
        grantedPowers["dom-da-ressurreicao"]!,
      ];
      const character = { deity: "thyatis", classIds: ["paladin", "cleric"] };

      expect(getAvailableOptions(options, character)).toEqual(options);
      expect(
        getAvailableOptions(options, {
          ...character,
          grantedPowers: ["dom-da-imortalidade"],
        }),
      ).toEqual([]);
    });
  });

  describe(".hasMutuallyExclusiveSelections()", () => {
    test("Com par exclusivo e com par compatível", () => {
      const options = [
        grantedPowers["dom-da-imortalidade"]!,
        grantedPowers["dom-da-ressurreicao"]!,
        grantedPowers["dom-da-profecia"]!,
      ];

      expect(
        hasMutuallyExclusiveSelections(
          ["dom-da-imortalidade", "dom-da-ressurreicao"],
          options,
        ),
      ).toBe(true);
      expect(
        hasMutuallyExclusiveSelections(
          ["dom-da-imortalidade", "dom-da-profecia"],
          options,
        ),
      ).toBe(false);
    });
  });

  describe(".resolveChoice()", () => {
    test("Com dois poderes mutuamente exclusivos", () => {
      const result = resolveChoice({
        options: [
          grantedPowers["dom-da-imortalidade"]!,
          grantedPowers["dom-da-ressurreicao"]!,
        ],
        selectedIds: ["dom-da-imortalidade", "dom-da-ressurreicao"],
        character: { deity: "thyatis", classIds: ["paladin", "cleric"] },
        minimum: 2,
        maximum: 2,
      });

      expect(result).toEqual({
        valid: false,
        errors: ["Não é possível escolher poderes mutuamente exclusivos."],
        selected: [],
      });
    });

    test("Com quantidade, repetição e opção inexistente", () => {
      const resolve = (selectedIds: string[]) =>
        resolveChoice({
          options: [{ id: "one" }, { id: "two" }],
          selectedIds,
          character: {},
          minimum: 1,
          maximum: 2,
        });

      expect(resolve(["one", "two"])).toEqual({
        valid: true,
        errors: [],
        selected: ["one", "two"],
      });
      expect(resolve([]).errors).toEqual(["Escolha entre 1 e 2 opção(ões)."]);
      expect(resolve(["one", "one"]).errors).toEqual([
        "Não é permitido selecionar a mesma opção mais de uma vez.",
      ]);
      expect(resolve(["three"]).errors).toEqual([
        "Uma ou mais opções não atendem aos requisitos.",
      ]);
      // @ts-expect-error: valor inválido de propósito.
      expect(resolve(null)).toEqual({
        valid: false,
        errors: ["Selecione opções válidas."],
      });
    });
  });

  describe(".resolveHumanVersatility()", () => {
    test("Trocando uma perícia por um poder geral", () => {
      expect(
        resolveHumanVersatility({
          selectedSkills: ["stealth"],
          selectedGeneralPower: "combate-defensivo",
        }).valid,
      ).toBe(true);
      expect(
        resolveHumanVersatility({
          selectedSkills: ["stealth", "fight"],
          selectedGeneralPower: "combate-defensivo",
        }).valid,
      ).toBe(false);
    });

    test("Com uma única perícia e sem poder geral", () => {
      expect(
        resolveHumanVersatility({ selectedSkills: ["stealth"] }).errors,
      ).toEqual(["Escolha duas perícias para a habilidade Versátil."]);
    });

    test("Com perícia repetida, aceita apenas Ofício", () => {
      expect(
        resolveHumanVersatility({ selectedSkills: ["stealth", "stealth"] })
          .valid,
      ).toBe(false);
      expect(
        resolveHumanVersatility({ selectedSkills: ["craft", "craft"] }).valid,
      ).toBe(true);
    });
  });

  describe(".resolveOriginBenefits()", () => {
    test("Com dois benefícios da lista da origem", () => {
      expect(
        resolveOriginBenefits({
          originId: "acolyte",
          selectedSkills: ["medicine"],
          selectedPowers: ["vontade-de-ferro"],
        }).valid,
      ).toBe(true);
    });

    test("Com um benefício que não pertence à origem", () => {
      expect(
        resolveOriginBenefits({
          originId: "acolyte",
          selectedSkills: ["fight"],
          selectedPowers: ["vontade-de-ferro"],
        }).errors,
      ).toEqual([
        "Uma ou mais perícias não fazem parte dos benefícios da origem.",
      ]);
    });

    test("Com um único benefício, só o adolescente é aceito", () => {
      const resolve = (benefitCount?: number) =>
        resolveOriginBenefits({
          originId: "acolyte",
          selectedSkills: ["medicine"],
          benefitCount,
        });

      expect(resolve(1).valid).toBe(true);
      expect(resolve(undefined).errors).toEqual([
        "Escolha exatamente dois benefícios da origem.",
      ]);
    });

    test("Com os benefícios definidos pelo mestre para o amnésico", () => {
      const result = resolveOriginBenefits({
        originId: "amnesiac",
        selectedPowers: ["gradual-memories"],
        specialSelections: {
          gameMasterSkill: "perception",
          gameMasterPower: "sortudo",
        },
      });

      expect(result.valid).toBe(true);
      expect(result.selected!.skills).toEqual(["perception"]);
      expect(result.selected!.powers).toEqual(["sortudo", "gradual-memories"]);
    });

    test("Com poder de combate, só a origem que oferece essa opção aceita", () => {
      const resolve = (originId: string, skillId: string) =>
        resolveOriginBenefits({
          originId,
          selectedSkills: [skillId],
          selectedPowers: ["ataque-poderoso"],
          specialSelections: { combatPower: "ataque-poderoso" },
        });

      expect(resolve("henchman", "fight").valid).toBe(true);
      expect(resolve("acolyte", "medicine").errors).toEqual([
        "Esta origem não permite escolher um poder de combate.",
      ]);
    });

    test("Com origem regional, exige exatamente o benefício dela", () => {
      const resolve = (selectedSkills: string[], selectedPowers: string[]) =>
        resolveOriginBenefits({
          originId: "legionario",
          selectedSkills,
          selectedPowers,
        });

      expect(resolve(["war"], ["legionario"]).valid).toBe(true);
      expect(resolve(["fight"], []).errors).toEqual([
        "As perícias da origem regional não correspondem ao benefício.",
        "Os poderes da origem regional não correspondem ao benefício.",
      ]);
    });
  });

  describe(".raceAllowsOrigin()", () => {
    test("Com raça construída (golem e mashin) e com raça comum", () => {
      expect(raceAllowsOrigin("mashin")).toBe(false);
      expect(raceAllowsOrigin("golem")).toBe(false);
      expect(raceAllowsOrigin("human")).toBe(true);
    });
  });

  describe(".raceHasCreationChoices()", () => {
    test("Com e sem escolhas raciais a fazer", () => {
      expect(raceHasCreationChoices("dwarf")).toBe(false);
      expect(raceHasCreationChoices("human")).toBe(true);
      expect(raceHasCreationChoices("qareen")).toBe(true);
      expect(raceHasCreationChoices("inexistente")).toBe(true);
    });
  });

  describe(".getRaceBonusSkillCount()", () => {
    test("Com maravilha mecânica no lugar de uma das perícias do mashin", () => {
      expect(getRaceBonusSkillCount("mashin", {})).toBe(2);
      expect(getRaceBonusSkillCount("mashin", { mechanicalWonder: "" })).toBe(
        2,
      );
      expect(
        getRaceBonusSkillCount("mashin", { mechanicalWonder: "mana-dynamo" }),
      ).toBe(1);
      expect(getRaceBonusSkillCount("hobgoblin", {})).toBe(0);
    });
  });

  describe(".resolveRaceChoices()", () => {
    const isValid = (raceId: string, selections: RaceSelections) =>
      resolveRaceChoices({ raceId, selections }).valid;

    test("Com raça inexistente", () => {
      expect(resolveRaceChoices({ raceId: "inexistente" })).toEqual({
        valid: false,
        errors: ["Raça não encontrada."],
      });
    });

    test("Suraggel com linhagem válida e sem linhagem", () => {
      expect(isValid("suraggel", { lineage: "aggelus" })).toBe(true);
      expect(resolveRaceChoices({ raceId: "suraggel" }).errors).toEqual([
        "Escolha uma opção válida para a linhagem.",
      ]);
    });

    test("Suraggel com herança planar opcional", () => {
      const withHeritage = (
        heritage: string,
        heritageOptions?: HeritageOptions,
      ) =>
        resolveRaceChoices({
          raceId: "suraggel",
          selections: { lineage: "aggelus", heritage, heritageOptions },
        });

      expect(withHeritage("inexistente").valid).toBe(false);
      expect(withHeritage("deathok").valid).toBe(false);
      expect(
        withHeritage("deathok", { skills: ["stealth", "will"] }).selected,
      ).toEqual({
        lineage: "aggelus",
        heritage: "deathok",
        heritageOptions: { skills: ["stealth", "will"] },
      });
    });

    test("Sereia com duas magias distintas, repetidas ou de fora da lista", () => {
      expect(
        isValid("merfolk", { songOfTheSeas: ["sono", "enfeiticar"] }),
      ).toBe(true);
      expect(isValid("merfolk", { songOfTheSeas: ["sono", "sono"] })).toBe(
        false,
      );
      expect(isValid("merfolk", { songOfTheSeas: ["sono", "luz"] })).toBe(
        false,
      );
    });

    test("Osteon com habilidade de outra raça humanoide na Memória Póstuma", () => {
      const resolve = (posthumousMemory: PosthumousMemory) =>
        resolveRaceChoices({
          raceId: "osteon",
          selections: {
            posthumousMemory: {
              type: "humanoid-race-feature",
              ...posthumousMemory,
            },
          },
        });

      for (const raceId of ["human", "golem", "osteon", "inexistente"]) {
        expect(resolve({ raceId }).errors).toEqual([
          "Escolha uma raça humanoide válida para Memória Póstuma.",
        ]);
      }
      for (const featureId of [undefined, "invented-feature"]) {
        expect(resolve({ raceId: "dwarf", featureId }).errors).toEqual([
          "Escolha uma habilidade racial válida para Memória Póstuma.",
        ]);
      }
      expect(
        resolve({ raceId: "dwarf", featureId: "rock-knowledge" }).valid,
      ).toBe(true);
    });

    test("Osteon com perícia ou poder geral na Memória Póstuma", () => {
      const withMemory = (type: string, id: string) =>
        isValid("osteon", { posthumousMemory: { type, id } });

      expect(withMemory("trained-skill", "stealth")).toBe(true);
      expect(withMemory("trained-skill", "inexistente")).toBe(false);
      expect(withMemory("general-power", "esquiva")).toBe(true);
      expect(withMemory("general-power", "inexistente")).toBe(false);
    });

    test("Qareen com magia de 1º círculo e de círculo maior na Tatuagem Mística", () => {
      const withTattoo = (mysticTattoo: string) =>
        resolveRaceChoices({
          raceId: "qareen",
          selections: { elementalResistance: "fire", mysticTattoo },
        });

      expect(withTattoo("luz").valid).toBe(true);
      expect(withTattoo("desejo").errors).toEqual([
        "Escolha uma magia válida de 1º círculo para a Tatuagem Mística.",
      ]);
    });

    test("Kliren sem a especialização de Ofício do Vanguardista", () => {
      expect(
        resolveRaceChoices({
          raceId: "kliren",
          selections: { vanguardCraftSpecialization: "  " },
        }).errors,
      ).toContain("Escolha uma especialização de Ofício para Vanguardista.");
    });

    test("Kobolds com dois talentos do bando e seus pré-requisitos", () => {
      const withTalents = (...flockTalents: string[]) =>
        isValid("kobold", { flockTalents });

      expect(withTalents("amontoados", "tatica-de-enxame")).toBe(true);
      expect(withTalents("organizadinhos", "os-do-fundo")).toBe(true);
      expect(withTalents("os-do-fundo", "amontoados")).toBe(false);
      expect(withTalents("tatica-de-enxame", "diferentao")).toBe(false);
      expect(withTalents("amontoados")).toBe(false);
      expect(withTalents("amontoados", "amontoados")).toBe(false);
      expect(withTalents("amontoados", "invalido")).toBe(false);
    });

    test("Kobold com Ex-Familiar exige um familiar básico do arcanista", () => {
      const withFamiliar = (powerOptions: RaceSelections["powerOptions"]) =>
        isValid("kobold", {
          flockTalents: ["amontoados", "ex-familiar"],
          powerOptions,
        });

      expect(withFamiliar({})).toBe(false);
      expect(withFamiliar({ "ex-familiar": { familiarId: "dragon" } })).toBe(
        false,
      );
      expect(withFamiliar({ "ex-familiar": { familiarId: "cat" } })).toBe(true);
    });

    test("Kallyanach com herança dracônica e duas bênçãos", () => {
      const withBlessings = (
        dragonHeritage: string,
        dragonBlessings: string[],
        powerOptions?: RaceSelections["powerOptions"],
      ) =>
        isValid("kallyanach", {
          dragonHeritage,
          dragonBlessings,
          powerOptions,
        });

      expect(withBlessings("fire", ["dragon-breath", "draconic-senses"])).toBe(
        true,
      );
      expect(withBlessings("sound", ["dragon-breath", "draconic-senses"])).toBe(
        false,
      );
      expect(withBlessings("fire", ["dragon-breath"])).toBe(false);
      // Armamento Kallyanach exige a arma natural escolhida.
      expect(withBlessings("fire", ["armament", "dragon-breath"])).toBe(false);
      expect(
        withBlessings("fire", ["armament", "dragon-breath"], {
          armament: { weapon: "tail" },
        }),
      ).toBe(true);
    });

    test("Duende com três presentes diferentes e natureza animal", () => {
      const resolve = (selections: RaceSelections) =>
        resolveRaceChoices({
          raceId: "duende",
          selections: {
            duendeNature: "mineral",
            duendeSize: "medium",
            fairyGifts: ["enchant", "invisibility", "nature-tongue"],
            ...selections,
          },
        });

      expect(resolve({}).valid).toBe(true);
      expect(
        resolve({ fairyGifts: ["enchant", "invisibility"] }).errors,
      ).toEqual(["Escolha exatamente três presentes diferentes."]);
      expect(
        resolve({ fairyGifts: ["enchant", "enchant", "flight"] }).errors,
      ).toEqual(["Escolha exatamente três presentes diferentes."]);
      expect(
        resolve({ fairyGifts: ["enchant", "flight", "invalido"] }).errors,
      ).toEqual(["Um dos presentes não está disponível para o duende."]);
      // Maldição exige as informações extras.
      expect(
        resolve({ fairyGifts: ["curse", "flight", "enchant"] }).valid,
      ).toBe(false);
      expect(resolve({ duendeNature: "animal" }).valid).toBe(false);
      expect(
        resolve({ duendeNature: "animal", animalAttribute: "wisdom" }).valid,
      ).toBe(true);
    });

    test("Minauro com poder geral inexistente", () => {
      expect(
        resolveRaceChoices({
          raceId: "minauro",
          selections: { generalPower: "inexistente" },
        }).errors[0],
      ).toContain("Plurivalente");
    });

    test("Mashin com maravilha mecânica opcional e seus pré-requisitos", () => {
      const withWonder = (
        energySource: string,
        mechanicalWonder: string | undefined,
      ) =>
        isValid("mashin", {
          energySource,
          generalPower: "esquiva",
          mechanicalWonder,
        });

      expect(withWonder("steam", undefined)).toBe(true);
      expect(withWonder("steam", "")).toBe(true);
      expect(withWonder("steam", "improved-legs")).toBe(true);
      expect(withWonder("steam", "inventada")).toBe(false);
      // Canhão Energético exige Arma Acoplada.
      expect(withWonder("steam", "energy-cannon")).toBe(false);
      // Reservatório Alquímico exige a fonte de energia alquímica.
      expect(withWonder("steam", "alchemical-reservoir")).toBe(false);
      expect(withWonder("alchemical", "alchemical-reservoir")).toBe(true);
    });

    test("Golem com fonte de energia e a escolha complementar", () => {
      const withEnergy = (selections: RaceSelections) =>
        isValid("golem", { generalPower: "esquiva", ...selections });

      // Sem escolher a fonte de energia, vale a elemental do Livro Base.
      expect(withEnergy({})).toBe(false);
      expect(withEnergy({ elementalSource: "fire" })).toBe(true);
      expect(withEnergy({ elementalSource: "inexistente" })).toBe(false);
      expect(withEnergy({ energySource: "elemental" })).toBe(false);
      expect(
        withEnergy({ energySource: "elemental", elementalSource: "air" }),
      ).toBe(true);
      expect(withEnergy({ energySource: "alchemical" })).toBe(true);
      expect(withEnergy({ energySource: "steam" })).toBe(true);
      expect(withEnergy({ energySource: "sacred" })).toBe(false);
      // Só magia divina de 1º círculo: Bênção é divina; Armadura Arcana, não.
      expect(
        withEnergy({ energySource: "sacred", sacredSpell: "bencao" }),
      ).toBe(true);
      expect(
        withEnergy({ energySource: "sacred", sacredSpell: "armadura-arcana" }),
      ).toBe(false);
    });

    test("Golem com chassi ou tamanho inexistente", () => {
      const withVariant = (selections: RaceSelections) =>
        isValid("golem", {
          generalPower: "esquiva",
          elementalSource: "fire",
          ...selections,
        });

      expect(withVariant({ chassis: "pedra", golemSize: "small" })).toBe(true);
      expect(withVariant({ chassis: "ouro" })).toBe(false);
      expect(withVariant({ golemSize: "huge" })).toBe(false);
    });

    test("Golem com fonte de energia proibida pelo chassi", () => {
      const withChassis = (
        chassis: string,
        energySource: string | undefined,
        elementalSource?: string,
      ) =>
        isValid("golem", {
          generalPower: "esquiva",
          chassis,
          energySource,
          elementalSource,
        });

      expect(withChassis("carne", "steam")).toBe(false);
      expect(withChassis("carne", "elemental", "water")).toBe(false);
      // Sem fonte de energia escolhida, conta como elemental.
      expect(withChassis("carne", undefined, "fire")).toBe(false);
      expect(withChassis("carne", undefined, "earth")).toBe(true);
      expect(withChassis("carne", "alchemical")).toBe(true);
      expect(withChassis("gelo-eterno", undefined, "water")).toBe(true);
    });
  });

  describe(".resolveLefouDeformity()", () => {
    test("Com duas perícias", () => {
      expect(
        resolveLefouDeformity({ selectedSkills: ["stealth", "intimidation"] })
          .valid,
      ).toBe(true);
    });

    test("Trocando uma perícia por um poder da Tormenta", () => {
      expect(
        resolveLefouDeformity({
          selectedSkills: ["stealth"],
          selectedTormentaPower: "antenas",
        }).valid,
      ).toBe(true);
      expect(
        resolveLefouDeformity({
          selectedSkills: ["stealth"],
          selectedTormentaPower: "esquiva",
        }).errors,
      ).toEqual(["Escolha um poder da Tormenta válido."]);
    });

    test("Com uma única perícia e sem poder da Tormenta", () => {
      expect(
        resolveLefouDeformity({ selectedSkills: ["stealth"] }).errors,
      ).toEqual(["Escolha duas perícias para a Deformidade."]);
    });
  });

  describe(".resolveClassSkillSelection()", () => {
    test("Com segundo Ofício além do fixo do inventor", () => {
      const result = resolveClassSkillSelection({
        classId: "inventor",
        selectedSkills: ["craft", "knowledge", "fight", "perception"],
        intelligenceSkills: ["craft"],
        intelligence: 1,
      });

      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    });

    test("Com perícias fixas, da classe e de Inteligência", () => {
      const result = resolveClassSkillSelection({
        classId: "barbarian",
        selectedSkills: ["animalHandling", "athletics", "ride", "perception"],
        intelligence: 2,
        intelligenceSkills: ["mysticism", "knowledge"],
      });

      expect(result.valid).toBe(true);
      expect([...result.selected!].sort()).toEqual(
        [
          "fortitude",
          "fight",
          "animalHandling",
          "athletics",
          "ride",
          "perception",
          "mysticism",
          "knowledge",
        ].sort(),
      );
    });

    test("Com quantidade ou repetição inválida nas perícias de Inteligência", () => {
      const resolve = (intelligence: number, intelligenceSkills: string[]) =>
        resolveClassSkillSelection({
          classId: "barbarian",
          selectedSkills: ["animalHandling", "athletics", "ride", "perception"],
          intelligence,
          intelligenceSkills,
        });

      expect(resolve(-1, []).valid).toBe(true);
      expect(resolve(1, []).errors).toEqual([
        "Inteligência 1 concede 1 perícia(s) adicional(is).",
      ]);
      expect(resolve(1, ["athletics"]).errors).toEqual([
        "Uma perícia adicional de Inteligência não é válida ou já foi escolhida.",
      ]);
    });

    test("Sem escolher a perícia do grupo obrigatório", () => {
      expect(
        resolveClassSkillSelection({
          classId: "buccaneer",
          selectedSkills: [
            "athletics",
            "performance",
            "deception",
            "stealth",
            "perception",
          ],
        }).errors,
      ).toContain("Escolha uma perícia do grupo obrigatório 1.");
    });

    test("Com a outra perícia do grupo obrigatório entre as adicionais", () => {
      const resolve = (selectedSkills: string[]) =>
        resolveClassSkillSelection({
          classId: "warrior",
          groupSelections: { 0: "fight" },
          selectedSkills,
        });

      expect(resolve(["aim", "animalHandling"])).toEqual({
        valid: true,
        errors: [],
        issues: [],
        selected: ["fortitude", "fight", "aim", "animalHandling"],
      });
      expect(resolve(["fight", "animalHandling"]).errors).toEqual([
        "Uma perícia escolhida no grupo obrigatório não pode ser repetida.",
      ]);
    });
  });

  describe(".canChooseDeity()", () => {
    test("Com divindade inexistente", () => {
      expect(
        canChooseDeity({ deityId: "nao-existe", raceId: "human" }),
      ).toEqual({ eligible: false, reason: "Divindade não encontrada." });
    });

    test("Paladino humano só segue as divindades da classe", () => {
      const paladin = {
        raceId: "human",
        classIds: ["paladin"],
        gender: "female",
      };

      expect(canFollow("khalmyr", paladin)).toBe(true);
      expect(canFollow("valkaria", paladin)).toBe(true);
      expect(canFollow("tenebra", paladin)).toBe(false);
      expect(canChooseDeity({ ...paladin, deityId: "megalokk" })).toEqual({
        eligible: false,
        reason: "A classe do personagem não permite esta devoção.",
        restrictiveClassIds: ["paladin"],
      });
    });

    test("Druida humano só segue as divindades da classe", () => {
      const druid = { raceId: "human", classIds: ["druid"] };

      expect(canFollow("megalokk", druid)).toBe(true);
      expect(canFollow("aharadak", druid)).toBe(true);
      expect(canFollow("khalmyr", druid)).toBe(false);
      // Valkaria aceita qualquer classe, menos druidas.
      expect(canFollow("valkaria", druid)).toBe(false);
    });

    test("Clérigo e frade, de qualquer raça, seguem qualquer divindade", () => {
      expect(
        canFollow("khalmyr", { raceId: "elf", classIds: ["cleric", "friar"] }),
      ).toBe(true);
    });

    test("Druida ou paladino de raça devota, mas fora da lista do deus menor", () => {
      expect(
        canFollow("zakharov", { raceId: "dwarf", classIds: ["paladin"] }),
      ).toBe(true);
      expect(
        canFollow("goharom", { raceId: "dwarf", classIds: ["paladin"] }),
      ).toBe(false);
      expect(
        canFollow("goharom", { raceId: "dwarf", classIds: ["druid"] }),
      ).toBe(false);
    });

    test("Humano com qualquer divindade", () => {
      expect(canFollow("wynna", { raceId: "human" })).toBe(true);
      expect(
        canFollow("lamashtu", { raceId: "human", classIds: ["rogue"] }),
      ).toBe(true);
    });

    test("Clérigo ou frade de qualquer raça com qualquer divindade", () => {
      expect(
        canFollow("wynna", { raceId: "goblin", classIds: ["cleric"] }),
      ).toBe(true);
      expect(
        canFollow("sckhar", { raceId: "goblin", classIds: ["friar"] }),
      ).toBe(true);
    });

    test("Com raça ou classe na lista de devotos da divindade", () => {
      expect(
        canFollow("goharom", { raceId: "dwarf", classIds: ["rogue"] }),
      ).toBe(true);
      expect(
        canFollow("goharom", { raceId: "elf", classIds: ["warrior"] }),
      ).toBe(true);
      expect(
        canChooseDeity({
          deityId: "goharom",
          raceId: "elf",
          classIds: ["rogue"],
        }),
      ).toMatchObject({
        eligible: false,
        reason: "A raça ou a classe do personagem não permite esta devoção.",
      });
    });

    test("Com deus menor: vale a lista de raças do próprio deus", () => {
      expect(canFollow("goharom", { raceId: "galokk" })).toBe(true);
      expect(canFollow("goharom", { raceId: "satyr" })).toBe(false);
      expect(canFollow("gwendolynn", { raceId: "satyr" })).toBe(true);
      expect(canFollow("anilatir", { raceId: "harpy" })).toBe(true);
    });

    test("Com raça de suplemento: lista própria, qualquer divindade ou herdada", () => {
      expect(canFollow("linwu", { raceId: "mashin" })).toBe(true);
      expect(canFollow("khalmyr", { raceId: "mashin" })).toBe(false);
      expect(canFollow("khalmyr", { raceId: "finntroll" })).toBe(true);
      // O soterrado usa a lista do osteon, que não o cita pelo nome.
      expect(canFollow("tenebra", { raceId: "soterrado" })).toBe(true);
      expect(canFollow("khalmyr", { raceId: "soterrado" })).toBe(false);
    });

    test("Suraggel só com a linhagem aceita pela divindade", () => {
      for (const [deityId, allowed, denied] of [
        ["azgher", "aggelus", "sulfure"],
        ["kallyadranoch", "sulfure", "aggelus"],
      ] as const) {
        const follow = (lineage: string | undefined) =>
          canFollow(deityId, { raceId: "suraggel", lineage });

        expect(follow(allowed)).toBe(true);
        expect(follow(denied)).toBe(false);
        expect(follow(undefined)).toBe(false);
      }
    });

    test("Multiclasse usa a classe com menos opções de devoção", () => {
      const character = {
        raceId: "goblin",
        classIds: ["barbarian", "rogue"],
      };

      expect(
        canChooseDeity({ ...character, deityId: "arsenal" }),
      ).toMatchObject({
        eligible: false,
        reason:
          "A devoção não é permitida pela classe com a lista mais restrita de divindades.",
      });
      expect(canFollow("nimb", character)).toBe(true);
    });

    test("Thwor exige pertencer ao povo Duyshidakk", () => {
      expect(
        canFollow("thwor", { raceId: "human", classIds: ["cleric"] }),
      ).toBe(false);
      expect(
        canFollow("thwor", {
          raceId: "goblin",
          classIds: ["barbarian"],
          specialDevoteeGroup: "duyshidakk",
        }),
      ).toBe(true);
    });

    test("Clériga de Lena precisa ter dado à luz", () => {
      const cleric = {
        raceId: "human",
        classIds: ["cleric"],
        gender: "female",
      };

      expect(canFollow("lena", cleric)).toBe(false);
      expect(
        canFollow("lena", { ...cleric, lenaClericHasGivenBirth: true }),
      ).toBe(true);
      expect(
        canFollow("lena", {
          ...cleric,
          gender: "other",
          lenaClericHasGivenBirth: true,
        }),
      ).toBe(false);
    });

    test("Homem só é devoto de Lena como paladino", () => {
      const man = { raceId: "human", gender: "male" };

      expect(canFollow("lena", { ...man, classIds: ["warrior"] })).toBe(false);
      expect(canFollow("lena", { ...man, classIds: ["paladin"] })).toBe(true);
    });

    test("Com devoções abertas, ignora a raça e a classe", () => {
      const duende = { raceId: "duende" };
      const paladin = { raceId: "human", classIds: ["paladin"] };

      expect(canFollow("khalmyr", duende)).toBe(false);
      expect(canFollow("khalmyr", { ...duende, openDevotions: true })).toBe(
        true,
      );
      expect(canFollow("nimb", paladin)).toBe(false);
      expect(canFollow("nimb", { ...paladin, openDevotions: true })).toBe(true);
    });

    test("Com devoções abertas, mantém as exigências de gênero e de povo", () => {
      expect(
        canFollow("lena", {
          raceId: "human",
          gender: "male",
          openDevotions: true,
        }),
      ).toBe(false);
      expect(canFollow("thwor", { raceId: "human", openDevotions: true })).toBe(
        false,
      );
    });
  });

  describe(".resolveSpellSelection()", () => {
    test("Com magias distintas do tipo e círculo permitidos", () => {
      expect(
        resolveSpellSelection({
          selectedSpellIds: ["luz", "enfeiticar"],
          type: "arcane",
          maximumCircle: 1,
          minimum: 2,
          maximum: 2,
        }).valid,
      ).toBe(true);
    });

    test("Com magia acima do círculo permitido", () => {
      expect(
        resolveSpellSelection({
          selectedSpellIds: ["desejo"],
          type: "arcane",
          maximumCircle: 1,
        }).errors,
      ).toEqual([
        "Uma ou mais magias não estão disponíveis para esta classe ou círculo.",
      ]);
    });

    test("Com magia repetida", () => {
      expect(
        resolveSpellSelection({
          selectedSpellIds: ["luz", "luz"],
          type: "arcane",
          maximumCircle: 1,
        }).errors,
      ).toEqual(["Não escolha a mesma magia mais de uma vez."]);
    });

    test("Com magia de escola não permitida", () => {
      const resolve = (schools: string[]) =>
        resolveSpellSelection({
          selectedSpellIds: ["enfeiticar"],
          type: "arcane",
          maximumCircle: 1,
          schools,
        }).valid;

      expect(resolve(["enchantment"])).toBe(true);
      expect(resolve(["evocation"])).toBe(false);
    });
  });
});
