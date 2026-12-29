import {
  describeClassPowerRequirement,
  formatGeneralPowerRequirement,
  formatMissingPowerRequirement,
} from "@/features/character-sheet/lib/requirement-descriptions.ts";

describe("features/character-sheet/lib/requirement-descriptions.ts", () => {
  describe(".describeClassPowerRequirement()", () => {
    test("Descreve nível de classe, atributo e treinamento", () => {
      expect(describeClassPowerRequirement("class-level:10", "arcanist")).toBe(
        "Nível 10 de Arcanista",
      );
      expect(
        describeClassPowerRequirement("attribute:wisdom:13", "cleric"),
      ).toBe("Sabedoria 13");
      expect(
        describeClassPowerRequirement("trained:craft-scribe", "arcanist"),
      ).toBe("Treinamento em Ofício (Escriba)");
    });

    test("Descreve caminhos e poderes", () => {
      expect(
        describeClassPowerRequirement("path:witch-or-wizard", "arcanist"),
      ).toBe("Caminho: Bruxo ou Mago");
      expect(
        describeClassPowerRequirement("power:improved-heritage", "arcanist"),
      ).toBe("Poder: Herança Aprimorada");
    });

    test("Descreve requisitos de devoção e de classe", () => {
      expect(describeClassPowerRequirement("devotee", "cleric")).toBe(
        "Devoto de uma divindade",
      );
      expect(
        describeClassPowerRequirement("devotee-except:lena-marah", "paladin"),
      ).toBe("Devoto de uma divindade (exceto Lena e Marah)");
      expect(
        describeClassPowerRequirement(
          "class-feature:knight:knightPath:mount",
          "knight",
        ),
      ).toBe("Caminho do Cavaleiro (Cavaleiro): Montaria");
    });

    test.each([
      ["bloodline:draconic", "arcanist", "Linhagem: Dracônica"],
      ["druid-of:arton", "druid", "Druida de Arton"],
      ["druid-of:megalokk", "druid", "Druida de Megalokk"],
      ["not-power:wild-shape", "druid", "Não ter o poder: Forma Selvagem"],
      ["prefix:stance-:2", "knight", "Quantidade de Posturas de Combate: 2"],
      ["prefix:combo-:1", "fighter", "Quantidade de poderes de Combo: 1"],
    ])("Com %s", (requirement, classId, expected) => {
      expect(describeClassPowerRequirement(requirement, classId)).toBe(
        expected,
      );
    });

    test("Devolve o próprio texto quando não há descrição", () => {
      expect(describeClassPowerRequirement("something-new", "bard")).toBe(
        "something-new",
      );
    });
  });

  describe(".formatGeneralPowerRequirement()", () => {
    test("Descreve atributo e níveis", () => {
      expect(formatGeneralPowerRequirement("dexterity 13")).toBe("Destreza 13");
      expect(formatGeneralPowerRequirement("nível de personagem 6")).toBe(
        "6º nível de personagem",
      );
      expect(formatGeneralPowerRequirement("nível 3 na classe warrior")).toBe(
        "3º nível de Guerreiro",
      );
    });

    test("Descreve treinamento, proficiência, devoção e classe", () => {
      expect(formatGeneralPowerRequirement("treinamento em fight")).toBe(
        "Treinamento em Luta",
      );
      expect(formatGeneralPowerRequirement("proficiência: shields")).toBe(
        "Proficiência em escudos",
      );
      expect(formatGeneralPowerRequirement("devoção a khalmyr")).toBe(
        "Devoção a Khalmyr",
      );
      expect(formatGeneralPowerRequirement("classe cleric")).toBe("Clérigo");
    });

    test("Descreve alternativas separadas por ou", () => {
      expect(
        formatGeneralPowerRequirement(
          "um dos seguintes requisitos: dexterity 13 ou classe rogue",
        ),
      ).toBe("Destreza 13 ou Ladino");
      expect(
        formatGeneralPowerRequirement(
          "um dos seguintes requisitos: habilidade de classe blessed ou habilidade de classe saint-blessed",
        ),
      ).toBe("Abençoado");
    });

    test("Descreve raça, caminho, atributo máximo e poderes de distinção", () => {
      expect(formatGeneralPowerRequirement("raça dwarf ou goblin")).toBe(
        "Raça: Anão ou Goblin",
      );
      expect(formatGeneralPowerRequirement("raça diferente de golem")).toBe(
        "Raça diferente de Golem",
      );
      expect(
        formatGeneralPowerRequirement("caminho arcanist: wizard ou witch"),
      ).toBe("Caminho do Arcanista: Mago ou Bruxo");
      expect(formatGeneralPowerRequirement("charisma -1 ou menor")).toBe(
        "Carisma -1 ou menor",
      );
      expect(
        formatGeneralPowerRequirement("3 poderes da distinção master-chef"),
      ).toBe("3 poderes da distinção Mestre Cozinheiro");
    });

    test("Descreve poderes da Tormenta e devolve o texto desconhecido", () => {
      expect(formatGeneralPowerRequirement("2 poderes da Tormenta")).toBe(
        "2 poderes da Tormenta",
      );
      expect(formatGeneralPowerRequirement("qualquer coisa")).toBe(
        "qualquer coisa",
      );
    });

    test("Descreve povo", () => {
      expect(formatGeneralPowerRequirement("povo duyshidakk")).toBe(
        "Povo Duyshidakk",
      );
    });
  });

  describe(".formatMissingPowerRequirement()", () => {
    test("Descreve nível, poder, perícia, atributo, proficiência e texto desconhecido", () => {
      expect(
        [
          "nível de personagem 6",
          "poder esquiva",
          "treinamento em fight",
          "dexterity 2",
          "proficiência: shields",
          "qualquer coisa",
        ].map(formatMissingPowerRequirement),
      ).toEqual([
        "6º nível de personagem",
        "Esquiva",
        "Luta",
        "Destreza 2",
        "proficiência em escudos",
        "qualquer coisa",
      ]);
    });
  });
});
