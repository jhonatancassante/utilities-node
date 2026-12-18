import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

describe("features/character-sheet/lib/rules/progression-validation.js", () => {
  describe(".validateCharacterProgression()", () => {
    describe("Poderes recebidos na criação", () => {
      const base = {
        attributes: { strength: 3, constitution: 1, dexterity: 1 },
        raceId: "human",
        trainedSkills: ["fight"],
        originId: "soldier",
        originSelections: { combatPower: "estilo-de-uma-arma" },
      };

      test("Poder de combate da origem não pode ser escolhido de novo", () => {
        const result = validateCharacterProgression({
          ...base,
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: { type: "general", id: "estilo-de-uma-arma" },
            },
          ],
        });

        expect(result.errors).toContain(
          "Nível 2: Estilo de Uma Arma não pode ser escolhido mais de uma vez.",
        );
      });

      test("Poder de combate da origem vale como pré-requisito", () => {
        const result = validateCharacterProgression({
          ...base,
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: { type: "general", id: "ataque-preciso" },
            },
          ],
        });

        expect(result.errors.join(" ")).not.toContain("Ataque Preciso");
        expect(result.selectedPowers.general).toEqual([
          "estilo-de-uma-arma",
          "ataque-preciso",
        ]);
      });

      test("Poder escolhido no Versátil também conta como já escolhido", () => {
        const result = validateCharacterProgression({
          ...base,
          originSelections: {},
          startingPowerIds: ["estilo-de-uma-arma"],
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: { type: "general", id: "estilo-de-uma-arma" },
            },
          ],
        });

        expect(result.errors).toContain(
          "Nível 2: Estilo de Uma Arma não pode ser escolhido mais de uma vez.",
        );
      });
    });

    test("Aceita personagem de 1º nível na classe inicial", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }],
        attributes: { constitution: 1, dexterity: 2 },
        raceId: "human",
      });

      expect(result.valid).toBe(true);
      expect(result.characterLevel).toBe(1);
      expect(result.primaryClassId).toBe("warrior");
      expect(result.classLevels).toEqual({ warrior: 1 });
      expect(result.stats.maximumHitPoints).toBe(21);
    });

    test("Exige uma escolha de poder a partir do 2º nível da mesma classe", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }, { classId: "warrior" }],
        attributes: { constitution: 0, dexterity: 1 },
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Escolha um poder para o 2º nível.");
    });

    test("Não exige poder nem concede perícias e proficiências iniciais ao ingressar em outra classe", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["fight"] },
          },
        ],
        attributes: { constitution: 1, dexterity: 1 },
        trainedSkills: ["fight"],
        proficiencies: ["martial-weapons", "heavy-armor", "shields"],
      });

      expect(result.valid).toBe(true);
      expect(result.classLevels).toEqual({ warrior: 1, rogue: 1 });
      expect(result.stats.maximumHitPoints).toBe(25);
      expect(result.proficiencies).toEqual([
        "martial-weapons",
        "heavy-armor",
        "shields",
      ]);
    });

    test("Exige dois poderes concedidos quando a progressão inclui Abençoado do Paladino", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }, { classId: "paladin" }],
        attributes: { constitution: 1, dexterity: 1 },
        deity: "valkaria",
        deityPowers: ["almejar-o-impossivel"],
      });

      expect(result.errors).toContain(
        "Escolha exatamente 2 poder(es) concedido(s) pela divindade.",
      );
    });

    test("Valida pré-requisitos de poderes gerais na progressão", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          { classId: "warrior", power: { type: "general", id: "esquiva" } },
        ],
        attributes: { constitution: 0, dexterity: 0 },
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain(
        "Pré-requisitos não atendidos para Esquiva",
      );
    });

    test("Aceita progressão multiclasse e calcula níveis e atributos", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: {
              type: "class",
              id: "attribute-increase",
              options: { attributeId: "strength" },
            },
          },
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["fight"] },
          },
          {
            classId: "rogue",
            power: { type: "general", id: "esquiva" },
          },
        ],
        attributes: { constitution: 1, dexterity: 1, strength: 0 },
        trainedSkills: ["fight"],
      });

      expect(result.valid).toBe(true);
      expect(result.characterLevel).toBe(4);
      expect(result.primaryClassId).toBe("warrior");
      expect(result.classLevels).toEqual({ warrior: 2, rogue: 2 });
      expect(result.stats.maximumHitPoints).toBe(35);
      expect(result.stats.maximumMana).toBe(14);
      expect(result.effectiveAttributes.strength).toBe(1);
      expect(result.selectedPowers.class).toEqual(["attribute-increase"]);
      expect(result.selectedPowers.general).toEqual(["esquiva"]);
    });

    test("Permite aumentar o mesmo atributo uma vez por patamar", () => {
      const levels = [
        { classId: "warrior" },
        {
          classId: "warrior",
          power: {
            type: "class",
            id: "attribute-increase",
            options: { attributeId: "strength" },
          },
        },
        {
          classId: "warrior",
          power: {
            type: "class",
            id: "attribute-increase",
            options: { attributeId: "charisma" },
          },
        },
        {
          classId: "warrior",
          power: {
            type: "class",
            id: "attribute-increase",
            options: { attributeId: "charisma" },
          },
        },
        {
          classId: "warrior",
          power: {
            type: "class",
            id: "attribute-increase",
            options: { attributeId: "charisma" },
          },
        },
        {
          classId: "warrior",
          power: {
            type: "class",
            id: "attribute-increase",
            options: { attributeId: "charisma" },
          },
        },
      ];
      const result = validateCharacterProgression({
        levels,
        attributes: { strength: 0, charisma: 0 },
      });

      expect(result.valid).toBe(false);
      expect(result.effectiveAttributes.strength).toBe(1);
      expect(result.effectiveAttributes.charisma).toBe(2);
      expect(result.attributeIncreaseSelections).toEqual({
        beginner: { strength: true, charisma: true },
        veteran: { charisma: true },
      });
      expect(result.errors).toContain(
        "Nível 4: Aumento de Atributo só pode aumentar o mesmo atributo uma vez por patamar (Iniciante).",
      );
      expect(result.errors).toContain(
        "Nível 6: Aumento de Atributo só pode aumentar o mesmo atributo uma vez por patamar (Veterano).",
      );
    });

    test("Permite treinar perícia por meio de poder geral e recalcula o bônus", () => {
      const result = validateCharacterProgression({
        levels: [
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["acrobatics"] },
          },
          {
            classId: "rogue",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId: "stealth" },
            },
          },
        ],
        attributes: { dexterity: 1 },
        trainedSkills: ["acrobatics"],
      });

      expect(result.valid).toBe(true);
      expect(result.trainedSkills).toContain("stealth");
      expect(result.skillScores.stealth).toBe(4);
    });

    test("Foco em Perícia oferece rolagem com dois dados, sem bônus fixo", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: {
              type: "general",
              id: "foco-em-pericia",
              options: { skillId: "acrobatics" },
            },
          },
        ],
        attributes: { dexterity: 0 },
        trainedSkills: ["acrobatics"],
      });

      expect(result.valid).toBe(true);
      expect(result.skillScores.acrobatics).toBe(3);
      expect(result.skillTestOptions.rerollWithAdvantage).toEqual([
        {
          skillId: "acrobatics",
          manaCost: 1,
          roll: "two-dice-keep-highest",
        },
      ]);
    });

    test("Foco em Perícia não pode ser aplicado a Luta ou Pontaria", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: {
              type: "general",
              id: "foco-em-pericia",
              options: { skillId: "fight" },
            },
          },
        ],
        trainedSkills: ["fight"],
      });

      expect(result.valid).toBe(false);
    });

    test("Aplica Vitalidade, Vontade de Ferro, Esquiva e Sentidos Aguçados", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          { classId: "warrior", power: { type: "general", id: "vitalidade" } },
          {
            classId: "warrior",
            power: { type: "general", id: "vontade-de-ferro" },
          },
          { classId: "warrior", power: { type: "general", id: "esquiva" } },
          {
            classId: "warrior",
            power: { type: "general", id: "sentidos-agucados" },
          },
        ],
        attributes: {
          constitution: 1,
          wisdom: 1,
          dexterity: 1,
        },
        trainedSkills: ["perception", "fortitude"],
      });

      expect(result.valid).toBe(true);
      expect(result.stats.maximumHitPoints).toBe(50);
      expect(result.stats.maximumMana).toBe(17);
      expect(result.stats.defense).toBe(13);
      expect(result.stats.savingThrowBonuses).toEqual({
        fortitude: 2,
        reflexes: 2,
        will: 2,
      });
      expect(result.skillScores.perception).toBe(7);
      expect(result.skillScores.fortitude).toBe(7);
      expect(result.skillScores.reflexes).toBe(5);
      expect(result.skillScores.will).toBe(5);
      expect(result.stats.situationalAbilities).toEqual({
        avoidsBeingUnawareOfUnperceivedEnemies: true,
        rerollsConcealmentFailure: true,
      });
    });

    test("Maestria em Perícia permite escolher 10 em perícias treinadas selecionadas", () => {
      const result = validateCharacterProgression({
        levels: [
          {
            classId: "inventor",
            featureChoices: {
              prototype: {
                type: "superior-item",
                description: "Ferramenta de precisão",
              },
            },
          },
          {
            classId: "inventor",
            power: {
              type: "class",
              id: "skill-mastery",
              options: { skillIds: ["perception", "acrobatics"] },
            },
          },
        ],
        attributes: { intelligence: 2 },
        trainedSkills: ["perception", "acrobatics"],
      });

      expect(result.valid).toBe(true);
      expect(result.skillScores.perception).toBe(3);
      expect(result.skillScores.acrobatics).toBe(3);
      expect(result.skillTestOptions.chooseTen).toEqual([
        { skillId: "perception", manaCost: 1, excludesAttackTests: true },
        { skillId: "acrobatics", manaCost: 1, excludesAttackTests: true },
      ]);
    });

    test("Maestria em Perícia exige exatamente a quantidade de perícias treinadas definida pela Inteligência", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "inventor" },
          {
            classId: "inventor",
            power: {
              type: "class",
              id: "skill-mastery",
              options: { skillIds: ["perception"] },
            },
          },
        ],
        attributes: { intelligence: 2 },
        trainedSkills: ["perception"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Nível 2: Maestria em Perícia exige escolher exatamente 2 perícia(s) treinada(s), diferentes entre si.",
      );
    });

    test("Contabiliza a magia adicional da linhagem Feérica na progressão", () => {
      const knownSpells = spells
        .filter((spell) => spell.type === "arcane" && spell.circle === 1)
        .slice(0, 3)
        .map((spell) => spell.id);

      const result = validateCharacterProgression({
        levels: [{ classId: "arcanist" }],
        attributes: { charisma: 2 },
        classChoices: {
          arcanist: {
            magicPath: "sorcerer",
            bloodlineId: "fey",
            bloodlineChoices: { spellId: "acalmar-animal" },
          },
        },
        knownSpellsByClass: { arcanist: knownSpells },
        preparedSpellsByClass: { arcanist: [] },
      });

      expect(result.valid).toBe(true);
      expect(result.knownSpellIds).toContain("acalmar-animal");
    });

    test("Valida Foco em Magia e sua escola escolhida", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "arcanist" },
          {
            classId: "arcanist",
            power: {
              type: "general",
              id: "foco-em-magia",
              options: { schoolId: "evocation" },
            },
          },
        ],
        attributes: { intelligence: 2 },
        classChoices: { arcanist: { magicPath: "wizard" } },
        knownSpellsByClass: {
          arcanist: spells
            .filter((spell) => spell.type === "arcane" && spell.circle === 1)
            .slice(0, 5)
            .map(({ id }) => id),
        },
      });

      expect(result.valid).toBe(true);
    });

    test("Permite treinar Ofício de novo com outra especialização e rejeita repetida", () => {
      const craftLevel = (craftSpecialization) => ({
        classId: "rogue",
        power: {
          type: "general",
          id: "treinamento-em-pericia",
          options: { skillId: "craft", craftSpecialization },
        },
      });
      const base = {
        attributes: { dexterity: 1 },
        trainedSkills: ["acrobatics", "craft"],
      };
      const first = {
        classId: "rogue",
        featureChoices: { specialistSkillIds: ["acrobatics"] },
      };
      const valid = validateCharacterProgression({
        ...base,
        levels: [first, craftLevel("armorer")],
      });
      const missing = validateCharacterProgression({
        ...base,
        levels: [first, craftLevel("")],
      });
      const repeated = validateCharacterProgression({
        ...base,
        levels: [first, craftLevel("armorer"), craftLevel("Armeiro")],
      });

      expect(valid.valid).toBe(true);
      expect(missing.valid).toBe(false);
      expect(repeated.valid).toBe(false);
    });

    test("Ofício treinado na subida de nível vira pré-requisito de poderes", () => {
      const result = validateCharacterProgression({
        attributes: { dexterity: 1 },
        trainedSkills: ["acrobatics"],
        craftSkillIds: ["craft-cook"],
        levels: [
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["acrobatics"] },
          },
          {
            classId: "rogue",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId: "craft", craftSpecialization: "Escriba" },
            },
          },
        ],
      });

      expect(result.valid).toBe(true);
      expect(result.craftSkillIds.sort()).toEqual([
        "craft-cook",
        "craft-scribe",
      ]);
    });

    test("Registra a magia concedida pelo Totem Espiritual", () => {
      const levels = [
        { classId: "barbarian" },
        {
          classId: "barbarian",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId: "stealth" },
          },
        },
        {
          classId: "barbarian",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId: "perception" },
          },
        },
        {
          classId: "barbarian",
          power: {
            type: "class",
            id: "spirit-totem",
            options: { totemId: "owl" },
          },
        },
      ];
      const result = validateCharacterProgression({
        levels,
        attributes: { wisdom: 1 },
        trainedSkills: ["fight"],
      });
      const baseline = validateCharacterProgression({
        levels: [
          ...levels.slice(0, 3),
          {
            classId: "barbarian",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId: "survival" },
            },
          },
        ],
        attributes: { wisdom: 1 },
        trainedSkills: ["fight"],
      });

      expect(result.valid).toBe(true);
      expect(result.knownSpellIds).toContain("orientacao");
      expect(result.stats.maximumMana).toBe(baseline.stats.maximumMana + 1);
    });

    test("Valida a escolha de proficiência concedida por poder", () => {
      const result = validateCharacterProgression({
        levels: [
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["stealth"] },
          },
          {
            classId: "rogue",
            power: {
              type: "general",
              id: "proficiencia",
              options: { proficiencyId: "shields" },
            },
          },
        ],
        trainedSkills: ["stealth"],
      });

      expect(result.valid).toBe(true);
      expect(result.proficiencies).toContain("shields");
    });

    test("Valida magias conhecidas e preparadas conforme a progressão de Arcanista", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "arcanist" }],
        attributes: { intelligence: 2 },
        classChoices: { arcanist: { magicPath: "wizard" } },
        knownSpellsByClass: {
          arcanist: ["alarme", "armadura-arcana", "aviso", "compreensao"],
        },
        preparedSpellsByClass: {
          arcanist: ["alarme", "armadura-arcana"],
        },
      });

      expect(result.valid).toBe(true);
      expect(result.spellcastingResults.arcanist.progress.knownSpells).toBe(4);
      expect(result.spellcastingResults.arcanist.progress.preparedSpells).toBe(
        2,
      );
    });

    test("Exige devoção ou culto ao bem ao ingressar como Paladino", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }, { classId: "paladin" }],
        attributes: { constitution: 1, charisma: 1 },
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "O primeiro nível de paladino exige uma divindade ou o culto ao bem.",
      );
    });

    test("Aceita ingresso como Paladino quando o personagem cultua o bem", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }, { classId: "paladin" }],
        attributes: { constitution: 1, charisma: 1 },
        worshipGood: true,
      });

      expect(result.valid).toBe(true);
    });

    test("Exige linhagem sobrenatural para o caminho Feiticeiro", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "arcanist" }],
        attributes: { intelligence: 1, charisma: 2 },
        classChoices: { arcanist: { magicPath: "sorcerer" } },
        knownSpellsByClass: {
          arcanist: ["alarme", "armadura-arcana", "aviso"],
        },
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Linhagem sobrenatural: Escolha uma linhagem sobrenatural válida.",
      );
    });

    test("Usa o nível individual da classe para requisitos de poderes de classe", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["stealth"] },
          },
          {
            classId: "rogue",
            power: { type: "class", id: "assassinate" },
          },
        ],
        attributes: { dexterity: 2 },
        trainedSkills: ["stealth"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((error) => error.includes("assassinate"))).toBe(
        true,
      );
    });

    test("Exige as opções específicas de um poder de classe", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: { type: "class", id: "weapon-specialization" },
          },
        ],
        attributes: {},
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Nível 2: Complete as opções adicionais exigidas pelo poder escolhido.",
      );
    });

    test("Valida a magia escolhida pelo poder Truque Mágico", () => {
      const result = validateCharacterProgression({
        levels: [
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["stealth"] },
          },
          {
            classId: "rogue",
            power: {
              type: "class",
              id: "magic-trick",
              options: { spellId: "alarme" },
            },
          },
        ],
        attributes: { intelligence: 1 },
        trainedSkills: ["stealth"],
      });

      expect(result.valid).toBe(true);
      expect(result.knownSpellIds).toContain("alarme");
    });

    test("Truque Mágico só aceita magia arcana de 1º círculo", () => {
      const build = (spellId) =>
        validateCharacterProgression({
          levels: [
            {
              classId: "rogue",
              featureChoices: { specialistSkillIds: ["stealth"] },
            },
            {
              classId: "rogue",
              power: { type: "class", id: "magic-trick", options: { spellId } },
            },
          ],
          attributes: { intelligence: 1 },
          trainedSkills: ["stealth"],
        });
      const secondCircleArcane = spells.find(
        ({ type, circle }) => type === "arcane" && circle === 2,
      );
      const firstCircleDivine = spells.find(
        ({ type, circle }) => type === "divine" && circle === 1,
      );

      expect(build(secondCircleArcane.id).valid).toBe(false);
      expect(build(firstCircleDivine.id).valid).toBe(false);
    });

    test("Exige divindade ao ingressar como Druida", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "druid" }],
        attributes: { wisdom: 1 },
      });

      expect(result.errors).toContain(
        "O primeiro nível de druida exige devoção a uma divindade ou a Arton.",
      );
    });

    test("Exige energia positiva ou negativa para o Clérigo do Panteão", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "cleric" }],
        attributes: { wisdom: 1 },
        worshipPantheon: true,
      });

      expect(result.errors).toContain(
        "Escolha a energia que o Clérigo do Panteão irá canalizar.",
      );
    });

    test("Valida os dez itens alquímicos do Protótipo pelo custo total", () => {
      const items = Array.from({ length: 10 }, (_, index) => ({
        name: `Item ${index + 1}`,
        price: 50,
      }));
      const validResult = validateCharacterProgression({
        levels: [
          {
            classId: "inventor",
            featureChoices: {
              prototype: { type: "alchemical-items", items },
            },
          },
        ],
        attributes: { intelligence: 1 },
      });

      expect(validResult.valid).toBe(true);

      items[0].price = 51;
      const invalidResult = validateCharacterProgression({
        levels: [
          {
            classId: "inventor",
            featureChoices: {
              prototype: { type: "alchemical-items", items },
            },
          },
        ],
        attributes: { intelligence: 1 },
      });

      expect(invalidResult.errors).toContain(
        "Os 10 itens alquímicos do Protótipo não podem ultrapassar T$ 500.",
      );
    });

    test("Valida perícias escolhidas para Especialista do Ladino", () => {
      const result = validateCharacterProgression({
        levels: [
          {
            classId: "rogue",
            featureChoices: { specialistSkillIds: ["stealth"] },
          },
        ],
        attributes: { intelligence: 1 },
        trainedSkills: ["stealth", "fight"],
      });

      expect(result.valid).toBe(true);
      expect(result.classFeatureChoicesByLevel[0].specialistSkillIds).toEqual([
        "stealth",
      ]);
    });

    test("Valida Explorador e melhorias de terreno do Caçador", () => {
      const skillChoices = [
        "stealth",
        "perception",
        "athletics",
        "survival",
        "acrobatics",
        "intimidation",
      ];
      const levels = [
        { classId: "warrior" },
        { classId: "hunter" },
        ...skillChoices.map((skillId, index) => ({
          classId: "hunter",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId },
          },
          ...(index === 1
            ? {
                featureChoices: {
                  explorer: { mode: "new", terrainId: "forest" },
                },
              }
            : {}),
          ...(index === 5
            ? {
                featureChoices: {
                  explorer: { mode: "improve", terrainId: "forest" },
                },
              }
            : {}),
        })),
      ];

      const result = validateCharacterProgression({
        levels,
        attributes: { wisdom: 1 },
        trainedSkills: ["fight"],
      });

      expect(result.valid).toBe(true);
      expect(result.explorerTerrainBonuses.forest).toBe(3);
    });

    test("Exige escolha do Caminho do Cavaleiro no 5º nível de classe", () => {
      const levels = [
        { classId: "knight" },
        ...["stealth", "perception", "athletics"].map((skillId) => ({
          classId: "knight",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId },
          },
        })),
        {
          classId: "knight",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId: "survival" },
          },
          featureChoices: { knightPath: "bastion" },
        },
      ];

      const result = validateCharacterProgression({ levels });

      expect(result.valid).toBe(true);
      expect(result.classFeatureChoicesByLevel[0].knightPath).toBe("bastion");
    });

    test("Exige o Caminho Montaria para escolher Montaria Corajosa", () => {
      const levels = [
        { classId: "knight" },
        ...["stealth", "perception", "athletics"].map((skillId) => ({
          classId: "knight",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId },
          },
        })),
        {
          classId: "knight",
          power: { type: "class", id: "brave-mount" },
          featureChoices: { knightPath: "mount" },
        },
      ];

      const validResult = validateCharacterProgression({ levels });
      const invalidResult = validateCharacterProgression({
        levels: levels.map((entry) =>
          entry.featureChoices
            ? { ...entry, featureChoices: { knightPath: "bastion" } }
            : entry,
        ),
      });

      expect(validResult.valid).toBe(true);
      expect(invalidResult.valid).toBe(false);
      expect(
        invalidResult.errors.some((error) => error.includes("brave-mount")),
      ).toBe(true);
    });

    test("Valida a Bênção da Justiça do Paladino no 5º nível de classe", () => {
      const levels = [
        { classId: "paladin" },
        ...["stealth", "perception", "athletics"].map((skillId) => ({
          classId: "paladin",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId },
          },
        })),
        {
          classId: "paladin",
          power: {
            type: "general",
            id: "treinamento-em-pericia",
            options: { skillId: "survival" },
          },
          featureChoices: { paladinBlessing: "sacred-aegis" },
        },
      ];

      const result = validateCharacterProgression({
        levels,
        worshipGood: true,
      });

      expect(result.valid).toBe(true);
      expect(result.classFeatureChoicesByLevel[0].paladinBlessing).toBe(
        "sacred-aegis",
      );
    });

    test("Rejeita personagem acima do 20º nível", () => {
      const levels = Array.from({ length: 21 }, () => ({
        classId: "warrior",
        power: { type: "general", id: "esquiva" },
      }));
      levels[0] = { classId: "warrior" };

      const result = validateCharacterProgression({ levels });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "O personagem não pode ultrapassar o 20º nível.",
      );
    });

    test("Aplica armadura pesada, escudo, carga e penalidade às perícias", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }],
        attributes: { strength: 2, dexterity: 2, constitution: 1 },
        raceId: "human",
        trainedSkills: ["acrobatics"],
        equipment: {
          armorId: "chainmail",
          shieldId: "heavy-shield",
          items: [],
        },
      });

      expect(result.valid).toBe(true);
      expect(result.stats.defense).toBe(18);
      expect(result.stats.movement.land).toBe(6);
      expect(result.skillScores.acrobatics).toBe(0);
      expect(result.equipmentLoad.armorPenalty).toBe(-4);
    });

    test("Aplica sobrecarga ao deslocamento e às perícias afetadas", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }],
        attributes: { strength: 0, dexterity: 2, constitution: 1 },
        raceId: "human",
        trainedSkills: ["acrobatics"],
        equipment: {
          items: Array.from({ length: 8 }, () => ({
            type: "weapon",
            id: "greatsword",
            quantity: 1,
          })),
        },
      });

      expect(result.valid).toBe(true);
      expect(result.equipmentLoad.overloaded).toBe(true);
      expect(result.equipmentLoad.armorPenalty).toBe(-5);
      expect(result.stats.movement.land).toBe(6);
      expect(result.skillScores.acrobatics).toBe(-1);
    });
  });
});
