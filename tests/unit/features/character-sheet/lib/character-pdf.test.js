import { PDFDocument } from "pdf-lib";

import { buildCreationView } from "@/features/character-sheet/lib/creation-view.js";
import {
  generateCharacterPdf,
  getCharacterPdfFileName,
} from "@/features/character-sheet/lib/character-pdf.js";
import { buildCharacterPdfModel } from "@/features/character-sheet/lib/character-pdf-model.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { spells } from "@/features/character-sheet/lib/rules/data/index.js";

function makeCharacter(overrides = {}) {
  const draft = {
    ...draftReducer(initialDraft, { type: "changeClass", classId: "arcanist" }),
    name: "Aelindra",
    baseAttributes: {
      strength: 0,
      dexterity: 1,
      constitution: 1,
      intelligence: 3,
      wisdom: 1,
      charisma: 0,
    },
    flexibleAttributes: ["intelligence", "dexterity", "wisdom"],
    versatilitySkills: ["athletics", "acrobatics"],
    classSkills: ["diplomacy", "perception"],
    intelligenceSkills: ["stealth", "insight", "investigation", "survival"],
    originSkills: ["medicine", "religion"],
    classChoices: { magicPath: "wizard", keyAttribute: "intelligence" },
    equipment: {
      armorId: "",
      shieldId: "",
      items: [{ type: "weapon", id: "dagger", quantity: 1 }],
    },
    ...overrides,
  };
  const validation = validateCharacterCreation(draft);
  const selectedRace = races[draft.raceId];
  const selectedClass = classes[draft.classId];
  const selectedOrigin = origins.find(({ id }) => id === draft.originId);
  const selectedDeity = deities[draft.deityId];
  const view = buildCreationView({
    draft,
    validation,
    selectedRace,
    selectedClass,
    selectedOrigin,
    selectedDeity,
    progressionSummary: null,
  });

  return {
    draft,
    validation,
    view,
    selectedRace,
    selectedClass,
    selectedOrigin,
    selectedDeity,
    progressionSummary: null,
    initialMoney: null,
  };
}

