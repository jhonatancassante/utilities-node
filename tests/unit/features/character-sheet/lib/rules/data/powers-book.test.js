import {
  grantedPowers,
  generalPowers,
} from "@/features/character-sheet/lib/rules/data/index.js";

// Poderes Concedidos por divindade, conforme o capítulo de divindades do livro.
const BOOK_GRANTED = {
  aharadak: [
    "Afinidade com a Tormenta",
    "Êxtase da Loucura",
    "Percepção Temporal",
    "Rejeição Divina",
  ],
  allihanna: [
    "Compreender os Ermos",
    "Dedo Verde",
    "Descanso Natural",
    "Voz da Natureza",
  ],
  arsenal: [
    "Conjurar Arma",
    "Coragem Total",
    "Fé Guerreira",
    "Sangue de Ferro",
  ],
  azgher: [
    "Espada Solar",
    "Fulgor Solar",
    "Habitante do Deserto",
    "Inimigo de Tenebra",
  ],
  hyninn: [
    "Apostar com o Trapaceiro",
    "Farsa do Fingidor",
    "Forma de Macaco",
    "Golpista Divino",
  ],
  kallyadranoch: [
    "Aura de Medo",
    "Escamas Dracônicas",
    "Presas Primordiais",
    "Servos do Dragão",
  ],
  khalmyr: [
    "Coragem Total",
    "Dom da Verdade",
    "Espada Justiceira",
    "Reparar Injustiça",
  ],
  lena: [
    "Ataque Piedoso",
    "Aura Restauradora",
    "Cura Gentil",
    "Curandeira Perfeita",
  ],
  linwu: ["Coragem Total", "Kiai Divino", "Mente Vazia", "Tradição de Lin-Wu"],
  marah: [
    "Aura de Paz",
    "Dom da Esperança",
    "Palavras de Bondade",
    "Talento Artístico",
  ],
  megalokk: [
    "Olhar Amedrontador",
    "Presas Primordiais",
    "Urro Divino",
    "Voz dos Monstros",
  ],
  nimb: [
    "Êxtase da Loucura",
    "Poder Oculto",
    "Sorte dos Loucos",
    "Transmissão da Loucura",
  ],
  oceano: [
    "Anfíbio",
    "Arsenal das Profundezas",
    "Mestre dos Mares",
    "Sopro do Mar",
  ],
  sszzaas: [
    "Astúcia da Serpente",
    "Familiar Ofídico",
    "Presas Venenosas",
    "Sangue Ofídico",
  ],
  tannaToh: [
    "Conhecimento Enciclopédico",
    "Mente Analítica",
    "Pesquisa Abençoada",
    "Voz da Civilização",
  ],
  tenebra: [
    "Carícia Sombria",
    "Manto da Penumbra",
    "Visão nas Trevas",
    "Zumbificar",
  ],
  thwor: [
    "Almejar o Impossível",
    "Fúria Divina",
    "Olhar Amedrontador",
    "Tropas Duyshidakk",
  ],
  thyatis: [
    "Ataque Piedoso",
    "Dom da Imortalidade",
    "Dom da Profecia",
    "Dom da Ressurreição",
  ],
  valkaria: [
    "Almejar o Impossível",
    "Armas da Ambição",
    "Coragem Total",
    "Liberdade Divina",
  ],
  wynna: [
    "Bênção do Mana",
    "Centelha Mágica",
    "Escudo Mágico",
    "Teurgista Místico",
  ],
};

function deityIds(requirements) {
  if (!requirements || typeof requirements !== "object") {
    return [];
  }
  return Object.entries(requirements).flatMap(([key, value]) => {
    if (key === "deity") {
      return [value];
    }
    if (Array.isArray(value)) {
      return value.flatMap(deityIds);
    }
    return deityIds(value);
  });
}

describe("poderes concedidos conforme o livro", () => {
  const byDeity = {};
  for (const power of Object.values(grantedPowers).filter(
    ({ source }) => source === "livro-base",
  )) {
    for (const id of deityIds(power.requirements)) {
      (byDeity[id] ||= []).push(power.name);
    }
  }

  test.each(Object.entries(BOOK_GRANTED))(
    "%s concede os poderes do livro",
    (deity, names) => {
      expect([...(byDeity[deity] || [])].sort()).toEqual([...names].sort());
    },
  );

  test("nenhuma divindade extra concede poderes", () => {
    expect(Object.keys(byDeity).sort()).toEqual(
      Object.keys(BOOK_GRANTED).sort(),
    );
  });
});

describe("poderes gerais conforme o livro", () => {
  const find = (name) =>
    Object.values(generalPowers).find((power) => power.name === name);

  test("Inexpugnável e Fanático exigem Encouraçado e nível", () => {
    expect(find("Inexpugnável").requirements).toEqual({
      all: expect.arrayContaining([{ power: "encouracado" }, { minLevel: 6 }]),
    });
    expect(find("Fanático").requirements).toEqual({
      all: expect.arrayContaining([{ power: "encouracado" }, { minLevel: 12 }]),
    });
  });

  test("Ao Sabor do Destino exige 6º nível", () => {
    expect(find("Ao Sabor do Destino").requirements).toEqual({ minLevel: 6 });
  });
});
