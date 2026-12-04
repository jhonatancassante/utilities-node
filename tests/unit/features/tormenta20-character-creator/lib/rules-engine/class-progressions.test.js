import {
  classProgressions,
  getClassLevelFeatures,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/class-progressions.js";

describe("progressão das classes de Tormenta20", () => {
  test("disponibiliza progressões para as 14 classes", () => {
    expect(Object.keys(classProgressions)).toHaveLength(14);
  });

  test("registra as 167 ocorrências de habilidades nas 14 progressões", () => {
    const occurrenceCount = Object.values(classProgressions).reduce(
      (total, progression) =>
        total +
        Object.values(progression.featuresByLevel).reduce(
          (levelTotal, features) => levelTotal + features.length,
          0,
        ),
      0,
    );

    expect(occurrenceCount).toBe(167);
    for (const progression of Object.values(classProgressions)) {
      expect(progression.classPowerLevels).toEqual(
        Array.from({ length: 19 }, (_, index) => index + 2),
      );
      for (const level of Object.keys(progression.featuresByLevel)) {
        expect(Number(level)).toBeGreaterThanOrEqual(1);
        expect(Number(level)).toBeLessThanOrEqual(20);
      }
    }
  });

  test("concede a escolha de poder de classe a partir do 2º nível", () => {
    expect(getClassLevelFeatures("barbarian", 1).classPowerChoice).toBe(false);
    expect(getClassLevelFeatures("barbarian", 2).classPowerChoice).toBe(true);
    expect(getClassLevelFeatures("barbarian", 20).classPowerChoice).toBe(true);
  });

  test("retorna características especiais no nível correto", () => {
    expect(getClassLevelFeatures("warrior", 1).features).toContain(
      "special-attack-4",
    );
    expect(getClassLevelFeatures("warrior", 20).features).toContain("champion");
    expect(getClassLevelFeatures("arcanist", 17).features).toContain(
      "spells-circle-5",
    );
    expect(getClassLevelFeatures("hunter", 5).features).toContain(
      "prey-mark-1d8",
    );
    expect(getClassLevelFeatures("knight", 12).features).toContain("duel-4");
    expect(getClassLevelFeatures("knight", 13).features).toContain("bulwark-8");
    expect(getClassLevelFeatures("paladin", 20).features).toContain(
      "holy-avenger",
    );
  });

  test("descreve corretamente os custos e limites da Fúria", () => {
    const rage = getClassLevelFeatures("barbarian", 6).featureDetails.find(
      ({ id }) => id === "rage-3",
    );

    expect(rage.description).toContain("gastar 2 PM para receber +2");
    expect(rage.description).toContain("gastar +1 PM para aumentar");
    expect(rage.description).toContain("até +3");
    expect(rage.description).toContain(
      "se, ao fim da rodada, você não tiver atacado",
    );
  });

  test("descreve a Inspiração para todos os aliados em alcance curto", () => {
    const inspiration = getClassLevelFeatures("bard", 1).featureDetails.find(
      ({ id }) => id === "inspiration-1",
    );

    expect(inspiration.description).toContain("todos os seus aliados");
    expect(inspiration.description).toContain("+1 em testes de perícia");
    expect(inspiration.description).toContain("A cada quatro níveis");
    expect(inspiration.description).not.toContain("aliados escolhidos");
  });

  test("descreve corretamente o Caminho dos Ermos do druida", () => {
    const features = getClassLevelFeatures("druid", 2);

    expect(features.features).toContain("wilderness-path");
    expect(features.features).not.toContain("wild-shape");
    expect(features.classPowerChoice).toBe(true);
    expect(features.featureDetails[0].description).toContain(
      "a CD para rastreá-lo aumenta em +10",
    );
    expect(features.featureDetails[0].description).toContain(
      "só funciona em terrenos naturais",
    );
  });

  test("descreve corretamente o Caminho do Explorador", () => {
    const feature = getClassLevelFeatures("hunter", 5).featureDetails.find(
      ({ id }) => id === "explorer-path",
    );

    expect(feature.description).toContain(
      "a CD para rastreá-lo aumenta em +10",
    );
    expect(feature.description).not.toContain(
      "+10 em testes de Sobrevivência",
    );
  });

  test("descreve corretamente a progressão de Fabricar Item Superior", () => {
    const feature = getClassLevelFeatures(
      "inventor",
      2,
    ).featureDetails.find(({ id }) => id === "craft-superior-item-1");

    expect(feature.description).toContain("até T$ 2.000");
    expect(feature.description).toContain("1 melhoria");
    expect(feature.description).toContain(
      "itens fabricados depois seguem as regras normais",
    );
  });

  test("descreve corretamente a habilidade Especialista do ladino", () => {
    const expertise = getClassLevelFeatures("rogue", 1).featureDetails.find(
      ({ id }) => id === "expertise",
    );

    expect(expertise.description).toContain(
      "gastar 1 PM para dobrar seu bônus de treinamento",
    );
    expect(expertise.description).not.toContain("Você recebe +2 nos testes");
    expect(expertise.description).toContain(
      "Não pode usar esta habilidade em testes de ataque",
    );
  });

  test("limita A Pessoa Certa para o Trabalho a ataques furtivos e perícias de ladino", () => {
    const feature = getClassLevelFeatures(
      "rogue",
      20,
    ).featureDetails.find(({ id }) => id === "right-person-for-the-job");

    expect(feature.description).toContain("um ataque furtivo");
    expect(feature.description).toContain("uma perícia da lista de ladino");
    expect(feature.description).not.toContain("teste de perícia ou de ataque");
  });

  test("descreve corretamente Audácia do bucaneiro", () => {
    const feature = getClassLevelFeatures("buccaneer", 1).featureDetails.find(
      ({ id }) => id === "audacity",
    );

    expect(feature.description).toContain("qualquer teste de perícia");
    expect(feature.description).not.toContain("baseado em Carisma");
    expect(feature.description).toContain("2 PM");
    expect(feature.description).toContain(
      "não pode ser usada em testes de ataque",
    );
  });

  test("descreve corretamente Dono da Rua", () => {
    const feature = getClassLevelFeatures(
      "fighter",
      20,
    ).featureDetails.find(({ id }) => id === "king-of-the-street-2d10");

    expect(feature.description).toContain("Para criaturas Médias");
    expect(feature.description).toContain("dois ataques em vez de um");
    expect(feature.description).toContain("um terceiro ataque");
  });

  test("descreve corretamente os efeitos de Realeza", () => {
    const royalty = getClassLevelFeatures("noble", 20).featureDetails.find(
      ({ id }) => id === "royalty",
    );

    expect(royalty.description).toContain(
      "A CD para resistir à sua Presença Aristocrática aumenta em +5",
    );
    expect(royalty.description).toContain(
      "segue suas ordens, se puder entendê-lo",
    );
    expect(royalty.description).toContain(
      "não sofre esse dano; em vez disso",
    );
    expect(royalty.description).not.toContain(
      "A CD de suas habilidades de nobre",
    );
  });

  test("descreve as alternativas de Abençoado do paladino", () => {
    const blessed = getClassLevelFeatures("paladin", 1).featureDetails.find(
      ({ id }) => id === "blessed",
    );

    expect(blessed.description).toContain("dois poderes concedidos");
    expect(blessed.description).toContain("paladino do bem");
    expect(blessed.description).toContain("Código do Herói");
  });

  test("descreve custos e efeitos da Bênção da Justiça", () => {
    const blessing = getClassLevelFeatures("paladin", 5).featureDetails.find(
      ({ id }) => id === "justice-blessing",
    );

    expect(blessing.description).toContain("ação de movimento e 2 PM");
    expect(blessing.description).toContain("somam seu Carisma à Defesa");
    expect(blessing.description).toContain("gastar 5 PM para rolar novamente");
    expect(blessing.description).toContain(
      "a magia é revertida ao conjurador",
    );
    expect(blessing.description).toContain("invocar uma montaria até o fim da cena");
    expect(blessing.description).toContain("parceiro veterano");
    expect(blessing.description).toContain("mestre a partir do 11º nível");
    expect(blessing.description).toContain("fica atordoado por uma rodada");
    expect(blessing.description).toContain("após um dia de prece e meditação");
    expect(blessing.description).toContain("cumulativo com outros efeitos");
    expect(blessing.description).toContain(
      "que se torna o novo alvo; as demais características, incluindo a CD, são mantidas",
    );
  });

  test("descreve corretamente o aprendizado de magias do clérigo", () => {
    const spellcasting = getClassLevelFeatures("cleric", 1).featureDetails.find(
      ({ id }) => id === "spellcasting",
    );

    expect(spellcasting.description).toContain(
      "Começa com três magias de 1º círculo",
    );
    expect(spellcasting.description).toContain(
      "uma nova magia de qualquer círculo que possa lançar a cada nível",
    );
    expect(spellcasting.description).toContain(
      "A cada quatro níveis",
    );
  });

  test("descreve corretamente as escolas e o aprendizado de magias do druida", () => {
    const spellcasting = getClassLevelFeatures("druid", 1).featureDetails.find(
      ({ id }) => id === "spellcasting",
    );

    expect(spellcasting.description).toContain(
      "essa escolha não pode ser mudada",
    );
    expect(spellcasting.description).toContain(
      "magias divinas dessas escolas",
    );
    expect(spellcasting.description).toContain(
      "duas magias de 1º círculo",
    );
    expect(spellcasting.description).toContain("a cada nível par");
  });

  test("descreve corretamente o aprendizado de magias do bardo", () => {
    const spellcasting = getClassLevelFeatures("bard", 1).featureDetails.find(
      ({ id }) => id === "spellcasting",
    );

    expect(spellcasting.description).toContain(
      "começa com duas magias de 1º círculo",
    );
    expect(spellcasting.description).toContain(
      "a cada nível par",
    );
    expect(spellcasting.description).toContain(
      "armaduras leves sem teste de Misticismo",
    );
  });

  test("fornece descrição para todas as habilidades de classe", () => {
    for (const [classId, progression] of Object.entries(classProgressions)) {
      for (const [level, featureIds] of Object.entries(
        progression.featuresByLevel,
      )) {
        const result = getClassLevelFeatures(classId, Number(level));

        expect(result.featureDetails).toHaveLength(featureIds.length);
        expect(result.featureDetails.map(({ id }) => id)).toEqual(featureIds);

        for (const feature of result.featureDetails) {
          expect(feature.name).toEqual(expect.any(String));
          expect(feature.description).toEqual(expect.any(String));
          expect(feature.description.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  test("rejeita classe ou nível inválido", () => {
    expect(() => getClassLevelFeatures("unknown", 1)).toThrow();
    expect(() => getClassLevelFeatures("warrior", 21)).toThrow();
  });
});