describe("features/character-sheet/lib/character-pdf.js", () => {
  describe(".buildCharacterPdfModel()", () => {
    test("o modelo traz atributos, perícias, ataques e equipamento", () => {
      const model = buildCharacterPdfModel(makeCharacter());

      expect(model.name).toBe("Aelindra");
      expect(model.attributes).toHaveLength(6);
      expect(
        model.attributes.find(({ id }) => id === "intelligence").value,
      ).toBe(4);
      expect(model.skills.length).toBeGreaterThanOrEqual(28);
      expect(model.attacks).toEqual([
        expect.objectContaining({
          name: "Adaga",
          damage: "1d4",
          critical: "19",
        }),
      ]);
      expect(model.proficiencies).toContain("Armas Simples");

      const fortitude = model.skills.find(({ id }) => id === "fortitude");
      expect(fortitude.total).toBe(
        fortitude.halfLevel +
          fortitude.attributeBonus +
          fortitude.training +
          fortitude.other,
      );
    });

    test("ataques somam os bônus de armas mágicas e de encantos", () => {
      const character = makeCharacter();

      character.draft = {
        ...character.draft,
        equipment: {
          ...character.draft.equipment,
          items: [
            {
              type: "weapon",
              id: "longsword",
              quantity: 1,
              enchantmentIds: ["formidavel"],
            },
            { type: "weapon", id: "cajado-do-poder", quantity: 1 },
          ],
        },
      };
      const [enchanted, staff] = buildCharacterPdfModel(character).attacks;
      const [plain] = buildCharacterPdfModel(makeCharacter()).attacks;

      expect(enchanted.damage).toBe("1d8+2");
      expect(staff.damage).toBe("1d6+4/1d6+4");
      expect(staff.bonus - enchanted.bonus).toBe(2);
      expect(plain.damage).toBe("1d4");
    });
  });

  describe(".generateCharacterPdf()", () => {
    test("gera um PDF A4 com poucas informações", async () => {
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(makeCharacter()),
      );
      const pdf = await PDFDocument.load(bytes);

      expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1);
      expect(pdf.getPage(0).getSize().width).toBeCloseTo(595.28, 1);
      expect(pdf.getTitle()).toBe("Ficha de Aelindra");
    });

    test("com muitas magias e itens, continua em novas páginas", async () => {
      const arcane = spells
        .filter(({ type }) => type === "arcane")
        .map(({ id }) => id);
      const character = makeCharacter({
        knownSpellsByClass: { arcanist: arcane },
      });
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(character),
      );
      const pdf = await PDFDocument.load(bytes);

      expect(pdf.getPageCount()).toBeGreaterThan(5);
    });

    test("a ficha resumida usa menos páginas que a completa, com custo em PM", async () => {
      const arcane = spells
        .filter(({ type }) => type === "arcane")
        .map(({ id }) => id);
      const model = buildCharacterPdfModel(
        makeCharacter({ knownSpellsByClass: { arcanist: arcane } }),
      );
      const compact = await PDFDocument.load(
        await generateCharacterPdf(model, { mode: "compact" }),
      );
      const full = await PDFDocument.load(await generateCharacterPdf(model));

      expect(compact.getPageCount()).toBeLessThan(full.getPageCount());
      expect(compact.getPageCount()).toBeLessThanOrEqual(3);
      model.spells[0].spells.forEach((spell) =>
        expect(spell.manaCost).toBe(
          { 1: 1, 2: 3, 3: 6, 4: 10, 5: 15 }[spell.circle],
        ),
      );
    });

    test("aceita nomes e itens com caracteres fora da fonte padrão", async () => {
      const model = buildCharacterPdfModel(
        makeCharacter({ name: "Ünïçødé ⚔ 魔法" }),
      );
      const bytes = await generateCharacterPdf(model);

      expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(0);
    });
  });

  describe(".getCharacterPdfFileName()", () => {
    test("nome de arquivo", () => {
      expect(getCharacterPdfFileName("Jhôw da Silva")).toBe(
        "ficha-jhow-da-silva-completa.pdf",
      );
      expect(getCharacterPdfFileName("")).toBe("ficha-personagem-completa.pdf");
      expect(getCharacterPdfFileName("Ana", "compact")).toBe("ficha-ana.pdf");
    });
  });

  describe(".generateCharacterPdf() — experiência, parceiros e montarias", () => {
    const withPartners = () => ({
      ...makeCharacter(),
      progressionSummary: {
        classLevels: { arcanist: 1 },
        partnerEntries: [
          { id: "adepto", level: "veteran", skills: [] },
          { id: "cavalo", level: "beginner", mounted: true },
        ],
      },
    });

    test("o modelo traz a experiência e separa parceiros de montarias", () => {
      const model = buildCharacterPdfModel(withPartners());

      expect(model.experience).toBe(0);
      expect(model.partners.map(({ kind }) => kind)).toEqual([
        "partner",
        "mount",
      ]);
      expect(model.partners[0]).toMatchObject({
        name: expect.any(String),
        badge: "Veterano",
      });
      expect(model.partners[0].description).toMatch(/Iniciante:/);
      expect(model.partners[0].description).toMatch(/Veterano:/);
      expect(model.partners[0].description).not.toMatch(/Mestre:/);
    });

    test("os PDFs completo e resumido saem com parceiros e montarias", async () => {
      const model = buildCharacterPdfModel(withPartners());
      const full = await PDFDocument.load(await generateCharacterPdf(model));
      const compact = await PDFDocument.load(
        await generateCharacterPdf(model, { mode: "compact" }),
      );

      expect(full.getPageCount()).toBeGreaterThanOrEqual(2);
      expect(compact.getPageCount()).toBeGreaterThanOrEqual(1);
    });

    test("com muitos parceiros, o excedente continua nas páginas seguintes", async () => {
      const character = withPartners();
      character.progressionSummary.partnerEntries = Array.from(
        { length: 9 },
        () => ({ id: "adepto", level: "beginner" }),
      );
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(character),
        { mode: "compact" },
      );

      expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(1);
    });
  });
});
