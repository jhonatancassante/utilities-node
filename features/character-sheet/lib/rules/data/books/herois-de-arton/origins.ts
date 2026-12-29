import type {
  Origin,
  OriginItem,
} from "@/features/character-sheet/lib/rules/data/origins.ts";
import type { SpecialOrigin } from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.ts";

// Novas origens de Heróis de Arton (cap. 1, pp. 46–53). Como as origens
// regionais do Atlas de Arton, cada uma dá um benefício único (não há "escolha
// dois"), mais os itens iniciais; o formato é o mesmo (ver
// `atlas-de-arton/origins.ts`). O que o motor aplica fica em `effects`; o resto
// fica só no texto (`benefit`).
//
// Chaves de `effects` além das do Atlas:
//   loadCapacityBonus   n                 espaços extras de capacidade de carga
//   weaponDamageBonuses [{ damageTypes }] também filtram pelo tipo de dano
// Escolhas extras (`choice`): "skillAttribute" (Espião: perícia que usa
// Carisma) e "musicPower" (Menestrel: poder de Música de bardo).

export const MUSIC_POWER_OPTIONS = Object.freeze([
  { id: "music-fascinating-ballad", name: "Balada Fascinante" },
  { id: "music-frightening-song", name: "Canção Assustadora" },
  { id: "music-healing-melody", name: "Melodia Curativa" },
]);

const item = (name: string, quantity = 1): OriginItem =>
  quantity > 1 ? { item: name, quantity } : { item: name };

type OriginDefinition = Omit<
  Partial<Origin>,
  "id" | "source" | "name" | "sourcePage" | "regions"
>;

const origin = (
  id: string,
  name: string,
  sourcePage: number,
  definition: OriginDefinition,
): SpecialOrigin => ({
  id,
  source: SOURCE_HEROES_OF_ARTON,
  name,
  regional: true,
  special: true,
  regions: [],
  sourcePage,
  skills: [],
  items: [],
  ...definition,
  effects: { ...definition.effects },
});

