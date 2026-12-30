import type { Enchantment, EnchantmentEffects } from "./enchantments.ts";
import { SOURCE_BASE_BOOK } from "./sources.ts";

type EnchantmentExtras = Pick<
  Enchantment,
  "counts" | "prerequisite" | "pieceEffects"
>;
type WeaponEnchantmentRow = [
  id: string,
  name: string,
  sourcePage: number,
  description: string,
  effects?: EnchantmentEffects,
  extra?: EnchantmentExtras,
];
type ArmorEnchantmentRow = [
  id: string,
  name: string,
  appliesTo: Enchantment["appliesTo"],
  description: string,
  effects?: EnchantmentEffects,
  extra?: EnchantmentExtras,
];

// Encantos de itens mágicos do Livro Base (Capítulo 8, pp. 335–339).
// `appliesTo`: weapon, armor-shield, shield (só escudos) ou armor-shield-armor
// quando há versão distinta por peça. `slots` conta quantos encantos o efeito
// ocupa no item (`counts: 2` para Energética, Lancinante, Magnífica e Guardião).
// `effects` guarda só o que altera a ficha; o restante fica no texto.
// `pieceEffects` separa o valor de escudos e armaduras quando difere.
const weaponEnchantments: Enchantment[] = (
  [
    [
      "ameacadora",
      "Ameaçadora",
      335,
      "A margem de ameaça da arma duplica (espada longa: 17). Efeitos que duplicam a margem são aplicados antes dos que a aumentam.",
    ],
    [
      "anticriatura",
      "Anticriatura",
      335,
      "Letal contra um tipo de criatura (ou raça de humanoides). Uma vez por rodada, ao atacar uma criatura desse tipo, 2 PM: se acertar, +4d8 de dano.",
    ],
    [
      "arremesso",
      "Arremesso",
      335,
      "A arma pode ser arremessada em alcance curto (ou tem o alcance aumentado em uma categoria) e volta voando para você; pegá-la é uma reação.",
    ],
    [
      "assassina",
      "Assassina",
      335,
      "Os dados de dano extra do ataque furtivo passam a d8. Ao fazer um Ataque Furtivo, 2 PM para rolar novamente resultados 1 nesses dados.",
    ],
    [
      "cacadora",
      "Caçadora",
      335,
      "A arma persegue o alvo, anulando penalidades por camuflagem leve e total e por cobertura leve; em armas de ataque à distância, o alcance aumenta em uma categoria.",
    ],
    [
      "congelante",
      "Congelante",
      335,
      "+1d6 de dano de frio. Uma vez por rodada, ao atacar, 2 PM: se acertar, a vítima fica enredada por uma rodada.",
    ],
    [
      "conjuradora",
      "Conjuradora",
      335,
      "Um conjurador pode guardar na arma uma magia de alvo criatura ou de área; ao acertar, você a descarrega como ação livre e sem custo, tendo como alvo ou origem o ponto atingido.",
    ],
    [
      "corrosiva",
      "Corrosiva",
      335,
      "+1d6 de dano de ácido. Uma vez por rodada, ao atacar, 2 PM: se acertar, a vítima sofre 4d4 de dano de ácido na próxima rodada.",
    ],
    [
      "dancarina",
      "Dançarina",
      335,
      "Ação de movimento e 1 PM: a arma flutua e ataca uma criatura em alcance curto com as mesmas estatísticas. Duração sustentada.",
    ],
    [
      "defensora",
      "Defensora",
      335,
      "A arma aparta ataques contra você: +2 na Defesa.",
      { defenseBonus: 2 },
    ],
    [
      "destruidora",
      "Destruidora",
      335,
      "Contra construtos e objetos (manobra quebrar): +2 no teste de ataque e +2d8 de dano.",
    ],
    [
      "dilacerante",
      "Dilacerante",
      335,
      "Em acertos críticos, +10 pontos de dano.",
    ],
    [
      "drenante",
      "Drenante",
      335,
      "Em acerto crítico contra criatura viva, ela fica fraca e você ganha 2d10 PV temporários.",
    ],
    [
      "eletrica",
      "Elétrica",
      335,
      "+1d6 de dano de eletricidade. Uma vez por rodada, ao atacar, 2 PM: se acertar, um raio atinge outra criatura em alcance curto (3d8 de eletricidade).",
    ],
    [
      "energetica",
      "Energética",
      335,
      "Parte perigosa transformada em magia pura: +4 em testes de ataque, ignora 20 pontos de redução de dano, converte o dano em essência e emana luz de tocha. Pré-requisito: formidável.",
      { attackBonus: 4 },
      { counts: 2, prerequisite: "formidavel" },
    ],
    [
      "excruciante",
      "Excruciante",
      335,
      "Criatura viva atingida fica fraca; se já estiver fraca, fica debilitada (limite desta arma).",
    ],
    [
      "flamejante",
      "Flamejante",
      335,
      "+1d6 de dano de fogo. Uma vez por rodada, ao atacar, 2 PM: em vez do ataque, dispara bola de fogo em alcance médio (6d6; Reflexos reduz à metade).",
    ],
    [
      "formidavel",
      "Formidável",
      336,
      "Golpes precisos: +2 em testes de ataque e rolagens de dano.",
      { attackBonus: 2, damageBonus: 2 },
    ],
    [
      "lancinante",
      "Lancinante",
      336,
      "Em acerto crítico, +10 de dano ou multiplica também os bônus numéricos, à escolha; substitui o efeito de dilacerante. Pré-requisito: dilacerante.",
      {},
      { counts: 2, prerequisite: "dilacerante" },
    ],
    [
      "magnifica",
      "Magnífica",
      336,
      "Golpes perfeitos: +4 em testes de ataque e rolagens de dano. Pré-requisito: formidável.",
      { attackBonus: 4, damageBonus: 4 },
      { counts: 2, prerequisite: "formidavel" },
    ],
    [
      "piedosa",
      "Piedosa",
      337,
      "+1d8 de dano, mas todo o dano é não letal. 1 PM para desativar e ativar o encanto.",
    ],
    [
      "profana",
      "Profana",
      337,
      "+2d8 de dano contra devotos de deuses que canalizam apenas energia positiva e criaturas bondosas.",
    ],
    [
      "sagrada",
      "Sagrada",
      337,
      "+2d8 de dano contra devotos de deuses que canalizam apenas energia negativa e criaturas malignas.",
    ],
    [
      "sanguinaria",
      "Sanguinária",
      337,
      "Criatura viva atingida fica sangrando; o sangramento da arma é cumulativo.",
    ],
    [
      "trovejante",
      "Trovejante",
      337,
      "Em acerto crítico, a vítima fica atordoada por uma rodada (uma vez por cena; Fortitude evita).",
    ],
    [
      "tumular",
      "Tumular",
      337,
      "+1d8 de dano de trevas. Uma vez por rodada, ao atacar, 2 PM: o bônus sobe para +2d8, mas você perde 1d8 PV.",
    ],
    [
      "veloz",
      "Veloz",
      337,
      "Você recebe Ataque Extra do guerreiro, só com esta arma; se já o possui, o custo para usá-lo com ela diminui em –1 PM.",
    ],
    [
      "venenosa",
      "Venenosa",
      337,
      "Uma vez por rodada, ao atacar, 2 PM: se acertar, a vítima fica envenenada (1d12 de perda de PV por rodada durante 3 rodadas).",
    ],
  ] satisfies WeaponEnchantmentRow[]
).map(
  ([
    id,
    name,
    sourcePage,
    description,
    effects = {},
    extra = {},
  ]: WeaponEnchantmentRow) => ({
    id,
    name,
    source: SOURCE_BASE_BOOK,
    sourcePage,
    appliesTo: "weapon",
    description,
    effects,
    ...extra,
  }),
);

