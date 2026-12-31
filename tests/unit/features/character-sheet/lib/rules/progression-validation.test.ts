import type {
  FeatureChoices,
  PartnerSelection,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type {
  PowerChoice,
  ProgressionLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import {
  spells,
  type SpellType,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { ALIKUNHA_ERROR } from "@/features/character-sheet/lib/rules/partners.ts";
import {
  validateCharacterProgression,
  getCharacterTier,
} from "@/features/character-sheet/lib/rules/progression-validation.ts";

type ProgressionInput = NonNullable<
  Parameters<typeof validateCharacterProgression>[0]
>;
// Campos a acrescentar ou trocar em cada nível.
type LevelExtras = Record<number, Partial<ProgressionLevel>>;

const generalFillers: Record<number, PowerChoice> = {
  2: { type: "general", id: "sortudo" },
  3: { type: "general", id: "comandar" },
  4: { type: "general", id: "esquiva" },
};

// Guerreiro com poderes gerais sem pré-requisito nos níveis 2 a 4; `extra`
// acrescenta ou troca os campos de um nível.
const warriorLevels = (count: number, extra: LevelExtras = {}) =>
  Array.from({ length: count }, (_, index) => {
    const power = generalFillers[index + 1];

    return {
      classId: "warrior",
      ...(power ? { power } : {}),
      ...extra[index + 1],
    };
  });

const progressWarrior = (
  count: number,
  extra?: LevelExtras,
  overrides?: ProgressionInput,
) =>
  validateCharacterProgression({
    levels: warriorLevels(count, extra),
    attributes: { strength: 3, constitution: 2, dexterity: 2, charisma: 3 },
    ...overrides,
  });

const distinctionPower = (id: string): PowerChoice => ({
  type: "distinction",
  id,
});

const progress = ({
  classId = "warrior",
  count = 1,
  levels,
  ...extra
}: ProgressionInput & { classId?: string; count?: number } = {}) =>
  validateCharacterProgression({
    levels: levels || Array.from({ length: count }, () => ({ classId })),
    attributes: {
      strength: 3,
      dexterity: 2,
      constitution: 2,
      intelligence: 1,
      wisdom: 1,
      charisma: 3,
    },
    raceId: "human",
    trainedSkills: [],
    ...extra,
  });

const spellIdsOf = (type: SpellType) =>
  spells
    .filter((spell) => spell.type === type && spell.circle === 1)
    .map(({ id }) => id);
const arcaneSpells = spellIdsOf("arcane").slice(0, 3);
const [divineSpell] = spellIdsOf("divine");
const [blessedPower] = deities.khalmyr!.grantedPowers;
// Feiticeiro da linhagem abençoada.
const runBlessed = (levels: ProgressionLevel[]) =>
  validateCharacterProgression({
    levels,
    attributes: { charisma: 2, wisdom: 1 },
    classChoices: {
      arcanist: {
        magicPath: "sorcerer",
        bloodlineId: "blessed",
        bloodlineChoices: {
          deityId: "khalmyr",
          spellId: divineSpell,
          powerId: blessedPower,
        },
      },
    },
    knownSpellsByClass: { arcanist: arcaneSpells },
    // @ts-expect-error: campo antigo, que a validação não lê.
    preparedSpellsByClass: { arcanist: [] },
  });

describe("features/character-sheet/lib/rules/progression-validation.ts", () => {
  describe(".getCharacterTier()", () => {
    test("Nos limites de cada patamar", () => {
      expect(
        [1, 4, 5, 10, 11, 16, 17, 20].map(
          (level) => getCharacterTier(level).id,
        ),
      ).toEqual([
        "beginner",
        "beginner",
        "veteran",
        "veteran",
        "champion",
        "champion",
        "legend",
        "legend",
      ]);
    });
  });

  describe(".validateCharacterProgression()", () => {
    test("Com pendência que tem campo na criação", () => {
      const arcanist = {
        levels: [{ classId: "arcanist" }],
        classChoices: { arcanist: { magicPath: "sorcerer" } },
      };
      const bloodline =
        "Linhagem sobrenatural: Escolha uma linhagem sobrenatural válida.";
      const alikunha = progress({ originId: "andarilho-ubaneri" });

      expect(alikunha.issues).toEqual([
        { field: "partners", message: ALIKUNHA_ERROR },
      ]);
      expect(alikunha.errors).toContain(ALIKUNHA_ERROR);
      expect(
        progress({ ...arcanist, primaryClassId: "arcanist" }).issues,
      ).toEqual([{ field: "bloodline", message: bloodline }]);
      // Arcanista só na multiclasse: a criação não tem o campo da linhagem.
      expect(
        progress({ ...arcanist, primaryClassId: "warrior" }).issues,
      ).toEqual([{ field: null, message: bloodline }]);
    });

    const soldier = {
      attributes: { strength: 3, constitution: 1, dexterity: 1 },
      raceId: "human",
      trainedSkills: ["fight"],
      originId: "soldier",
      originSelections: { combatPower: "estilo-de-uma-arma" },
    };
    const runWithNet = (levels: ProgressionLevel[]) =>
      validateCharacterProgression({
        levels,
        attributes: { constitution: 1, dexterity: 1, strength: 1 },
        equipment: {
          armorId: "",
          shieldId: "",
          items: [{ type: "weapon", id: "net", quantity: 1 }],
        },
        proficiencies: ["martial-weapons", "heavy-armor", "shields"],
      });

    test("Poder de combate da origem não pode ser escolhido de novo", () => {
      const result = validateCharacterProgression({
        ...soldier,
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
        ...soldier,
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
        ...soldier,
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
      expect(result.stats!.maximumHitPoints).toBe(21);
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
      expect(result.stats!.maximumHitPoints).toBe(25);
      expect(result.proficiencies).toEqual([
        "martial-weapons",
        "heavy-armor",
        "shields",
      ]);
    });

    test("Vassalo só recebe armaduras pesadas no 3º nível", () => {
      const proficienciesAt = (level: number) =>
        validateCharacterProgression({
          levels: Array.from({ length: level }, () => ({ classId: "vassal" })),
          proficiencies: ["martial-weapons", "shields"],
        }).proficiencies;

      expect(proficienciesAt(2)).not.toContain("heavy-armor");
      expect(proficienciesAt(3)).toContain("heavy-armor");
    });

    test("Machado de Pedra aprende uma arma no 9º nível", () => {
      const validate = (featureChoices: FeatureChoices) =>
        validateCharacterProgression({
          levels: Array.from({ length: 9 }, (_, index) => ({
            classId: "stone-axe",
            ...(index === 8 ? { featureChoices } : {}),
          })),
          proficiencies: ["shields", "stone-axe-weapons"],
        });
      const missing = "Nível 9: escolha Arma aprendida (Machado de Pedra).";

      expect(validate({}).errors).toContain(missing);

      const learned = validate({ learnedWeaponId: "longsword" });

      expect(learned.errors).not.toContain(missing);
      expect(learned.proficiencies).toContain("longsword");
    });

    test("Machado de Pedra soma a Constituição na Defesa só sem armadura", () => {
      const defenseWith = (armorId: string) =>
        validateCharacterProgression({
          levels: Array.from({ length: 3 }, () => ({ classId: "stone-axe" })),
          attributes: { constitution: 3, dexterity: 1 },
          proficiencies: ["shields", "stone-axe-weapons"],
          equipment: { armorId, shieldId: "", items: [] },
        }).stats!.defense;

      expect(defenseWith("")).toBe(15);
      expect(defenseWith("leather-armor")).toBe(13);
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
      expect(result.stats!.maximumHitPoints).toBe(35);
      expect(result.stats!.maximumMana).toBe(14);
      expect(result.effectiveAttributes.strength).toBe(1);
      expect(result.selectedPowers.class).toEqual(["attribute-increase"]);
      expect(result.selectedPowers.general).toEqual(["esquiva"]);
    });

    test("Permite aumentar o mesmo atributo uma vez por patamar", () => {
      const levels: ProgressionLevel[] = [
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
      expect(result.skillScores!.stealth).toBe(4);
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
      expect(result.skillScores!.acrobatics).toBe(3);
      expect(result.skillTestOptions!.rerollWithAdvantage).toEqual([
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

      expect(result.errors).toContain(
        "Nível 2: Foco em Perícia exige uma perícia treinada, exceto Luta e Pontaria.",
      );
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
      expect(result.stats!.maximumHitPoints).toBe(50);
      expect(result.stats!.maximumMana).toBe(17);
      expect(result.stats!.defense).toBe(13);
      expect(result.stats!.savingThrowBonuses).toEqual({
        fortitude: 2,
        reflexes: 2,
        will: 2,
      });
      expect(result.skillScores!.perception).toBe(7);
      expect(result.skillScores!.fortitude).toBe(7);
      expect(result.skillScores!.reflexes).toBe(5);
      expect(result.skillScores!.will).toBe(5);
      expect(result.stats!.situationalAbilities).toEqual({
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
      expect(result.skillScores!.perception).toBe(3);
      expect(result.skillScores!.acrobatics).toBe(3);
      expect(result.skillTestOptions!.chooseTen).toEqual([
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
        // @ts-expect-error: campo antigo, que a validação não lê.
        preparedSpellsByClass: { arcanist: [] },
      });

      expect(result.valid).toBe(true);
      expect(result.knownSpellIds).toContain("acalmar-animal");
    });

    test("Foco e Especialização em Magia exigem a magia escolhida", () => {
      const knownSpellIds = spells
        .filter((spell) => spell.type === "arcane" && spell.circle === 1)
        .slice(0, 5)
        .map(({ id }) => id);
      const validate = (
        ...powers: [id: string, options: Record<string, string>][]
      ) =>
        validateCharacterProgression({
          levels: [
            { classId: "arcanist" },
            ...powers.map(([id, options]) => ({
              classId: "arcanist",
              power: { type: "general" as const, id, options },
            })),
          ],
          attributes: { intelligence: 2 },
          classChoices: { arcanist: { magicPath: "wizard" } },
          knownSpellsByClass: { arcanist: knownSpellIds },
        });
      const [first, second] = knownSpellIds as [string, string];
      const errorsOf = (...powers: Parameters<typeof validate>) =>
        validate(...powers).errors.join();

      expect(errorsOf(["foco-em-magia", { focusSpellId: first }])).toBe("");
      // Escolha das fichas antigas.
      expect(errorsOf(["foco-em-magia", { schoolId: "evocation" }])).toContain(
        "Complete as opções adicionais",
      );
      expect(
        errorsOf(
          ["foco-em-magia", { focusSpellId: first }],
          ["foco-em-magia", { focusSpellId: first }],
        ),
      ).toContain("já foi escolhida");
      expect(
        errorsOf(
          ["foco-em-magia", { focusSpellId: first }],
          ["especializacao-em-magia", { focusSpellId: second }],
        ),
      ).toContain("Foco em Magia com a mesma magia");
    });

    test("Permite treinar Ofício de novo com outra especialização e rejeita repetida", () => {
      const craftLevel = (craftSpecialization: string): ProgressionLevel => ({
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
      expect(missing.errors).toEqual([
        "Nível 2: escolha uma especialização de Ofício diferente das já escolhidas para Treinamento em Perícia.",
      ]);
      expect(repeated.errors).toEqual([
        "Nível 3: escolha uma especialização de Ofício diferente das já escolhidas para Treinamento em Perícia.",
      ]);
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
      expect(result.craftSkillIds!.sort()).toEqual([
        "craft-cook",
        "craft-scribe",
      ]);
    });

    test("Registra a magia concedida pelo Totem Espiritual", () => {
      const levels: ProgressionLevel[] = [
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
      expect(result.stats!.maximumMana).toBe(baseline.stats!.maximumMana + 1);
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
        // @ts-expect-error: campo antigo, que a validação não lê.
        preparedSpellsByClass: {
          arcanist: ["alarme", "armadura-arcana"],
        },
      });

      expect(result.valid).toBe(true);
      expect(result.spellcastingResults!.arcanist!.progress.knownSpells).toBe(
        4,
      );
      expect(
        result.spellcastingResults!.arcanist!.progress.preparedSpells,
      ).toBe(2);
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
      const build = (spellId: string) =>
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

      for (const { id } of [secondCircleArcane!, firstCircleDivine!]) {
        expect(build(id).errors).toEqual([
          "Nível 2: Escolha uma magia que atenda aos requisitos do poder selecionado.",
        ]);
      }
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

      items[0]!.price = 51;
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
      expect(result.classFeatureChoicesByLevel![0]!.specialistSkillIds).toEqual(
        ["stealth"],
      );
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
      const levels: ProgressionLevel[] = [
        { classId: "warrior" },
        { classId: "hunter" },
        ...skillChoices.map((skillId, index): ProgressionLevel => ({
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
      expect(result.explorerTerrainBonuses!.forest).toBe(3);
    });

    test("Exige escolha do Caminho do Cavaleiro no 5º nível de classe", () => {
      const levels: ProgressionLevel[] = [
        { classId: "knight" },
        ...["stealth", "perception", "athletics"].map(
          (skillId): ProgressionLevel => ({
            classId: "knight",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId },
            },
          }),
        ),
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
      expect(result.classFeatureChoicesByLevel![0]!.knightPath).toBe("bastion");

      const withoutChoice = validateCharacterProgression({
        levels: levels.map(({ classId, power }) => ({ classId, power })),
      });

      expect(withoutChoice.errors).toEqual([
        "Nível 5: escolha o Caminho do Cavaleiro (Bastião ou Montaria).",
      ]);
    });

    test("Exige o Caminho Montaria para escolher Montaria Corajosa", () => {
      const levels: ProgressionLevel[] = [
        { classId: "knight" },
        ...["stealth", "perception", "athletics"].map(
          (skillId): ProgressionLevel => ({
            classId: "knight",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId },
            },
          }),
        ),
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
      const levels: ProgressionLevel[] = [
        { classId: "paladin" },
        ...["stealth", "perception", "athletics"].map(
          (skillId): ProgressionLevel => ({
            classId: "paladin",
            power: {
              type: "general",
              id: "treinamento-em-pericia",
              options: { skillId },
            },
          }),
        ),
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
      expect(result.classFeatureChoicesByLevel![0]!.paladinBlessing).toBe(
        "sacred-aegis",
      );

      const withoutChoice = validateCharacterProgression({
        levels: levels.map(({ classId, power }) => ({ classId, power })),
        worshipGood: true,
      });

      expect(withoutChoice.errors).toEqual([
        "Nível 5: escolha a Bênção da Justiça do Paladino.",
      ]);
    });

    test("Rejeita personagem acima do 20º nível", () => {
      const levels: ProgressionLevel[] = Array.from({ length: 21 }, () => ({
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
      expect(result.stats!.defense).toBe(18);
      expect(result.stats!.movement.land).toBe(6);
      expect(result.skillScores!.acrobatics).toBe(0);
      expect(result.equipmentLoad!.armorPenalty).toBe(-4);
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
      expect(result.equipmentLoad!.overloaded).toBe(true);
      expect(result.equipmentLoad!.armorPenalty).toBe(-5);
      expect(result.stats!.movement.land).toBe(6);
      expect(result.skillScores!.acrobatics).toBe(-1);
    });

    test("Arma exótica sem proficiência é sinalizada na progressão", () => {
      const result = runWithNet([{ classId: "warrior" }]);

      expect(result.equipmentLoad!.unproficientWeaponIds).toEqual(["net"]);
    });

    test("O poder Proficiência em armas exóticas resolve o aviso", () => {
      const result = runWithNet([
        { classId: "warrior" },
        {
          classId: "warrior",
          power: {
            type: "general",
            id: "proficiencia",
            options: { proficiencyId: "exotic-weapons" },
          },
        },
      ]);

      expect(result.errors).toEqual([]);
      expect(result.equipmentLoad!.unproficientWeaponIds).toEqual([]);
    });

    test("O poder Proficiência não oferece armas exóticas a quem não tem marciais", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "arcanist" },
          {
            classId: "arcanist",
            power: {
              type: "general",
              id: "proficiencia",
              options: { proficiencyId: "exotic-weapons" },
            },
          },
        ],
        attributes: { constitution: 1, dexterity: 1, strength: 1 },
      });

      expect(result.errors.join(" ")).toMatch(/proficiência válida/);
    });

    test.each([
      [
        "terreno inválido",
        [{ mode: "new", terrainId: "xxx" }],
        "Nível 3: escolha um terreno válido para a habilidade Explorador.",
      ],
      [
        "Área de Tormenta antes do 11º nível",
        [{ mode: "new", terrainId: "tormenta" }],
        "Área de Tormenta só pode ser escolhida a partir do 11º nível de Caçador.",
      ],
      [
        "aprimorar terreno não escolhido",
        [{ mode: "improve", terrainId: "forest" }],
        "Só é possível aprimorar um terreno já escolhido por Explorador.",
      ],
      [
        "terreno novo repetido",
        [
          { mode: "new", terrainId: "forest" },
          { mode: "new", terrainId: "forest" },
        ],
        "Explorador não pode escolher novamente um terreno já selecionado.",
      ],
    ])("Explorador recusa %s", (_, choices, error) => {
      const explorerByLevel: Record<number, FeatureChoices["explorer"]> = {
        3: choices[0],
        7: choices[1],
      };
      const levels = [
        "stealth",
        "perception",
        "athletics",
        "survival",
        "acrobatics",
        "intimidation",
      ].map((skillId, index): ProgressionLevel => ({
        classId: "hunter",
        power: {
          type: "general",
          id: "treinamento-em-pericia",
          options: { skillId },
        },
        featureChoices: { explorer: explorerByLevel[index + 2] },
      }));
      const result = validateCharacterProgression({
        levels: [{ classId: "hunter" }, ...levels.slice(0, choices[1] ? 6 : 2)],
      });

      expect(result.errors).toEqual([error]);
    });

    test("Explorador aceita Área de Tormenta no 11º nível de Caçador", () => {
      const explorerByLevel: Record<number, FeatureChoices["explorer"]> = {
        3: { mode: "new", terrainId: "forest" },
        7: { mode: "improve", terrainId: "forest" },
        11: { mode: "new", terrainId: "tormenta" },
      };
      const levels = [
        "stealth",
        "perception",
        "athletics",
        "survival",
        "acrobatics",
        "intimidation",
        "initiative",
        "reflexes",
        "fortitude",
        "will",
      ].map((skillId, index): ProgressionLevel => ({
        classId: "hunter",
        power: {
          type: "general",
          id: "treinamento-em-pericia",
          options: { skillId },
        },
        featureChoices: { explorer: explorerByLevel[index + 2] },
      }));
      const result = validateCharacterProgression({
        levels: [{ classId: "hunter" }, ...levels],
      });

      expect(result.errors).toEqual([]);
      expect(result.explorerTerrainBonuses).toHaveProperty("tormenta");
    });

    test("Recusa poder no primeiro nível de uma classe", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior", power: { type: "general", id: "vitalidade" } },
        ],
      });

      expect(result.errors).toEqual([
        "O primeiro nível em Guerreiro não concede escolha de poder de classe.",
      ]);
      expect(result.selectedPowers.general).toEqual([]);
    });

    test("Recusa classe inicial diferente da classe do 1º nível", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "warrior" }, { classId: "bard" }],
        primaryClassId: "bard",
        knownSpellsByClass: { bard: ["alarme", "aviso"] },
      });

      expect(result.errors).toContain(
        "A classe inicial deve corresponder à classe do 1º nível.",
      );
    });

    test("Poder de distinção com e sem a distinção conquistada", () => {
      const run = (distinctionIds: string[]) =>
        progressWarrior(
          5,
          { 5: { power: distinctionPower("tibarita-o-preco-do-sucesso") } },
          { distinctionIds },
        );

      expect(run(["tibarite"]).errors).toEqual([]);
      expect(run([]).valid).toBe(false);
      expect(run([]).errors.join(" ")).toMatch(/Pré-requisitos/);
    });

    test("Poder de distinção que depende de outro e repetido", () => {
      const run = (fifth: string, sixth: string) =>
        progressWarrior(
          6,
          {
            5: { power: distinctionPower(fifth) },
            6: { power: distinctionPower(sixth) },
          },
          { distinctionIds: ["tibarite"] },
        );

      expect(
        run("tibarita-o-preco-do-sucesso", "tibarita-faro-para-tesouro").errors,
      ).toEqual([]);
      expect(
        run("tibarita-faro-para-tesouro", "tibarita-o-preco-do-sucesso").valid,
      ).toBe(false);
      expect(
        run("tibarita-o-preco-do-sucesso", "tibarita-o-preco-do-sucesso").valid,
      ).toBe(false);
    });

    test("Distinção antes do 5º nível, desconhecida ou repetida", () => {
      const run = (count: number, distinctionIds: string[]) =>
        progressWarrior(count, {}, { distinctionIds });

      expect(run(4, ["tibarite"]).errors.join(" ")).toMatch(/nível 5/);
      expect(run(5, ["inexistente"]).valid).toBe(false);
      expect(run(5, ["tibarite", "tibarite"]).valid).toBe(false);
    });

    test("Distinção escolhida no nível vale só dali em diante", () => {
      const power = distinctionPower("tibarita-o-preco-do-sucesso");
      const choice = { distinctionId: "tibarite" };

      expect(progressWarrior(5, { 5: { ...choice, power } }).errors).toEqual(
        [],
      );
      expect(
        progressWarrior(6, { 5: { power }, 6: choice }).errors.join(" "),
      ).toMatch(/Pré-requisitos/);
      expect(
        progressWarrior(4, {
          4: { ...generalFillers[4], ...choice },
        }).errors.join(" "),
      ).toMatch(/a partir do 5º nível/);
      expect(
        progressWarrior(5, {
          5: { distinctionId: "nao-existe" },
        }).errors.join(" "),
      ).toMatch(/distinção inválida/);
    });

    test("Marca da Distinção soma bônus fixo ou atributo nas perícias", () => {
      const scores = (...distinctionIds: string[]) =>
        progressWarrior(
          5,
          {},
          { distinctionIds, trainedSkills: ["war", "nobility"] },
        ).skillScores;
      const without = scores();
      const detective = scores("detective-of-tanna-toh");

      expect(detective!.insight).toBe(without!.insight! + 5);
      expect(detective!.fight).toBe(without!.fight);
      // Cavaleiro da Luz soma o Carisma (3) em Guerra.
      expect(scores("knight-of-light")!.war).toBe(without!.war! + 3);
    });

    test("Clérigo de deus menor escolhe um só poder concedido", () => {
      const run = (...deityPowers: string[]) =>
        validateCharacterProgression({
          levels: [{ classId: "cleric" }],
          attributes: { wisdom: 3, constitution: 1 },
          deity: "tibar",
          deityPowers,
          // @ts-expect-error: campo que a validação não lê.
          selectedSpellIds: [],
        }).errors;
      const message = /poder(es)? concedido/;

      expect(run("incentivador-da-economia").join(" ")).not.toMatch(message);
      expect(
        run("incentivador-da-economia", "coragem-total").join(" "),
      ).toMatch(message);
    });

    test("Santo tem dois poderes concedidos, como o Paladino", () => {
      const run = (classId: string, deity: string, count: number) =>
        progress({
          classId,
          deity,
          deityPowers: deities[deity]!.grantedPowers.slice(0, count),
        });

      for (const classId of ["paladin", "saint"]) {
        expect(run(classId, "tannaToh", 2).errors).toEqual([]);
        expect(run(classId, "tannaToh", 1).errors).toEqual([
          "Escolha exatamente 2 poder(es) concedido(s) pela divindade.",
        ]);
        // Com deus menor, 1 PM no lugar do segundo poder.
        expect(run(classId, "tibar", 1).stats!.maximumMana).toBe(
          run(classId, "tannaToh", 2).stats!.maximumMana + 1,
        );
      }
    });

    test("Dádivas só valem para deus menor e somam ao personagem", () => {
      const run = (divineStatus: number, withGifts = true) =>
        validateCharacterProgression({
          levels: [
            { classId: "warrior" },
            ...["dadiva-defesa-divina", "dadiva-vigor-divino"].map(
              (id): ProgressionLevel => ({
                classId: "warrior",
                ...(withGifts ? { power: { type: "gift", id } } : {}),
              }),
            ),
          ],
          attributes: { strength: 2, constitution: 2 },
          divineStatus,
        });
      const god = run(2);
      const plain = run(2, false);

      expect(god.errors).toEqual([]);
      expect(god.stats!.defense).toBe(plain.stats!.defense + 2);
      expect(god.stats!.maximumHitPoints).toBe(
        plain.stats!.maximumHitPoints + 20,
      );
      expect(run(0).valid).toBe(false);
    });

    test("Aprimoramento Divino exige status 2 e soma +1 no atributo", () => {
      const run = (divineStatus: number) =>
        validateCharacterProgression({
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: {
                type: "gift",
                id: "dadiva-aprimoramento-divino",
                options: { attributeId: "wisdom" },
              },
            },
          ],
          attributes: { wisdom: 1 },
          divineStatus,
        });

      expect(run(1).valid).toBe(false);
      expect(run(2).errors).toEqual([]);
      expect(run(2).effectiveAttributes.wisdom).toBe(2);
    });

    test("Status divino vai até 5", () => {
      const message = "O status divino deve ficar entre 1 e 5.";

      expect(progress({ divineStatus: 5 }).errors).toEqual([]);
      expect(progress({ divineStatus: 6 }).errors).toEqual([message]);
    });

    test("Deus menor não pode ser devoto de outra divindade", () => {
      expect(
        validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { strength: 2 },
          deity: "khalmyr",
          deityPowers: ["coragem-total"],
          divineStatus: 1,
        }).errors.join(" "),
      ).toMatch(/devoto de si mesmo/);
    });

    test("Aumento de Atributo físico é bloqueado para velhos", () => {
      const run = (ageBracket: string, attributeId: string) =>
        validateCharacterProgression({
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: {
                type: "class",
                id: "attribute-increase",
                options: { attributeId },
              },
            },
          ],
          attributes: { strength: 2 },
          raceId: "human",
          primaryClassId: "warrior",
          ageBracket,
        }).errors.join(" ");

      expect(run("old", "strength")).toMatch(/idade/);
      expect(run("old", "wisdom")).not.toMatch(/idade/);
      expect(run("young", "strength")).not.toMatch(/idade/);
    });

    test("Treinador precisa do melhor amigo e Líder da Matilha, de dois", () => {
      const companion = (type: string, ...trickIds: string[]) => ({
        type,
        size: "medium",
        weaponType: "slashing",
        skills: ["athletics", "fight", "reflexes"],
        tricks: trickIds.map((id) => ({ id })),
      });
      const level = (
        id: string,
        featureChoices?: FeatureChoices,
      ): ProgressionLevel => ({
        classId: "trainer",
        power: { type: "class", id },
        featureChoices,
      });
      const run = (levels: ProgressionLevel[]) =>
        validateCharacterProgression({
          levels,
          attributes: {
            strength: 1,
            dexterity: 1,
            constitution: 2,
            intelligence: 0,
            wisdom: 1,
            charisma: 3,
          },
          raceId: "human",
          trainedSkills: ["animalHandling", "will"],
        });
      const withTraining = (featureChoices: FeatureChoices) =>
        run([
          {
            classId: "trainer",
            featureChoices: {
              companion: companion("animal", "fierce", "pack-tactics"),
            },
          },
          level("deserved-treat"),
          level("creature-tongue"),
          level("defensive-command", {
            trainerTricks: [{ companion: 0, id: "swift" }],
          }),
          level("pack-leader", featureChoices),
        ]);
      const numbers = withTraining({
        training: "numbers",
        secondCompanion: companion("construct", "humanoid", "wings", "fierce"),
      });

      expect(run([{ classId: "trainer" }]).errors.join(" ")).toMatch(
        /melhor amigo/i,
      );
      expect(numbers.errors).toEqual([]);
      expect(numbers.trainerBuild!.companions).toHaveLength(2);
      expect(
        withTraining({
          training: "intensive",
          trainerTricks: [{ companion: 0, id: "wings" }],
        }).valid,
      ).toBe(false);
    });

    test("Poder de raça no lugar do poder de classe", () => {
      const run = (
        power: Omit<PowerChoice, "type">,
        trainedSkills: string[] = [],
      ) =>
        validateCharacterProgression({
          levels: [
            { classId: "warrior" },
            { classId: "warrior", power: { type: "race", ...power } },
          ],
          attributes: { constitution: 1, dexterity: 1 },
          raceId: "kobold",
          raceChoices: {
            flockTalents: ["amontoados", "ex-familiar"],
            powerOptions: { "ex-familiar": { familiarId: "owl" } },
          },
          trainedSkills,
        }).errors.join(" ");
      const borrow = {
        id: "diferentao",
        options: { powerRef: "barbarian:frightening-shout" },
      };

      expect(run({ id: "amontoados" })).toMatch(/já foi escolhido/);
      expect(run(borrow, ["intimidation"])).toBe("");
      expect(run(borrow)).toMatch(/Pré-requisitos não atendidos/);
    });

    test("Ex-Familiar aplica PM e o benefício do familiar na ficha", () => {
      const run = (secondTalent: string, familiarId?: string) =>
        validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { constitution: 0, dexterity: 0, charisma: 3 },
          raceId: "kobold",
          raceChoices: {
            flockTalents: ["amontoados", secondTalent],
            powerOptions: {
              // Sem familiar só quando o talento não é o Ex-Familiar.
              "ex-familiar": { familiarId: familiarId! },
            },
          },
        });
      const owl = run("ex-familiar", "owl");

      expect(owl.stats!.maximumMana).toBe(
        run("organizadinhos").stats!.maximumMana + 2,
      );
      expect(run("ex-familiar", "cat").skillScores!.stealth).toBe(
        owl.skillScores!.stealth! + 2,
      );
      expect(run("ex-familiar", "toad").stats!.maximumHitPoints).toBe(
        owl.stats!.maximumHitPoints + 3,
      );
      // Sem classe conjuradora, usa Carisma (3) no lugar de Constituição (0).
      expect(run("ex-familiar", "rat").skillScores!.fortitude).toBe(
        owl.skillScores!.fortitude! + 3,
      );
    });

    test("Apoteose Celestial dá +1 em Sabedoria e tira 1 de Constituição", () => {
      const run = (powerId: string) => {
        const levels = Array.from({ length: 18 }, () => ({
          classId: "arcanist",
          power: undefined as { type: "class"; id: string } | undefined,
        }));
        levels[5]!.power = { type: "class", id: "improved-heritage" };
        levels[16]!.power = { type: "class", id: "superior-heritage" };
        levels[17]!.power = { type: "class", id: powerId };
        return runBlessed(levels);
      };
      const before = run("front-line-arcanist");
      const after = run("celestial-apotheosis");

      expect(after.effectiveAttributes.wisdom).toBe(
        before.effectiveAttributes.wisdom! + 1,
      );
      expect(after.effectiveAttributes.constitution).toBe(-1);
      expect(after.errors.join()).not.toContain("Aumento de Atributo");
    });

    test("Com PV por nível da origem", () => {
      const hitPoints = (originId: string | null, count: number) =>
        progress({ originId, count }).stats!.maximumHitPoints;
      expect(hitPoints("insurgente-tapistano", 1)).toBe(hitPoints(null, 1) + 3);
      expect(hitPoints("insurgente-tapistano", 4)).toBe(hitPoints(null, 4) + 6);
    });

    test("Com Defesa, PM e deslocamento da origem", () => {
      const base = progress().stats;
      const squire = progress({ originId: "escudeiro-da-luz" }).stats;
      expect(squire!.defense).toBe(base!.defense + 2);
      expect(squire!.maximumMana).toBe(base!.maximumMana + 3);
      expect(
        progress({ originId: "explorador-de-ruinas" }).stats!.movement.land,
      ).toBe(base!.movement.land + 3);
    });

    test("Com o poder de classe da Futura Lenda repetido num nível", () => {
      const levels: ProgressionLevel[] = [
        { classId: "warrior" },
        { classId: "warrior", power: { type: "class", id: "grazing-blow" } },
      ];
      const repeated = progress({
        levels,
        originId: "futura-lenda",
        originSelections: { classPower: "warrior:grazing-blow" },
      });
      expect(progress({ levels }).valid).toBe(true);
      expect(repeated.valid).toBe(false);
    });

    test("Com poder de classe do Cosmopolita e menos de 2 níveis na classe", () => {
      const errors = (count: number) =>
        progress({
          count,
          originId: "cosmopolita",
          originSelections: { classPower: "warrior:grazing-blow" },
        }).errors.join(" ");
      expect(errors(1)).toMatch(/pelo menos 2 níveis/);
      expect(errors(2)).not.toMatch(/Cosmopolita/);
    });

    test("Com perícias de sobra num parceiro que voltou a iniciante", () => {
      const result = progress({
        partners: [
          { id: "ajudante", skills: ["medicine", "deception", "performance"] },
        ],
      });
      expect(result.errors).toEqual([]);
      expect(result.partnerEntries![0]!.skills).toEqual([
        "medicine",
        "deception",
      ]);
    });

    test("Com Defesa e resistência do guardião conforme o nível", () => {
      const difference = (count: number) => {
        const partner = progress({
          count,
          partners: [{ id: "guardiao", skills: [] }],
        });
        const base = progress({ count });
        return [
          partner.stats!.defense - base.stats!.defense,
          partner.skillScores!.fortitude! - base.skillScores!.fortitude!,
        ];
      };
      expect(difference(1)).toEqual([2, 0]);
      expect(difference(15)).toEqual([4, 2]);
    });

    test("Com montaria desmontada e montada", () => {
      const defense = (
        mounted: boolean,
        partners: PartnerSelection[] = [
          { id: "cao-de-caca", skills: [], mounted },
        ],
      ) => progress({ count: 7, partners }).stats!.defense;
      expect(defense(false)).toBe(defense(false, []));
      expect(defense(true)).toBe(defense(false) + 2);
    });

    test("Com mais parceiros que o limite", () => {
      expect(
        progress({
          partners: [
            { id: "guardiao", skills: [] },
            { id: "medico", skills: [] },
          ],
        }).errors.join(" "),
      ).toMatch(/Parceiros: o limite é 1/);
    });

    test("Com o alikunhá concedido pela origem", () => {
      const without = progress({ originId: "emissario-ubaneri" });
      const chosen = progress({
        originId: "emissario-ubaneri",
        originPartners: { alikunha: { choice: "light:guardiao" } },
      });
      expect(without.errors.join(" ")).toMatch(/alikunhá/);
      expect(chosen.errors.join(" ")).not.toMatch(/alikunhá/);
      expect(chosen.stats!.defense - progress().stats!.defense).toBe(2);
    });

    test("Com o companheiro animal do druida", () => {
      const power: PowerChoice = {
        type: "class",
        id: "animal-companion",
        options: { companionType: "guardian" },
      };
      const plain = progress({ classId: "druid", count: 2 });
      const result = progress({
        levels: [{ classId: "druid" }, { classId: "druid", power }],
        grantedPartners: {},
      });
      expect(result.partnerEntries).toEqual([
        expect.objectContaining({ id: "guardiao" }),
      ]);
      expect(result.stats!.defense - plain.stats!.defense).toBe(2);
      expect(result.errors.join(" ")).not.toMatch(/Parceiros/);
    });

    test("Com a magia divina da linhagem abençoada", () => {
      const result = runBlessed([{ classId: "arcanist" }]);
      expect(result.errors).toEqual([]);
      expect(result.knownSpellIds).toContain(divineSpell);
    });

    test("Com o poder concedido da linhagem abençoada a partir do 2º nível", () => {
      expect(
        runBlessed([{ classId: "arcanist" }]).bloodlineGrantedPowerIds,
      ).toEqual([]);
      expect(
        runBlessed([{ classId: "arcanist" }, { classId: "arcanist" }])
          .bloodlineGrantedPowerIds,
      ).toEqual([blessedPower]);
    });

    test("Com +1 em Sabedoria pela herança superior", () => {
      const levels: ProgressionLevel[] = Array.from({ length: 13 }, () => ({
        classId: "arcanist",
      }));
      levels[6]!.power = { type: "class", id: "improved-heritage" };
      expect(runBlessed(levels).effectiveAttributes.wisdom).toBe(1);
      levels[12]!.power = { type: "class", id: "superior-heritage" };
      expect(runBlessed(levels).effectiveAttributes.wisdom).toBe(2);
    });

    test("Com devoção exigida do Ermitão e recusada ao Usurpador", () => {
      const errors = (classId: string, extra?: ProgressionInput) =>
        progress({ classId, ...extra }).errors.join(" ");
      expect(errors("hermit")).toMatch(/devoção a uma divindade/);
      expect(errors("hermit", { worshipArton: true })).not.toMatch(
        /devoção a uma divindade/,
      );
      expect(errors("usurper", { worshipPantheon: true })).toMatch(/Usurpador/);
    });

    test("Com variante e classe básica juntas", () => {
      expect(
        progress({
          levels: [{ classId: "duelist" }, { classId: "buccaneer" }],
        }).errors.join(" "),
      ).toMatch(/variante de Bucaneiro/);
    });

    test("Sem a escolha de característica da variante", () => {
      const errors = (featureChoices?: FeatureChoices) =>
        progress({
          levels: [
            { classId: "duelist" },
            { classId: "duelist", featureChoices },
          ],
        }).errors.join(" ");
      expect(errors(undefined)).toMatch(/Escola de Duelo/);
      expect(errors({ duelSchool: "classic" })).not.toMatch(/Escola de Duelo/);
    });
  });
});