export const heroesOrigins: readonly SpecialOrigin[] = Object.freeze([
  origin("bacharel", "Bacharel", 46, {
    skills: ["knowledge", "diplomacy", "nobility"],
    benefit:
      "Uma vez por cena, você pode usar Diplomacia para mudar atitude como uma ação livre.",
    items: [
      item("Tabardo com o símbolo de Khalmyr"),
      item("Coleção de livros a sua escolha"),
    ],
  }),
  origin("boticario", "Boticário", 47, {
    skills: ["medicine", "craft"],
    specializations: ["alchemist"],
    benefit:
      "Você pode fabricar poções de duas fórmulas de 1º círculo a sua escolha, como se tivesse o poder Alquimista Iniciado (Tormenta20, p. 68).",
    items: [
      item("Bálsamo restaurador"),
      item("Instrumentos de Ofício (alquimista)"),
      item("Maleta de medicamentos"),
    ],
  }),
  origin("cacador-de-ratos", "Caçador de Ratos", 47, {
    skills: ["stealth", "investigation", "survival"],
    benefit:
      "Você recebe +2 em testes de perícias contra criaturas de duas categorias de tamanho menor que a sua (mínimo Minúsculas).",
    items: [
      item("Clava"),
      item("Gato (parceiro perseguidor iniciante)"),
      { item: "Recompensa por sua última caçada", dice: "T$ 50" },
    ],
  }),
  origin("cao-de-briga", "Cão de Briga", 48, {
    benefit:
      "Na primeira vez a cada cena em que você faz a ação agredir, pode fazer um ataque extra.",
    items: [{ chooseOne: [item("Manoplas"), item("Uma arma marcial")] }],
  }),
  origin("carcereiro", "Carcereiro", 48, {
    effects: {
      skillBonuses: { deception: 2, stealth: 2, intimidation: 2 },
      resistances: { mental: 2 },
    },
    benefit:
      "Você recebe +2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação.",
    items: [
      item("Algemas"),
      item("Lampião"),
      item("Uma arma de até T$ 500 a sua escolha"),
    ],
  }),
  origin("carpinteiro-de-guilda", "Carpinteiro de Guilda", 48, {
    skills: ["craft"],
    specializations: ["artisan"],
    effects: { damageReductionByType: { cut: 2 } },
    benefit:
      "Você recebe redução de corte 2 e, em suas mãos, armas de corte ignoram 5 pontos de redução de dano.",
    items: [
      item("Instrumentos de Ofício (carpinteiro)"),
      item("Uma arma de corte a sua escolha"),
    ],
  }),
  origin("catador-da-catastrofe", "Catador da Catástrofe", 49, {
    skills: ["fortitude", "perception"],
    benefit:
      "No início de cada aventura, pode fazer um teste de Percepção (CD 15 + metade do seu nível). Se passar, encontra um tesouro correspondente a seu próprio ND, escolhido pelo mestre ou rolado nas colunas Dinheiro e Itens da Tabela 8-1 (Tormenta20, p. 328).",
    items: [item("Dois equipamentos de aventura de até T$ 150 cada")],
  }),
  origin("chef-hynne", "Chef Hynne", 49, {
    skills: ["craft"],
    specializations: ["cook"],
    benefit:
      "Quando prepara um prato especial, seu benefício dura mais 1 dia (se for um benefício com um uso diário, ele pode ser usado novamente nesse dia).",
    items: [
      item("Cutelo (mesmas estatísticas de uma foice)"),
      item("Instrumentos de cozinheiro aprimorados"),
    ],
  }),
  origin("cirurgiao-barbeiro", "Cirurgião-Barbeiro", 49, {
    skills: ["medicine", "craft"],
    specializations: ["barber"],
    benefit:
      "Você pode gastar uma ação completa e 2 PM para remover uma das seguintes condições de uma criatura adjacente: abalado, alquebrado, apavorado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo e surdo. Contudo, a criatura também perde 1d6 pontos de vida.",
    items: [
      item("Dente falso (p. 227)"),
      item("Instrumentos de barbeiro"),
      item("Maleta de medicamentos"),
    ],
  }),
  origin("citadino-abastado", "Citadino Abastado", 49, {
    skills: ["nobility", "craft"],
    specializations: CRAFT_OPTIONS.map(({ id }) => id),
    benefit:
      "Você é treinado em um Ofício a sua escolha. Se estiver em uma cidade grande (a critério do mestre), pode gastar tibares para aprender algum conhecimento local útil. O custo é T$ 10 x seu nível. Se fizer isso, escolha um poder de combate, de destino ou de uma de suas classes cujos pré-requisitos você cumpra (o mestre determina se um poder está disponível na cidade). Até o fim da aventura, ou até usar esta habilidade novamente, você pode usar o poder escolhido por uma cena.",
    items: [item("Uma arma, armadura, ferramenta ou vestuário de até T$ 500")],
  }),
  origin("cocheiro", "Cocheiro", 49, {
    skills: ["animalHandling", "piloting"],
    benefit:
      "Quando está conduzindo um veículo, você e o veículo recebem +2 na Defesa e em testes de resistência.",
    items: [{ chooseOne: [item("Cavalo"), item("Trobo")] }, item("Carroça")],
  }),
  origin("construtor", "Construtor", 49, {
    skills: ["fortitude", "craft"],
    specializations: ["masonry"],
    benefit:
      "Você sabe encontrar pontos fracos em construções e estruturas. Pode pagar 2 PM para que você ou um aliado em alcance curto ignore 5 pontos da redução de dano de uma criatura ou objeto em alcance curto por uma cena.",
    items: [
      {
        chooseOne: [
          item("Instrumentos de pedreiro"),
          item("Ferramenta pesada (estatísticas de uma maça)"),
          item("Ferramenta pesada (estatísticas de uma lança)"),
        ],
      },
    ],
  }),
  origin("contrabandista", "Contrabandista", 50, {
    skills: ["deception", "thievery"],
    effects: { loadCapacityBonus: 2 },
    benefit:
      "Você recebe +5 em testes de Ladinagem para ocultar itens em si mesmo ou em veículos. Além disso, sua capacidade de carga aumenta em 2 espaços.",
    items: [item("Uma arma de fogo, ou 10 doses de venenos, de até T$ 500")],
  }),
  origin("coureiro", "Coureiro", 50, {
    skills: ["fortitude", "craft"],
    specializations: ["leatherworker"],
    benefit:
      "Você pode gastar 10 minutos e T$ 10 para trabalhar em uma armadura de couro (incluindo couro batido, gibão de peles e brunea), aumentar a Defesa dela em +1 e reduzir sua penalidade de armadura em –2 por um dia.",
    items: [
      item("Faca de corte (como uma adaga, mas com dano de corte)"),
      item("Instrumentos de coureiro"),
      item("T$ 100 em itens alquímicos"),
    ],
  }),
  origin("escriba", "Escriba", 51, {
    skills: ["knowledge", "craft"],
    specializations: ["scribe"],
    benefit:
      "Você recebe o poder de bardo Lendas e Histórias (Tormenta20, p. 45). Se receber esse poder novamente, em seu lugar recebe um bônus de +5 ao rolar novamente um teste usando seu efeito.",
    items: [
      item("Instrumentos de escriba"),
      item("Organizador de pergaminhos"),
      item("Coleção de livros a sua escolha"),
    ],
  }),
  origin("espiao", "Espião", 51, {
    skills: ["deception", "thievery"],
    choice: "skillAttribute",
    benefit:
      "Escolha uma de suas perícias (exceto Luta ou Pontaria). Você pode usar Carisma como atributo-chave dessa perícia (em vez do atributo original).",
    items: [
      item("Estojo de disfarces"),
      item("Gazua"),
      item("Luneta"),
      item("Cosmético", 3),
    ],
  }),
  origin("ferreiro-militar", "Ferreiro Militar", 51, {
    skills: ["craft"],
    specializations: ["armorer"],
    effects: {
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["warhammer", "maul"],
          label: "martelos e marretas",
        },
      ],
    },
    benefit:
      "Você recebe +2 em rolagens de dano com martelos e marretas de qualquer tipo.",
    items: [item("Instrumentos de armeiro"), item("Martelo leve (p. 221)")],
  }),
  origin("freira", "Freira", 51, {
    skills: ["medicine"],
    benefit:
      "Quando faz um teste para ajudar, você pode gastar 1 PM para aumentar o bônus da ajuda em +1d4 e, quando usa um efeito de cura, pode gastar 1 PM para aumentar esse efeito em +1 dado do mesmo tipo.",
    items: [
      item("Maleta de medicamentos"),
      item("Manto eclesiástico"),
      item("Símbolo sagrado"),
    ],
  }),
  origin("goradista", "Goradista", 51, {
    skills: ["craft"],
    specializations: ["cook"],
    benefit:
      "Quando prepara um prato especial, pode gastar T$ 10 a mais para adicionar cobertura de gorad a ele. Além de seus benefícios normais, um prato especial com cobertura de gorad fornece 2 PM temporários por patamar do comensal.",
    items: [
      item("Instrumentos de cozinheiro"),
      item("T$ 36 em ingredientes para produzir gorad quente"),
    ],
  }),
  origin("insciente", "Insciente", 51, {
    skills: ["survival"],
    effects: { resistances: { magic: 5 } },
    benefit: "Você recebe resistência a magia +5.",
    items: [item("Uma arma simples ou ferramenta de até T$ 100")],
  }),
  origin("interrogador", "Interrogador", 51, {
    skills: ["intimidation", "investigation"],
    benefit:
      "Você recebe +1 na margem de ameaça contra criaturas feridas (PV abaixo do total), pois aprendeu a bater onde mais dói.",
    items: [item("Itens de T$ 100 que pertenciam a antigas vítimas")],
  }),
  origin("ladrao-de-tumulos", "Ladrão de Túmulos", 52, {
    skills: ["thievery", "survival"],
    effects: { damageReductionByType: { darkness: 5 } },
    benefit:
      "Você recebe +2 na Defesa e em testes de perícia contra mortos-vivos. Além disso, recebe redução de trevas 5 (ou, se for um morto-vivo, recupera +1 PV por dado de dano de trevas).",
    items: [item("Pá (mesmas estatísticas de uma lança)"), item("Pé de cabra")],
  }),
  origin("menestrel", "Menestrel", 52, {
    skills: ["performance"],
    choice: "musicPower",
    benefit:
      "Você recebe um poder de Música de bardo, escolhido entre Balada Fascinante, Canção Assustadora e Melodia Curativa.",
    items: [item("Um instrumento musical de até T$ 35 a sua escolha")],
  }),
  origin("mensageiro", "Mensageiro", 52, {
    effects: { movement: 3, resistances: { all: 2 } },
    benefit:
      "Você recebe +3m em seu deslocamento e +2 em testes de resistência.",
    items: [
      item("Cavalo com sela"),
      item("Mochila de aventureiro"),
      item("Traje de viajante"),
    ],
  }),
  origin("naufrago", "Náufrago", 53, {
    effects: { hitPoints: 5, additionalMana: 2 },
    benefit:
      "Você recebe +5 PV e +2 PM. Além disso, uma vez por cena pode gastar 2 PM para receber um dos seguintes benefícios até o fim da cena: treinamento em uma perícia; proficiência com uma arma, armadura ou escudo; usar uma ferramenta no lugar de outra.",
    items: [
      item("Arco curto"),
      item("Flecha", 20),
      item(
        "Bola (ou outro objeto simples) com uma cara pintada e nome de gente",
      ),
    ],
  }),
  origin("padeiro", "Padeiro", 53, {
    skills: ["craft"],
    specializations: ["cook"],
    effects: {
      weaponDamageBonuses: [
        {
          bonus: 1,
          damageTypes: ["bludgeoning"],
          label: "armas de impacto",
        },
      ],
    },
    benefit:
      "Sua profissão fortificou seus braços! Você recebe +1 em rolagens de dano com armas de impacto e pode substituir testes de Atletismo por testes de Ofício (cozinheiro).",
    items: [
      item("Instrumentos de Ofício (cozinheiro)"),
      item("Rolo de massa (mesmas estatísticas de uma clava)"),
    ],
  }),
  origin("pedinte", "Pedinte", 53, {
    effects: { skillBonuses: { deception: 2, stealth: 2 } },
    benefit:
      "Você é muito discreto, recebendo +2 em Enganação e Furtividade. Além disso, quando usa um alimento, preparado alquímico ou poção, pode rolar seu efeito duas vezes e usar o melhor resultado (se o efeito for aleatório), ou pode dividir o item com um aliado adjacente (ele também gasta a ação para consumi-lo e recebe o benefício normal, mas você gasta apenas um item).",
    items: [
      item("Andrajos"),
      item("Bálsamo restaurador"),
      item("Essência de mana"),
    ],
  }),
  origin("pescador", "Pescador", 53, {
    skills: ["craft", "survival"],
    specializations: ["fisher"],
    effects: { skillBonuses: { initiative: 2 } },
    benefit:
      "Você recebe +2 em Iniciativa e, sempre que prepara uma ação (Tormenta20, p. 234), recebe +2 em testes para executá-la.",
    items: [item("Bolsa cheia de minhocas"), item("Instrumentos de pescador")],
  }),
  origin("servo", "Servo", 53, {
    skills: ["diplomacy", "craft"],
    specializations: ["servant"],
    benefit:
      "Você recebe +2 em testes de Diplomacia e Enganação contra alvos que tenham status ou posição superior à sua (ou que acreditam ter), e pode substituir testes de Nobreza por testes de Ofício (serviçal).",
    items: [
      item("Balde e vassoura (mesmas estatísticas de um bordão)"),
      item("Tabardo de seu patrono"),
    ],
  }),
  origin("suporte-de-tropas", "Suporte de Tropas", 53, {
    benefit:
      "Sempre que você faz um teste para ajudar, o bônus que fornece aumenta em +2. Além disso, quando flanqueia um inimigo, o bônus que você e seus aliados recebem em testes de ataque aumenta para +4.",
    items: [
      item("Equipamento de viagem"),
      item("Instrumentos de ofício"),
      item("Maleta de medicamentos"),
    ],
  }),
]);
