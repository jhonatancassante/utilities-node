import {
  evaluateRequirements,
  getAvailableOptions,
  hasMutuallyExclusiveSelections,
  resolveChoice,
  resolveHumanVersatility,
  resolveOriginBenefits,
  resolveRaceChoices,
  resolveSpellSelection,
  resolveLefouDeformity,
  resolveClassSkillSelection,
  canChooseDeity,
} from "@/features/character-sheet/lib/rules/choices.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

describe("features/character-sheet/lib/rules/choices.js", () => {
  describe(".evaluateRequirements()", () => {
    test("Bloqueia Inexpugnável sem Encouraçado", () => {
      const result = evaluateRequirements(
        generalPowers.inexpugnavel.requirements,
        {
          level: 6,
          powers: [],
        },
      );

      expect(result.eligible).toBe(false);
      expect(result.missing).toContain("poder encouracado");
    });

    test("Libera Inexpugnável só com Encouraçado e nível 6", () => {
      const requirements = generalPowers.inexpugnavel.requirements;

      expect(
        evaluateRequirements(requirements, {
          level: 6,
          powers: ["encouracado"],
        }).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements(requirements, {
          level: 5,
          powers: ["encouracado"],
        }).eligible,
      ).toBe(false);
    });

    test("Valida pré-requisitos de poderes de combate", () => {
      for (const powerId of ["quebrar-aprimorado", "trespassar"]) {
        expect(
          evaluateRequirements(generalPowers[powerId].requirements, {
            powers: [],
          }).eligible,
        ).toBe(false);

        expect(
          evaluateRequirements(generalPowers[powerId].requirements, {
            powers: ["ataque-poderoso"],
          }).eligible,
        ).toBe(true);
      }

      const shieldStyle = evaluateRequirements(
        generalPowers["estilo-de-arma-e-escudo"].requirements,
        { proficiencies: ["shields"], trainedSkills: [] },
      );
      expect(shieldStyle.eligible).toBe(false);

      expect(
        evaluateRequirements(
          generalPowers["estilo-de-arma-e-escudo"].requirements,
          { proficiencies: ["shields"], trainedSkills: ["fight"] },
        ).eligible,
      ).toBe(true);
    });

    test("Não conta poderes da Tormenta duplicados duas vezes", () => {
      expect(
        evaluateRequirements(tormentaPowers["legiao-aberrante"].requirements, {
          powers: ["anatomia-insana", "antenas", "carapaca"],
          tormentaPowers: ["anatomia-insana", "antenas", "carapaca"],
        }).eligible,
      ).toBe(false);
    });

    test("Valida pré-requisitos específicos dos poderes da Tormenta", () => {
      const legiao = tormentaPowers["legiao-aberrante"].requirements;
      expect(
        evaluateRequirements(legiao, {
          tormentaPowers: ["anatomia-insana", "antenas", "carapaca"],
        }).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(legiao, {
          tormentaPowers: [
            "anatomia-insana",
            "antenas",
            "carapaca",
            "dentes-afiados",
          ],
        }).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements(legiao, {
          tormentaPowers: [
            "antenas",
            "carapaca",
            "dentes-afiados",
            "visco-rubro",
          ],
        }).eligible,
      ).toBe(false);

      expect(
        evaluateRequirements(tormentaPowers["larva-explosiva"].requirements, {
          tormentaPowers: ["antenas", "carapaca"],
        }).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(tormentaPowers["larva-explosiva"].requirements, {
          tormentaPowers: ["dentes-afiados"],
        }).eligible,
      ).toBe(true);
    });

    test("Exige classe ou habilidade de classe nos poderes concedidos", () => {
      expect(
        evaluateRequirements(
          grantedPowers["dom-da-imortalidade"].requirements,
          {
            deity: "thyatis",
            classIds: ["warrior"],
          },
        ).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(
          grantedPowers["dom-da-imortalidade"].requirements,
          {
            deity: "thyatis",
            classIds: ["paladin"],
          },
        ).eligible,
      ).toBe(true);

      expect(
        evaluateRequirements(
          grantedPowers["dom-da-ressurreicao"].requirements,
          {
            deity: "thyatis",
            classIds: ["cleric"],
          },
        ).eligible,
      ).toBe(true);

      expect(
        evaluateRequirements(grantedPowers["teurgista-mistico"].requirements, {
          deity: "wynna",
          classFeatures: [],
        }).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(grantedPowers["teurgista-mistico"].requirements, {
          deity: "wynna",
          classFeatures: ["spellcasting"],
        }).eligible,
      ).toBe(true);
    });

    test("Identifica todos os pré-requisitos pendentes de Fanático", () => {
      const result = evaluateRequirements(generalPowers.fanatico.requirements, {
        level: 1,
        powers: [],
      });

      expect(result.eligible).toBe(false);
      expect(result.missing).toEqual([
        "poder encouracado",
        "nível de personagem 12",
      ]);
      expect(
        evaluateRequirements(generalPowers.fanatico.requirements, {
          level: 12,
          powers: ["encouracado"],
        }).eligible,
      ).toBe(true);
    });

    test("Valida classe, habilidade de classe e círculo de magia", () => {
      expect(
        evaluateRequirements(
          {
            all: [
              { classId: "arcanist" },
              { classFeature: "spellcasting" },
              { spellCircle: 2 },
            ],
          },
          {
            classIds: ["arcanist"],
            classFeatures: ["spellcasting"],
            maximumSpellCircle: 2,
          },
        ).eligible,
      ).toBe(true);
    });

    test("Conta poderes da Tormenta para requisitos encadeados", () => {
      expect(
        evaluateRequirements(
          { minPowers: 2 },
          { powers: ["antenas", "carapaca"] },
        ).eligible,
      ).toBe(true);

      expect(
        evaluateRequirements(
          { minPowers: 3 },
          { powers: ["antenas", "carapaca"] },
        ).eligible,
      ).toBe(false);
    });

    test("Exige a habilidade Magias para Celebrar Ritual", () => {
      const requirements = generalPowers["celebrar-ritual"].requirements;

      expect(
        evaluateRequirements(requirements, {
          level: 8,
          trainedSkills: ["mysticism"],
          classFeatures: [],
        }).eligible,
      ).toBe(false);

      expect(
        evaluateRequirements(requirements, {
          level: 8,
          trainedSkills: ["mysticism"],
          classFeatures: ["spellcasting"],
        }).eligible,
      ).toBe(true);
    });

    test("Permite Foco em Arma quando há proficiência com armas", () => {
      const requirements = generalPowers["foco-em-arma"].requirements;

      expect(
        evaluateRequirements(requirements, {
          proficiencies: ["simple-weapons"],
        }).eligible,
      ).toBe(true);

      expect(
        evaluateRequirements(requirements, {
          proficiencies: [],
        }).eligible,
      ).toBe(false);
    });
  });

  describe(".resolveChoice()", () => {
    test("Impede escolher Dom da Imortalidade e Dom da Ressurreição juntos", () => {
      const options = [
        grantedPowers["dom-da-imortalidade"],
        grantedPowers["dom-da-ressurreicao"],
      ];
      const character = {
        deity: "thyatis",
        classIds: ["paladin", "cleric"],
      };

      const result = resolveChoice({
        options,
        selectedIds: ["dom-da-imortalidade", "dom-da-ressurreicao"],
        character,
        minimum: 2,
        maximum: 2,
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Não é possível escolher poderes mutuamente exclusivos.",
      );

      expect(
        getAvailableOptions(options, {
          ...character,
          grantedPowers: ["dom-da-imortalidade"],
        }).map(({ id }) => id),
      ).toEqual([]);
    });

    test("Valida quantidade e duplicidade das escolhas", () => {
      const options = [{ id: "one" }, { id: "two" }];

      expect(
        resolveChoice({
          options,
          selectedIds: ["one", "two"],
          character: {},
          minimum: 1,
          maximum: 2,
        }).valid,
      ).toBe(true);

      expect(
        resolveChoice({
          options,
          selectedIds: ["one", "one"],
          character: {},
          minimum: 1,
          maximum: 2,
        }).valid,
      ).toBe(false);
    });
  });

  describe(".hasMutuallyExclusiveSelections()", () => {
    test("Identifica exclusividade mútua entre poderes concedidos de classes diferentes", () => {
      const options = [
        grantedPowers["dom-da-imortalidade"],
        grantedPowers["dom-da-ressurreicao"],
        grantedPowers["dom-da-profecia"],
      ];

      expect(
        evaluateRequirements(options[0].requirements, {
          deity: "thyatis",
          classIds: ["paladin", "cleric"],
        }).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements(options[1].requirements, {
          deity: "thyatis",
          classIds: ["paladin", "cleric"],
        }).eligible,
      ).toBe(true);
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

  describe(".getAvailableOptions()", () => {
    test("Filtra escolhas indisponíveis por requisito e escolhas anteriores", () => {
      const options = [
        { id: "encouracado", requirements: { proficiency: "heavy-armor" } },
        { id: "inexpugnavel", requirements: { power: "encouracado" } },
        { id: "free", requirements: {} },
      ];

      expect(
        getAvailableOptions(options, {
          level: 1,
          proficiencies: ["heavy-armor"],
          powers: [],
          selections: ["free"],
        }).map(({ id }) => id),
      ).toEqual(["encouracado"]);
    });
  });

  describe(".resolveHumanVersatility()", () => {
    test("Permite ao humano trocar uma perícia por um poder geral", () => {
      expect(
        resolveHumanVersatility({
          selectedSkills: ["stealth"],
          selectedGeneralPower: "combate-defensivo",
        }).valid,
      ).toBe(true);
    });

    test("Exige duas perícias quando não escolhe poder geral", () => {
      expect(
        resolveHumanVersatility({ selectedSkills: ["stealth"] }).valid,
      ).toBe(false);
    });
  });

  describe(".resolveOriginBenefits()", () => {
    test("Permite escolher dois benefícios da lista da origem", () => {
      expect(
        resolveOriginBenefits({
          originId: "acolyte",
          selectedSkills: ["medicine"],
          selectedPowers: ["vontade-de-ferro"],
        }).valid,
      ).toBe(true);
    });

    test("Impede escolher um benefício que não pertence à origem", () => {
      expect(
        resolveOriginBenefits({
          originId: "acolyte",
          selectedSkills: ["fight"],
          selectedPowers: ["vontade-de-ferro"],
        }).valid,
      ).toBe(false);
    });

    test("Valida os benefícios especiais do amnésico", () => {
      const result = resolveOriginBenefits({
        originId: "amnesiac",
        selectedPowers: ["gradual-memories"],
        specialSelections: {
          gameMasterSkill: "perception",
          gameMasterPower: "sortudo",
        },
      });

      expect(result.valid).toBe(true);
      expect(result.selected.skills).toEqual(["perception"]);
      expect(result.selected.powers).toEqual(["sortudo", "gradual-memories"]);
    });

    test("Permite a escolha de poder de combate quando a origem oferece essa opção", () => {
      expect(
        resolveOriginBenefits({
          originId: "henchman",
          selectedSkills: ["fight"],
          selectedPowers: ["ataque-poderoso"],
          specialSelections: { combatPower: "ataque-poderoso" },
        }).valid,
      ).toBe(true);
    });
  });

  describe(".resolveSpellSelection()", () => {
    test("Aceita magias distintas do tipo e círculo permitidos", () => {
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

    test("Rejeita magia acima do círculo permitido", () => {
      expect(
        resolveSpellSelection({
          selectedSpellIds: ["desejo"],
          type: "arcane",
          maximumCircle: 1,
        }).valid,
      ).toBe(false);
    });

    test("Rejeita magia repetida", () => {
      expect(
        resolveSpellSelection({
          selectedSpellIds: ["luz", "luz"],
          type: "arcane",
          maximumCircle: 1,
        }).valid,
      ).toBe(false);
    });
  });

  describe(".resolveRaceChoices()", () => {
    test("Valida a linhagem escolhida pelo suraggel", () => {
      expect(
        resolveRaceChoices({
          raceId: "suraggel",
          selections: { lineage: "aggelus" },
        }).valid,
      ).toBe(true);
    });

    test("Exige duas magias distintas para a Canção dos Mares", () => {
      expect(
        resolveRaceChoices({
          raceId: "merfolk",
          selections: { songOfTheSeas: ["sono", "enfeiticar"] },
        }).valid,
      ).toBe(true);

      expect(
        resolveRaceChoices({
          raceId: "merfolk",
          selections: { songOfTheSeas: ["sono", "sono"] },
        }).valid,
      ).toBe(false);
    });

    test("Valida a escolha do elemento do golem", () => {
      expect(
        resolveRaceChoices({
          raceId: "golem",
          selections: {
            elementalSource: "fire",
            generalPower: "combate-defensivo",
          },
        }).valid,
      ).toBe(true);
    });

    test("Exige outra raça humanoide que não seja humana", () => {
      for (const raceId of ["human", "golem", "osteon"]) {
        const result = resolveRaceChoices({
          raceId: "osteon",
          selections: {
            posthumousMemory: {
              type: "humanoid-race-feature",
              raceId,
            },
          },
        });

        expect(result.valid).toBe(false);
        expect(result.errors).toContain(
          "Escolha uma raça humanoide válida para Memória Póstuma.",
        );
      }

      const missingFeature = resolveRaceChoices({
        raceId: "osteon",
        selections: {
          posthumousMemory: {
            type: "humanoid-race-feature",
            raceId: "dwarf",
          },
        },
      });
      expect(missingFeature.valid).toBe(false);
      expect(missingFeature.errors).toContain(
        "Escolha uma habilidade racial válida para Memória Póstuma.",
      );

      expect(
        resolveRaceChoices({
          raceId: "osteon",
          selections: {
            posthumousMemory: {
              type: "humanoid-race-feature",
              raceId: "dwarf",
              featureId: "rock-knowledge",
            },
          },
        }).valid,
      ).toBe(true);

      expect(
        resolveRaceChoices({
          raceId: "osteon",
          selections: {
            posthumousMemory: {
              type: "humanoid-race-feature",
              raceId: "dwarf",
              featureId: "invented-feature",
            },
          },
        }).valid,
      ).toBe(false);
    });

    test("Exige magia de 1º círculo para a Tatuagem Mística do qareen", () => {
      expect(
        resolveRaceChoices({
          raceId: "qareen",
          selections: { elementalResistance: "fire", mysticTattoo: "luz" },
        }).valid,
      ).toBe(true);

      expect(
        resolveRaceChoices({
          raceId: "qareen",
          selections: { mysticTattoo: "desejo" },
        }).valid,
      ).toBe(false);
    });
  });

  describe(".resolveLefouDeformity()", () => {
    test("Permite escolher duas perícias", () => {
      expect(
        resolveLefouDeformity({
          selectedSkills: ["stealth", "intimidation"],
        }).valid,
      ).toBe(true);
    });

    test("Permite trocar um bônus de perícia por poder da Tormenta", () => {
      expect(
        resolveLefouDeformity({
          selectedSkills: ["stealth"],
          selectedTormentaPower: "antenas",
        }).valid,
      ).toBe(true);
    });

    test("Rejeita a escolha de uma única perícia sem poder da Tormenta", () => {
      expect(resolveLefouDeformity({ selectedSkills: ["stealth"] }).valid).toBe(
        false,
      );
    });
  });

  describe(".resolveClassSkillSelection()", () => {
    test("Inventor pode treinar um segundo Ofício além do fixo (livro lista Ofício entre as opções)", () => {
      const result = resolveClassSkillSelection({
        classId: "inventor",
        selectedSkills: ["craft", "knowledge", "fight", "perception"],
        intelligenceSkills: ["craft"],
        intelligence: 1,
      });

      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    });

    test("Aplica perícias fixas, escolhas da classe e bônus de Inteligência", () => {
      const result = resolveClassSkillSelection({
        classId: "barbarian",
        selectedSkills: ["animalHandling", "athletics", "ride", "perception"],
        intelligence: 2,
        intelligenceSkills: ["mysticism", "knowledge"],
      });

      expect(result.valid).toBe(true);
      expect(result.selected).toHaveLength(8);
      expect(result.selected).toContain("fortitude");
      expect(result.selected).toContain("fight");
    });

    test("Exige uma perícia de um grupo alternativo", () => {
      const result = resolveClassSkillSelection({
        classId: "buccaneer",
        selectedSkills: [
          "athletics",
          "performance",
          "deception",
          "stealth",
          "perception",
        ],
        intelligence: 0,
        intelligenceSkills: [],
      });

      expect(result.valid).toBe(false);
    });

    test("Permite escolher Luta como perícia obrigatória e Pontaria entre as duas adicionais", () => {
      const result = resolveClassSkillSelection({
        classId: "warrior",
        groupSelections: { 0: "fight" },
        selectedSkills: ["aim", "animalHandling"],
        intelligence: 0,
        intelligenceSkills: [],
      });

      expect(result.valid).toBe(true);
      expect(result.selected).toEqual([
        "fortitude",
        "fight",
        "aim",
        "animalHandling",
      ]);
    });

    test("Permite escolher Pontaria como perícia obrigatória e Luta entre as duas adicionais", () => {
      const result = resolveClassSkillSelection({
        classId: "warrior",
        groupSelections: { 0: "aim" },
        selectedSkills: ["fight", "animalHandling"],
        intelligence: 0,
        intelligenceSkills: [],
      });

      expect(result.valid).toBe(true);
      expect(result.selected).toContain("fight");
      expect(result.selected).toContain("aim");
    });
  });

  describe(".canChooseDeity()", () => {
    test("Paladino humano pode seguir Khalmyr", () => {
      const result = canChooseDeity({
        deityId: "khalmyr",
        raceId: "human",
        classIds: ["paladin"],
      });

      expect(result.eligible).toBe(true);
    });

    test("Paladino humano não pode seguir Megalokk", () => {
      const result = canChooseDeity({
        deityId: "megalokk",
        raceId: "human",
        classIds: ["paladin"],
      });

      expect(result.eligible).toBe(false);
      expect(typeof result.reason).toBe("string");
    });

    test("Druida humano pode seguir Megalokk, mas não Khalmyr", () => {
      const druidCan = (deityId) =>
        canChooseDeity({ deityId, raceId: "human", classIds: ["druid"] })
          .eligible;

      expect(druidCan("megalokk")).toBe(true);
      expect(druidCan("khalmyr")).toBe(false);
    });

    test("Divindade inexistente nunca é elegível", () => {
      expect(
        canChooseDeity({ deityId: "nao-existe", raceId: "human" }),
      ).toEqual({ eligible: false, reason: "Divindade não encontrada." });
    });

    test("Permite que humanos escolham qualquer divindade", () => {
      expect(
        canChooseDeity({ deityId: "wynna", raceId: "human" }).eligible,
      ).toBe(true);
    });

    test("Permite que clérigos escolham qualquer divindade", () => {
      expect(
        canChooseDeity({
          deityId: "wynna",
          raceId: "goblin",
          classIds: ["cleric"],
        }).eligible,
      ).toBe(true);
    });

    test("Respeita a lista de devotos da divindade", () => {
      expect(
        canChooseDeity({ deityId: "arsenal", raceId: "dwarf" }).eligible,
      ).toBe(true);
      expect(
        canChooseDeity({ deityId: "arsenal", raceId: "aggelus" }).eligible,
      ).toBe(false);
    });

    test("Valida a linhagem exigida de cada suraggel devoto", () => {
      const allowedLineages = {
        azgher: "aggelus",
        kallyadranoch: "sulfure",
      };

      for (const [deityId, lineage] of Object.entries(allowedLineages)) {
        expect(
          canChooseDeity({ deityId, raceId: "suraggel", lineage }).eligible,
        ).toBe(true);
        expect(
          canChooseDeity({
            deityId,
            raceId: "suraggel",
            lineage: lineage === "aggelus" ? "sulfure" : "aggelus",
          }).eligible,
        ).toBe(false);
        expect(canChooseDeity({ deityId, raceId: "suraggel" }).eligible).toBe(
          false,
        );
      }
    });

    test("Usa a classe com menos opções de devoção em personagens multiclasse", () => {
      expect(
        canChooseDeity({
          deityId: "arsenal",
          raceId: "goblin",
          classIds: ["barbarian", "rogue"],
        }).eligible,
      ).toBe(false);

      expect(
        canChooseDeity({
          deityId: "arsenal",
          raceId: "goblin",
          classIds: ["barbarian", "rogue"],
        }).reason,
      ).toBe(
        "A devoção não é permitida pela classe com a lista mais restrita de divindades.",
      );

      expect(
        canChooseDeity({
          deityId: "nimb",
          raceId: "goblin",
          classIds: ["barbarian", "rogue"],
        }).eligible,
      ).toBe(true);
    });

    test("Exige vínculo Duyshidakk para a devoção a Thwor", () => {
      expect(
        canChooseDeity({
          deityId: "thwor",
          raceId: "human",
          classIds: ["cleric"],
        }).eligible,
      ).toBe(false);
      expect(
        canChooseDeity({
          deityId: "thwor",
          raceId: "goblin",
          classIds: ["barbarian"],
          specialDevoteeGroup: "duyshidakk",
        }).eligible,
      ).toBe(true);
    });

    test("Impede devoção incompatível com raça e classe", () => {
      expect(
        canChooseDeity({
          deityId: "allihanna",
          raceId: "goblin",
          classIds: ["rogue"],
        }).eligible,
      ).toBe(false);
    });

    test("Exige que uma clériga de Lena já tenha dado à luz", () => {
      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "human",
          classIds: ["cleric"],
          gender: "female",
        }).eligible,
      ).toBe(false);

      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "human",
          classIds: ["cleric"],
          gender: "female",
          lenaClericHasGivenBirth: true,
        }).eligible,
      ).toBe(true);

      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "human",
          classIds: ["cleric"],
          gender: "other",
          lenaClericHasGivenBirth: true,
        }).eligible,
      ).toBe(false);
    });

    test("Respeita a restrição de gênero de Lena e a exceção para paladinos", () => {
      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "human",
          gender: "male",
          classIds: ["warrior"],
        }).eligible,
      ).toBe(false);

      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "human",
          gender: "male",
          classIds: ["paladin"],
        }).eligible,
      ).toBe(true);
    });
  });
});
