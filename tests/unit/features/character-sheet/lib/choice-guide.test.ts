import {
  getClassGuide,
  getDeityGuide,
  getOriginGuide,
  getRaceGuide,
  type ChoiceGuide,
} from "@/features/character-sheet/lib/choice-guide.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { racesWithFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.ts";

const raceIds = Object.keys(racesWithFeatureDetails);
const classIds = Object.keys(classes);
const originIds = origins.map(({ id }) => id);
const deityIds = Object.keys(deities);

const factsOf = (guide: ChoiceGuide) => Object.fromEntries(guide.facts);
const groupOf = (guide: ChoiceGuide, label: string) =>
  guide.groups.find((group) => group.label === label)!.entries;

// Todo o texto da opção existe: nenhum id cru, `undefined` ou campo vazio.
function expectComplete(guide: ChoiceGuide) {
  expect(guide.facts.length).toBeGreaterThan(0);
  expect(JSON.stringify(guide)).not.toMatch(/undefined|null|NaN/);

  for (const [, value] of guide.facts) {
    expect(value).toMatch(/\S/);
  }
  for (const { name } of guide.groups.flatMap(({ entries }) => entries)) {
    expect(name ?? "Sem nome").not.toMatch(/^[a-z-]+$/);
  }
}

describe("features/character-sheet/lib/choice-guide.ts", () => {
  describe(".getRaceGuide()", () => {
    test.each(raceIds)("Com a raça %s", (id) => {
      const guide = getRaceGuide(id);

      expect(guide.description).toMatch(/\.$/);
      expectComplete(guide);
      for (const entry of guide.groups.flatMap(({ entries }) => entries)) {
        expect(entry.description).toMatch(/\S/);
      }
    });

    test("Com vantagens, porém e penalidade de atributo", () => {
      const guide = getRaceGuide("dwarf");

      expect(guide.summary).toBe("Constituição +2, Sabedoria +1, Destreza –1");
      expect(factsOf(guide).Deslocamento).toBe("6 m");
      expect(
        groupOf(guide, "Habilidades e vantagens").map(({ name }) => name),
      ).toContain("Devagar e Sempre");
      expect(groupOf(guide, "Desvantagens").map(({ name }) => name)).toEqual([
        "Destreza –1",
        "Devagar e Sempre",
      ]);
    });

    test("Com habilidade que é só desvantagem", () => {
      const guide = getRaceGuide("minotaur");
      const names = (label: string) =>
        groupOf(guide, label).map(({ name }) => name);

      expect(names("Desvantagens")).toContain("Medo de Altura");
      expect(names("Habilidades e vantagens")).not.toContain("Medo de Altura");
    });

    test("Com tamanho à escolha", () => {
      expect(factsOf(getRaceGuide("duende")).Tamanho).toBe(
        "Minúsculo, Pequeno, Médio ou Grande, à sua escolha",
      );
    });

    test("Com bônus à escolha e atributos por linhagem", () => {
      expect(getRaceGuide("lefou").summary).toBe(
        "Carisma –1; +1 em 3 atributos à escolha (exceto Carisma)",
      );
      expect(getRaceGuide("suraggel").summary).toBe(
        "Aggelus: Sabedoria +2, Carisma +1; Sulfure: Destreza +2, Inteligência +1",
      );
    });
  });

  describe(".getClassGuide()", () => {
    test.each(classIds)("Com a classe %s", (id) => {
      const guide = getClassGuide(id);

      expect(guide.description).toMatch(/\.$/);
      expectComplete(guide);
    });

    test("Com PV, PM, perícias e proficiências", () => {
      const guide = getClassGuide("warrior");

      expect(guide.summary).toBe("20 PV (+5 por nível), 3 PM por nível");
      expect(factsOf(guide)).toMatchObject({
        "Pontos de mana": "3 por nível",
        "Perícias treinadas": "Fortitude e Luta ou Pontaria",
        Proficiências:
          "Armas Simples, Armaduras Leves, Armas Marciais, Armaduras Pesadas e Escudos",
      });
      expect(factsOf(getClassGuide("arcanist"))["Pontos de mana"]).toBe(
        "6 por nível, mais Inteligência ou Carisma",
      );
    });

    test("Com classe variante que não usa as proficiências da básica", () => {
      const proficienciesOf = (id: string) =>
        factsOf(getClassGuide(id))["Proficiências"];

      expect(proficienciesOf("stone-axe")).toBe(
        "Escudos e Armas do Machado de Pedra (adaga, azagaia, clava, funda, lança, machadinha e tacape)",
      );
      expect(proficienciesOf("vassal")).toBe(
        "Armas Simples, Armaduras Leves, Armas Marciais e Escudos",
      );
    });
  });

  describe(".getOriginGuide()", () => {
    test.each(originIds)("Com a origem %s", (id) => {
      const guide = getOriginGuide(id);

      expect(guide.description).toMatch(/\.$/);
      expectComplete(guide);
    });

    test("Com poderes descritos e poder à escolha", () => {
      expect(groupOf(getOriginGuide("gladiator"), "Poderes")).toEqual([
        { name: "Atraente", description: expect.stringMatching(/\S/) },
        { name: "Pão e Circo", description: expect.stringMatching(/\S/) },
        { name: "Torcida", description: expect.stringMatching(/\S/) },
        { name: "Um poder de combate à sua escolha" },
      ]);
    });

    test("Com a especialização de Ofício quando ela é fixa", () => {
      expect(factsOf(getOriginGuide("miner"))["Perícias"]).toMatch(
        /Ofício \(Minerador\)/,
      );
      expect(getOriginGuide("citadino-abastado").summary).not.toMatch(
        /Ofício \(/,
      );
    });

    test("Com origem regional", () => {
      const guide = getOriginGuide("agricultor-sambur");

      expect(factsOf(guide)).toMatchObject({
        "Perícias treinadas": "Adestramento e Sobrevivência",
        Itens:
          "Ferramenta agrícola (mesmas estatísticas de uma lança); Presente de despedida da sua família (T$ 100)",
      });
      expect(groupOf(guide, "Benefício")[0]!.description).toMatch(/1d6/);
    });
  });

  describe(".getDeityGuide()", () => {
    test.each(deityIds)("Com a divindade %s", (id) => {
      const guide = getDeityGuide(id);

      expect(guide.description).toMatch(/\.$/);
      expectComplete(guide);
      for (const entry of guide.groups.flatMap(({ entries }) => entries)) {
        expect(entry.description).toMatch(/\S/);
      }
    });

    test("Com devotos de suplementos e linhagem", () => {
      const devoteesOf = (id: string) =>
        Object.fromEntries(
          groupOf(getDeityGuide(id), "Devotos, símbolo e outros nomes").map(
            ({ name, description }) => [name, description],
          ),
        );

      expect(devoteesOf("tenebra")["Raças devotas"]).toMatch(/Bugbear/);
      expect(devoteesOf("megalokk")["Raças devotas"]).toMatch(
        /Suraggel \(Sulfure\)/,
      );
      expect(devoteesOf("tenebra")["Classes devotas"]).toMatch(/Clérigo/);
      expect(devoteesOf("thwor")["Classes devotas"]).toBe(
        "Todas, exceto Druida e Paladino",
      );
      expect(devoteesOf("goharom")["Raças devotas"]).toMatch(/Galokk/);
    });
  });
});
