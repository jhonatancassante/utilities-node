import type { OriginItem } from "./origins.ts";
import { specialOrigins } from "./special-origins.ts";

const baseStartingEquipment: Record<string, OriginItem[]> = {
  acolyte: [{ item: "Símbolo sagrado" }, { item: "Traje de sacerdote" }],
  "animal-friend": [{ chooseOne: ["Cão de caça", "Cavalo", "Pônei", "Trobo"] }],
  amnesiac: [
    {
      chooseItems: true,
      maximumTotalValue: 500,
      approval: "game-master",
      description:
        "Um ou mais itens que possam servir como pista do passado do personagem.",
    },
  ],
  aristocrat: [
    { item: "Joia de família", value: 300 },
    { item: "Traje da corte" },
  ],
  artisan: [
    { item: "Instrumentos de Ofício (qualquer)" },
    {
      chooseItem: true,
      maximumValue: 50,
      description: "Um item que possa fabricar.",
    },
  ],
  artist: [{ chooseOne: ["Estojo de disfarces", "Instrumento musical"] }],
  "laboratory-assistant": [{ item: "Instrumentos de Ofício (alquimista)" }],
  scout: [
    { item: "Barraca" },
    { item: "Equipamento de viagem" },
    {
      chooseOne: [
        "Arma simples de ataque à distância",
        "Arma marcial de ataque à distância",
      ],
    },
  ],
  henchman: [
    { item: "Tatuagem ou adereço de gangue", effect: "+1 em Intimidação" },
    { item: "Uma arma simples corpo a corpo" },
  ],
  charlatan: [
    { item: "Estojo de disfarces" },
    { item: "Joia falsificada", apparentValue: 100, actualValue: 0 },
  ],
  "circus-performer": [
    { item: "Três bolas coloridas para malabarismo", effect: "+1 em Atuação" },
  ],
  criminal: [{ chooseOne: ["Estojo de disfarces", "Gazua"] }],
  healer: [
    { item: "Bálsamo restaurador", quantity: 2 },
    { item: "Maleta de medicamentos" },
  ],
  hermit: [{ item: "Barraca" }, { item: "Equipamento de viagem" }],
  slave: [
    { item: "Algemas" },
    { item: "Ferramenta pesada (estatísticas de uma maça)" },
  ],
  scholar: [
    {
      item: "Coleção de livros",
      chooseSkill: ["knowledge", "war", "mysticism", "nobility"],
      effect: "+1 na perícia escolhida",
    },
  ],
  farmer: [
    { item: "Carroça" },
    { item: "Ferramenta agrícola (estatísticas de uma lança)" },
    { item: "Rações de viagem", quantity: 10 },
    { item: "Animal não combativo (como uma galinha, porco ou ovelha)" },
  ],
  outsider: [
    { item: "Equipamento de viagem" },
    {
      item: "Instrumento musical exótico",
      chooseSkill: "charisma",
      effect: "+1 em uma perícia de Carisma aprovada pelo mestre",
    },
    { item: "Traje estrangeiro" },
  ],
  gladiator: [
    { item: "Uma arma marcial ou exótica" },
    { item: "Um item sem valor recebido de um admirador" },
  ],
  guard: [
    { item: "Apito" },
    { item: "Insígnia da milícia" },
    { item: "Uma arma marcial" },
  ],
  heir: [
    {
      item: "Símbolo de sua herança",
      examples: ["Anel de sinete", "Manto cerimonial"],
    },
  ],
  "folk-hero": [
    { chooseOne: ["Instrumentos de Ofício", "Uma arma simples"] },
    { item: "Traje de plebeu" },
  ],
  sailor: [
    { item: "Dinheiro do último salário", dice: "2d6 T$" },
    { item: "Corda" },
  ],
  woodsman: [
    { item: "Arco curto" },
    { item: "Barraca" },
    { item: "Equipamento de viagem" },
    { item: "Flechas", quantity: 20 },
  ],
  "guild-member": [{ chooseOne: ["Gazua", "Instrumentos de Ofício"] }],
  merchant: [
    { item: "Carroça" },
    { item: "Trobo" },
    { item: "Mercadorias para vender", value: 100 },
  ],
  miner: [{ item: "Gemas preciosas", value: 100 }, { item: "Picareta" }],
  nomad: [{ item: "Bordão" }, { item: "Equipamento de viagem" }],
  urchin: [
    { item: "Gazua" },
    { item: "Traje de plebeu" },
    { item: "Animal urbano (cão, gato, rato ou pombo)" },
  ],
  refugee: [
    {
      chooseItem: true,
      maximumValue: 100,
      description: "Um item estrangeiro.",
    },
  ],
  follower: [
    {
      chooseItem: true,
      maximumValue: 100,
      description: "Um item recebido de seu mestre.",
    },
  ],
  wild: [
    { item: "Uma arma simples" },
    { item: "Pequeno animal de estimação (pássaro ou esquilo, por exemplo)" },
  ],
  soldier: [
    { item: "Uma arma marcial" },
    { item: "Uniforme militar" },
    { item: "Insígnia de seu exército" },
  ],
  "tavern-keeper": [
    {
      chooseOne: [
        "Rolo de macarrão",
        "Martelo de carne (estatísticas de uma clava)",
      ],
    },
    { item: "Panela" },
    { item: "Avental" },
    { item: "Caneca" },
    { item: "Pano sujo" },
  ],
  worker: [
    {
      chooseOne: [
        "Ferramenta pesada (estatísticas de uma maça)",
        "Ferramenta pesada (estatísticas de uma lança)",
      ],
    },
  ],
};

export const originStartingEquipment: Readonly<Record<string, OriginItem[]>> =
  Object.freeze({
    ...baseStartingEquipment,
    ...Object.fromEntries(specialOrigins.map(({ id, items }) => [id, items])),
  });
