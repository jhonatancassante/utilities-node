import { PDFDocument } from "pdf-lib";
import {
  generateCharacterPdf,
  getCharacterPdfFileName,
} from "@/features/character-sheet/lib/character-pdf.ts";
import {
  buildCharacterPdfModel,
  type CharacterPdfModel,
} from "@/features/character-sheet/lib/character-pdf-model.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { getDrawnTexts } from "@/tests/fixtures/drawn-texts.ts";
import { makeSheetCharacter } from "@/tests/fixtures/sheet-character.ts";

describe("features/character-sheet/lib/character-pdf.ts", () => {
  describe(".generateCharacterPdf()", () => {
    const makeCharacterWithPartners = () =>
      makeSheetCharacter({
        progressionSummary: {
          classLevels: { arcanist: 1 },
          partnerEntries: [
            { id: "adepto", level: "veteran", skills: [] },
            { id: "cavalo", level: "beginner", mounted: true },
          ],
        },
      });

    test("Com poucas informações, gera uma ficha A4 com título", async () => {
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(makeSheetCharacter()),
      );
      const pdf = await PDFDocument.load(bytes);

      expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1);
      expect(pdf.getPage(0).getSize().width).toBeCloseTo(595.28, 1);
      expect(pdf.getTitle()).toBe("Ficha de Aelindra");
    });

    test("Escreve os valores do modelo na ficha", async () => {
      const model = {
        ...buildCharacterPdfModel(makeSheetCharacter()),
        hitPoints: 987,
        mana: 654,
        // O PDF só lê o total.
        defense: { total: 321 },
      } as CharacterPdfModel;
      model.attacks = [{ ...model.attacks[0]!, name: "Adaga fina", bonus: 77 }];
      const texts = await getDrawnTexts(() =>
        generateCharacterPdf(model, { mode: "compact" }),
      );

      expect(texts).toEqual(
        expect.arrayContaining([
          "Aelindra",
          "987",
          "654",
          "321",
          "Adaga fina",
          "+77",
          "1d4",
        ]),
      );
    });

    test("Com muitas magias, continua em novas páginas", async () => {
      const arcane = spells
        .filter(({ type }) => type === "arcane")
        .map(({ id }) => id);
      const character = makeSheetCharacter({
        knownSpellsByClass: { arcanist: arcane },
      });
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(character),
      );
      const pdf = await PDFDocument.load(bytes);

      expect(pdf.getPageCount()).toBeGreaterThan(5);
    });

    test("No modo resumido, usa menos páginas que no completo", async () => {
      const arcane = spells
        .filter(({ type }) => type === "arcane")
        .map(({ id }) => id);
      const model = buildCharacterPdfModel(
        makeSheetCharacter({ knownSpellsByClass: { arcanist: arcane } }),
      );
      const compact = await PDFDocument.load(
        await generateCharacterPdf(model, { mode: "compact" }),
      );
      const full = await PDFDocument.load(await generateCharacterPdf(model));

      expect(compact.getPageCount()).toBeLessThan(full.getPageCount());
      expect(compact.getPageCount()).toBeLessThanOrEqual(3);
    });

    test("Com nome em caracteres fora da fonte padrão", async () => {
      const model = buildCharacterPdfModel(
        makeSheetCharacter({ name: "Ünïçødé ⚔ 魔法" }),
      );
      const bytes = await generateCharacterPdf(model);

      expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(0);
    });

    test("Com imagem inacessível, gera a ficha sem o retrato", async () => {
      const model = buildCharacterPdfModel(makeSheetCharacter());
      const bytes = await generateCharacterPdf({
        ...model,
        imageUrl: "endereço inválido",
      });

      expect((await PDFDocument.load(bytes)).getTitle()).toBe(
        "Ficha de Aelindra",
      );
    });

    test("Com parceiros e montarias, nos modos completo e resumido", async () => {
      const model = buildCharacterPdfModel(makeCharacterWithPartners());
      const full = await PDFDocument.load(await generateCharacterPdf(model));
      const compact = await PDFDocument.load(
        await generateCharacterPdf(model, { mode: "compact" }),
      );

      expect(full.getPageCount()).toBeGreaterThanOrEqual(2);
      expect(compact.getPageCount()).toBeGreaterThanOrEqual(1);
    });

    test("Com muitos parceiros, o excedente continua nas páginas seguintes", async () => {
      const character = makeCharacterWithPartners();
      character.progressionSummary!.partnerEntries = Array.from(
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

  describe(".getCharacterPdfFileName()", () => {
    test("Com acentos, sem nome e no modo resumido", () => {
      expect(getCharacterPdfFileName("Jhôw da Silva")).toBe(
        "ficha-jhow-da-silva-completa.pdf",
      );
      expect(getCharacterPdfFileName("")).toBe("ficha-personagem-completa.pdf");
      expect(getCharacterPdfFileName("Ana", "compact")).toBe("ficha-ana.pdf");
    });
  });
});