const armorEnchantments: Enchantment[] = (
  [
    [
      "abascanto",
      "Abascanto",
      "armor-shield",
      "Resistência a magia +5.",
      { magicResistance: 5 },
    ],
    [
      "abencoado",
      "Abençoado",
      "armor-shield",
      "Redução de trevas 10 e +5 em testes de resistência contra efeitos de necromancia.",
      { damageReductionByType: { darkness: 10 } },
    ],
    [
      "acrobatico",
      "Acrobático",
      "armor-shield",
      "+5 em Acrobacia e ignora a penalidade de armadura do item nessa perícia.",
      { skillBonuses: { acrobatics: 5 }, ignoreArmorPenalty: ["acrobatics"] },
    ],
    [
      "alado",
      "Alado",
      "armor-shield",
      "2 PM: asas emergem de suas costas, com deslocamento de voo 12m (sustentada).",
    ],
    [
      "animado",
      "Animado",
      "shield",
      "Ação de movimento e 1 PM: o escudo flutua ao seu redor até o fim da cena, dando o mesmo bônus de Defesa e deixando as duas mãos livres.",
    ],
    [
      "assustador",
      "Assustador",
      "armor-shield",
      "Ação de movimento e 2 PM: onda de medo; inimigos em alcance curto passam em Vontade (CD Car) ou ficam abalados até o fim da cena.",
    ],
    [
      "caustica",
      "Cáustica",
      "armor-shield",
      "Redução de ácido 10. Ação de movimento e 2 PM: o item goteja ácido e seus ataques causam +1d4 de dano de ácido até o fim da cena.",
      { damageReductionByType: { acid: 10 } },
    ],
    [
      "defensor",
      "Defensor",
      "armor-shield",
      "O item desvia golpes: o bônus na Defesa do item aumenta em +2.",
      { defenseBonus: 2 },
    ],
    [
      "escorregadio",
      "Escorregadio",
      "armor-shield",
      "+10 em testes de Acrobacia para escapar e em manobras contra agarrar.",
    ],
    [
      "esmagador",
      "Esmagador",
      "shield",
      "O escudo fornece +2 em ataques e dano e tem o dano aumentado em um passo.",
    ],
    [
      "fantasmagorico",
      "Fantasmagórico",
      "armor-shield",
      "Você pode lançar a magia Manto de Sombras.",
    ],
    [
      "fortificado",
      "Fortificado",
      "armor-shield",
      "Chance de ignorar o dano extra de acertos críticos e ataques furtivos: 25% (escudos) ou 50% (armaduras).",
      {},
      {
        pieceEffects: {
          shield: { ignoreExtraDamageChance: 25 },
          armor: { ignoreExtraDamageChance: 50 },
        },
      },
    ],
    [
      "gelido",
      "Gélido",
      "armor-shield",
      "Redução de frio 10. Ação de movimento e 2 PM: cobre-se de gelo até o fim da cena e recebe 10 PV temporários.",
      { damageReductionByType: { cold: 10 } },
    ],
    [
      "guardiao",
      "Guardião",
      "armor-shield",
      "Campo de força que desvia ataques: o bônus na Defesa do item aumenta em +4. Pré-requisito: defensor.",
      { defenseBonus: 4 },
      { counts: 2, prerequisite: "defensor" },
    ],
    [
      "hipnotico",
      "Hipnótico",
      "armor-shield",
      "Ação padrão e 3 PM: luzes coloridas; inimigos em alcance curto passam em Vontade (CD Car) ou ficam fascinados por 1d6 rodadas.",
    ],
    [
      "ilusorio",
      "Ilusório",
      "armor-shield",
      "Ação de movimento e 1 PM: o item adquire a aparência de uma roupa comum, mantendo suas propriedades.",
    ],
    [
      "incandescente",
      "Incandescente",
      "armor-shield",
      "Redução de fogo 10. Ação de movimento e 2 PM: labaredas até o fim da cena; no início de cada turno, 1d6 de fogo em criaturas adjacentes.",
      { damageReductionByType: { fire: 10 } },
    ],
    [
      "invulneravel",
      "Invulnerável",
      "armor-shield",
      "Redução de dano 2 (escudos) ou 5 (armaduras).",
      {},
      {
        pieceEffects: {
          shield: { damageReduction: 2 },
          armor: { damageReduction: 5 },
        },
      },
    ],
    [
      "opaco",
      "Opaco",
      "armor-shield",
      "Redução de ácido, eletricidade, fogo e frio 10.",
      {
        damageReductionByType: {
          acid: 10,
          electricity: 10,
          fire: 10,
          cold: 10,
        },
      },
    ],
    [
      "protetor",
      "Protetor",
      "armor-shield",
      "+2 em testes de resistência.",
      { skillBonuses: { fortitude: 2, reflexes: 2, will: 2 } },
    ],
    [
      "refletor",
      "Refletor",
      "armor-shield",
      "Uma vez por rodada, ao ser alvo de uma magia, gaste PM igual ao custo dela para refleti-la ao conjurador; você toma as decisões exigidas.",
    ],
    [
      "relampejante",
      "Relampejante",
      "armor-shield",
      "Redução de eletricidade 10. Ação de movimento e 2 PM: arcos voltaicos até o fim da cena; quem o ataca em corpo a corpo sofre 2d6 de eletricidade.",
      { damageReductionByType: { electricity: 10 } },
    ],
    [
      "reluzente",
      "Reluzente",
      "armor-shield",
      "Ação de movimento e 2 PM: clarão de luz; inimigos em alcance curto passam em Reflexos (CD Car) ou ficam cegos por uma rodada.",
    ],
    [
      "sombrio",
      "Sombrio",
      "armor-shield",
      "+5 em Furtividade e ignora a penalidade de armadura do item nessa perícia.",
      { skillBonuses: { stealth: 5 }, ignoreArmorPenalty: ["stealth"] },
    ],
    [
      "zeloso",
      "Zeloso",
      "armor-shield",
      "Uma vez por rodada, se um aliado adjacente for alvo de um ataque, 1 PM para se tornar o alvo, que é resolvido normalmente.",
    ],
  ] satisfies ArmorEnchantmentRow[]
).map(
  ([
    id,
    name,
    appliesTo,
    description,
    effects = {},
    extra = {},
  ]: ArmorEnchantmentRow) => ({
    id,
    name,
    source: SOURCE_BASE_BOOK,
    sourcePage: 338,
    appliesTo,
    description,
    effects,
    ...extra,
  }),
);

export const baseEnchantments: readonly Enchantment[] = Object.freeze([
  ...weaponEnchantments,
  ...armorEnchantments,
]);
