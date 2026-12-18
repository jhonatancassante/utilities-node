import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getBroadDevotion,
  getBroadDevotionMana,
  validateDevotionExtras,
} from "@/features/character-sheet/lib/rules/devotion.js";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import {
  getFundamentalistDogma,
  getFundamentalistDogmaKinds,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.js";
import { ecclesiasticalAuthorityByDeity } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/ecclesiastical-authority.js";

const clericDraft = (overrides = {}) =>
  validateCharacterCreation({
    ...draftReducer(
      {
        name: "Sacerdote",
        gender: "female",
        raceId: "human",
        classId: "cleric",
        originId: "acolyte",
        deityId: "",
        worshipGood: false,
        baseAttributes: {
          strength: 0,
          dexterity: 0,
          constitution: 2,
          intelligence: 0,
          wisdom: 3,
          charisma: 1,
        },
        flexibleAttributes: ["wisdom", "constitution", "charisma"],
        raceSelections: {},
        classChoices: {},
        classSkillGroupSelections: {},
        classSkills: ["diplomacy", "insight"],
        intelligenceSkills: [],
        deityPowers: [],
        versatilitySkills: ["acrobatics", "deception"],
        versatilityPower: "",
        deformitySkills: [],
        deformityPower: "",
        originSpecialSelections: {},
        ...overrides,
      },
      { type: "changeOrigin", originId: "acolyte" },
    ),
    originSkills: ["medicine"],
    originPowers: ["church-member"],
  });

describe("features/character-sheet/lib/rules/devotion.js", () => {
  describe(".getBroadDevotionMana()", () => {
    describe("poderes concedidos novos", () => {
      const fromBook = Object.values(grantedPowers).filter(
        ({ source, minorDeity }) =>
          source === SOURCE_GODS_OF_ARTON && !minorDeity,
      );

      test("todo poder tem descrição e todo poder dos deuses existe no catálogo", () => {
        for (const power of fromBook) {
          expect(power.description.length).toBeGreaterThan(20);
        }
        for (const deity of Object.values(deities)) {
          for (const id of deity.grantedPowers) {
            expect(grantedPowers[id]).toBeDefined();
          }
        }
      });

      test("poderes compartilhados aparecem em todos os deuses da tabela", () => {
        expect(deities.megalokk.grantedPowers).toContain("terror-profundo");
        expect(deities.kallyadranoch.grantedPowers).toContain(
          "terror-profundo",
        );
        expect(deities.thwor.grantedPowers).toContain("terror-profundo");
        expect(deities.hyninn.grantedPowers).toContain("o-dobro-ou-nada");
        expect(deities.nimb.grantedPowers).toContain("o-dobro-ou-nada");
        expect(deities.linwu.grantedPowers).toContain("jurista-divino");
        expect(deities.khalmyr.grantedPowers).toContain("jurista-divino");
      });

      test("Exaltar Honra exige Abençoado ou Devoto Fiel", () => {
        expect(grantedPowers["exaltar-honra"].requirements.all[1].any).toEqual([
          { classFeature: "blessed" },
          { classFeature: "faithful-devotee" },
        ]);
      });
    });

    describe("magias concedidas por poderes", () => {
      test("poderes novos e do Livro Base listam as magias que ensinam", () => {
        const granted = getGrantedSpells({
          deityPowerIds: [
            "chamado-monstruoso",
            "manto-ardiloso",
            "palavra-de-poder",
            "trilha-desimpedida",
            "dedo-verde",
            "transmissao-da-loucura",
          ],
        });

        expect(granted.map(({ spellId }) => spellId).sort()).toEqual(
          [
            "caminhos-da-natureza",
            "comando",
            "conjurar-monstro",
            "controlar-plantas",
            "disfarce-ilusorio",
            "sussurros-insanos",
          ].sort(),
        );
        expect(
          granted.find(({ spellId }) => spellId === "disfarce-ilusorio")
            .attribute,
        ).toBe("charisma");
        expect(
          granted.find(({ spellId }) => spellId === "comando").attribute,
        ).toBe("wisdom");
        expect(granted.every(({ source }) => source === "power")).toBe(true);
      });
    });

    describe("Devoção Ampla", () => {
      test("+2 PM por patamar para as três formas de devoção", () => {
        expect(getBroadDevotionMana(null, 5)).toBe(0);
        expect(getBroadDevotionMana("pantheon", 1)).toBe(2);
        expect(getBroadDevotionMana("good", 4)).toBe(2);
        expect(getBroadDevotionMana("arton", 5)).toBe(4);
        expect(getBroadDevotionMana("pantheon", 11)).toBe(6);
        expect(getBroadDevotionMana("pantheon", 20)).toBe(8);
        expect(getBroadDevotion({ worshipArton: true })).toBe("arton");
      });

      test("o clérigo do Panteão ganha +2 PM no 1º nível", () => {
        const pantheon = clericDraft({
          worshipPantheon: true,
          pantheonEnergy: "positive",
        });
        const devoted = clericDraft({
          deityId: "khalmyr",
          deityPowers: ["dom-da-verdade", "reparar-injustica"],
        });

        expect(pantheon.errors).toEqual([]);
        expect(devoted.errors).toEqual([]);
        expect(pantheon.derivedStats.maximumMana).toBe(
          devoted.derivedStats.maximumMana + 2,
        );
      });

      test("o druida pode cultuar Arton, mas não junto de uma divindade", () => {
        const arton = clericDraft({ classId: "druid", worshipArton: true });

        expect(
          arton.errors.filter((error) => /divindade|Arton/.test(error)),
        ).toEqual([]);

        const both = clericDraft({
          classId: "druid",
          worshipArton: true,
          deityId: "allihanna",
        });

        expect(both.errors).toContain(
          "Escolha uma divindade ou uma forma de culto, não ambos.",
        );
        expect(clericDraft({ worshipArton: true }).errors).toContain(
          "A opção de cultuar Arton é exclusiva do Druida.",
        );
      });
    });

    describe("fundamentalista", () => {
      test("devoto de uma divindade recebe um terceiro poder concedido", () => {
        const withTwo = clericDraft({
          deityId: "khalmyr",
          fundamentalist: true,
          deityPowers: ["dom-da-verdade", "reparar-injustica"],
        });
        const withThree = clericDraft({
          deityId: "khalmyr",
          fundamentalist: true,
          deityPowers: [
            "dom-da-verdade",
            "reparar-injustica",
            "dom-da-vontade",
          ],
        });

        expect(withTwo.errors).toContain(
          "Escolha 3 poder(es) concedido(s) pela divindade.",
        );
        expect(withThree.errors).toEqual([]);
      });

      test("sem divindade, o fundamentalista do Panteão exige poder de combate ou destino", () => {
        const base = { worshipPantheon: true, pantheonEnergy: "positive" };

        expect(
          validateDevotionExtras({
            classIds: ["cleric"],
            worshipPantheon: true,
            fundamentalist: true,
          }),
        ).toContain("Escolha o poder extra do fundamentalista.");
        expect(
          validateDevotionExtras({
            classIds: ["cleric"],
            worshipPantheon: true,
            fundamentalist: true,
            fundamentalistPowerId: "foco-em-magia",
          }),
        ).toContain(
          "O poder extra do fundamentalista deve ser de combate ou de destino.",
        );
        expect(
          clericDraft({
            ...base,
            fundamentalist: true,
            fundamentalistPowerId: "acuidade-com-arma",
          }).errors,
        ).toEqual([]);
      });

      test("o druida de Arton fundamentalista recebe qualquer poder geral", () => {
        expect(
          validateDevotionExtras({
            classIds: ["druid"],
            worshipArton: true,
            fundamentalist: true,
            fundamentalistPowerId: "vitalidade",
          }),
        ).toEqual([]);
      });

      test("poder extra e dogma sem fundamentalismo são recusados", () => {
        expect(
          validateDevotionExtras({
            classIds: ["cleric"],
            deityId: "khalmyr",
            fundamentalistPowerId: "foco-em-magia",
          }),
        ).toContain("O poder extra só existe para fundamentalistas.");
      });

      test("quem não é sacerdote, druida nem paladino escolhe o dogma", () => {
        expect(
          validateDevotionExtras({
            classIds: ["warrior"],
            deityId: "azgher",
            fundamentalist: true,
          }),
        ).toContain(
          "Escolha o dogma fundamentalista (sacerdote, druida ou paladino).",
        );
        expect(
          validateDevotionExtras({
            classIds: ["warrior"],
            deityId: "azgher",
            fundamentalist: true,
            fundamentalistDogmaKind: "paladin",
          }),
        ).toEqual([]);
        expect(getFundamentalistDogmaKinds("azgher")).toEqual([
          "priest",
          "paladin",
        ]);
      });

      test("dogmas de paladino herdam o do sacerdote quando o livro manda", () => {
        const priest = getFundamentalistDogma({
          deityId: "azgher",
          kind: "priest",
        });
        const paladin = getFundamentalistDogma({
          deityId: "azgher",
          kind: "paladin",
        });

        expect(paladin.startsWith(priest)).toBe(true);
        expect(paladin).toContain("necromantes");
        expect(
          getFundamentalistDogma({ deityId: "lena", kind: "paladin" }),
        ).toContain("nenhum tipo de dano");
      });
    });

    describe("Autoridades Divinas", () => {
      test("há um benefício para cada um dos vinte deuses", () => {
        expect(Object.keys(ecclesiasticalAuthorityByDeity).sort()).toEqual(
          Object.values(deities)
            .filter(({ minor }) => !minor)
            .map(({ id }) => id)
            .sort(),
        );
      });
    });

    describe("quem pode ser devoto", () => {
      test("druidas só seguem seus deuses, mesmo sendo humanos", () => {
        const druidCan = (deityId) =>
          canChooseDeity({ deityId, raceId: "human", classIds: ["druid"] })
            .eligible;

        expect(druidCan("tenebra")).toBe(true);
        expect(druidCan("aharadak")).toBe(true);
        expect(druidCan("allihanna")).toBe(true);
        expect(druidCan("valkaria")).toBe(false);
        expect(druidCan("thwor")).toBe(false);
        expect(druidCan("khalmyr")).toBe(false);
      });

      test("paladinos só seguem seus deuses", () => {
        const paladinCan = (deityId) =>
          canChooseDeity({
            deityId,
            raceId: "human",
            classIds: ["paladin"],
            gender: "female",
          }).eligible;

        expect(paladinCan("valkaria")).toBe(true);
        expect(paladinCan("lena")).toBe(true);
        expect(paladinCan("thwor")).toBe(false);
        expect(paladinCan("tenebra")).toBe(false);
      });

      test("o mashin segue Lin-Wu, Tanna-Toh e Wynna", () => {
        const can = (deityId) =>
          canChooseDeity({ deityId, raceId: "mashin", classIds: [] }).eligible;

        expect(can("linwu")).toBe(true);
        expect(can("wynna")).toBe(true);
        expect(can("azgher")).toBe(false);
      });
    });
  });

  describe("itens litúrgicos", () => {
    const marahDraft = (items) =>
      clericDraft({
        deityId: "marah",
        deityPowers: ["aura-de-paz", "dom-da-esperanca"],
        equipment: { items },
      });

    test("devotos de Marah recebem Carisma e Defesa do Véu Diáfano", () => {
      const veil = {
        type: "item",
        id: "diaphanous-veil",
        quantity: 1,
        inUse: true,
      };
      const without = marahDraft([]);
      const withVeil = marahDraft([veil]);
      const nonDevotee = clericDraft({ equipment: { items: [veil] } });

      expect(withVeil.errors).toEqual([]);
      expect(withVeil.attributes.charisma).toBe(
        without.attributes.charisma + 1,
      );
      expect(withVeil.derivedStats.defense).toBeGreaterThan(
        without.derivedStats.defense,
      );
      expect(nonDevotee.attributes.charisma).toBe(
        clericDraft().attributes.charisma,
      );
    });
  });
});
