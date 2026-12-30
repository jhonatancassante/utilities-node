import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";
import { heroesGeneralPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/general-powers/index.ts";

export type Power = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage?: number;
  category: string;
  description: string;
  requirements?: Requirement;
  repeatable?: boolean;
};

const entries: [
  id: string,
  name: string,
  category: string,
  requirements?: Requirement,
][] = [
  [
    "acuidade-com-arma",
    "Acuidade com Arma",
    "combat",
    { attribute: "dexterity", minimum: 1 },
  ],
  [
    "arma-secundaria-grande",
    "Arma Secundária Grande",
    "combat",
    { power: "estilo-de-duas-armas" },
  ],
  [
    "arremesso-potente",
    "Arremesso Potente",
    "combat",
    {
      all: [
        { attribute: "strength", minimum: 1 },
        { power: "estilo-de-arremesso" },
      ],
    },
  ],
  [
    "arremesso-multiplo",
    "Arremesso Múltiplo",
    "combat",
    {
      all: [
        { attribute: "dexterity", minimum: 1 },
        { power: "estilo-de-arremesso" },
      ],
    },
  ],
  [
    "ataque-com-escudo",
    "Ataque com Escudo",
    "combat",
    { power: "estilo-de-arma-e-escudo" },
  ],
  [
    "ataque-pesado",
    "Ataque Pesado",
    "combat",
    { power: "estilo-de-duas-maos" },
  ],
  [
    "ataque-poderoso",
    "Ataque Poderoso",
    "combat",
    { attribute: "strength", minimum: 1 },
  ],
  [
    "ataque-preciso",
    "Ataque Preciso",
    "combat",
    { power: "estilo-de-uma-arma" },
  ],
  [
    "bloqueio-com-escudo",
    "Bloqueio com Escudo",
    "combat",
    { power: "estilo-de-arma-e-escudo" },
  ],
  ["carga-de-cavalaria", "Carga de Cavalaria", "combat", { power: "ginete" }],
  [
    "combate-defensivo",
    "Combate Defensivo",
    "combat",
    { attribute: "intelligence", minimum: 1 },
  ],
  [
    "derrubar-aprimorado",
    "Derrubar Aprimorado",
    "combat",
    { power: "combate-defensivo" },
  ],
  [
    "desarmar-aprimorado",
    "Desarmar Aprimorado",
    "combat",
    { power: "combate-defensivo" },
  ],
  [
    "disparo-preciso",
    "Disparo Preciso",
    "combat",
    { any: [{ power: "estilo-de-disparo" }, { power: "estilo-de-arremesso" }] },
  ],
  [
    "disparo-rapido",
    "Disparo Rápido",
    "combat",
    {
      all: [
        { attribute: "dexterity", minimum: 1 },
        { power: "estilo-de-disparo" },
      ],
    },
  ],
  [
    "empunhadura-poderosa",
    "Empunhadura Poderosa",
    "combat",
    { attribute: "strength", minimum: 3 },
  ],
  ["encouracado", "Encouraçado", "combat", { proficiency: "heavy-armor" }],
  ["esquiva", "Esquiva", "combat", { attribute: "dexterity", minimum: 1 }],
  ["estilo-desarmado", "Estilo Desarmado", "combat", { trainedSkill: "fight" }],
  [
    "estilo-de-arma-e-escudo",
    "Estilo de Arma e Escudo",
    "combat",
    { all: [{ trainedSkill: "fight" }, { proficiency: "shields" }] },
  ],
  [
    "estilo-de-arma-longa",
    "Estilo de Arma Longa",
    "combat",
    { all: [{ attribute: "strength", minimum: 1 }, { trainedSkill: "fight" }] },
  ],
  [
    "estilo-de-arremesso",
    "Estilo de Arremesso",
    "combat",
    { trainedSkill: "aim" },
  ],
  ["estilo-de-disparo", "Estilo de Disparo", "combat", { trainedSkill: "aim" }],
  [
    "estilo-de-duas-armas",
    "Estilo de Duas Armas",
    "combat",
    {
      all: [{ attribute: "dexterity", minimum: 2 }, { trainedSkill: "fight" }],
    },
  ],
  [
    "estilo-de-duas-maos",
    "Estilo de Duas Mãos",
    "combat",
    { all: [{ attribute: "strength", minimum: 2 }, { trainedSkill: "fight" }] },
  ],
  [
    "estilo-de-uma-arma",
    "Estilo de Uma Arma",
    "combat",
    { trainedSkill: "fight" },
  ],
  [
    "finta-aprimorada",
    "Finta Aprimorada",
    "combat",
    { trainedSkill: "deception" },
  ],
  ["foco-em-arma", "Foco em Arma", "combat", { proficiency: "chosen-weapon" }],
  ["ginete", "Ginete", "combat", { trainedSkill: "ride" }],
  [
    "inexpugnavel",
    "Inexpugnável",
    "combat",
    { all: [{ power: "encouracado" }, { minLevel: 6 }] },
  ],
  [
    "fanatico",
    "Fanático",
    "combat",
    { all: [{ power: "encouracado" }, { minLevel: 12 }] },
  ],
  [
    "mira-apurada",
    "Mira Apurada",
    "combat",
    {
      all: [{ attribute: "wisdom", minimum: 1 }, { power: "disparo-preciso" }],
    },
  ],
  ["piqueiro", "Piqueiro", "combat", { power: "estilo-de-arma-longa" }],
  [
    "presenca-aterradora",
    "Presença Aterradora",
    "combat",
    { trainedSkill: "intimidation" },
  ],
  ["proficiencia", "Proficiência", "combat", {}],
  [
    "quebrar-aprimorado",
    "Quebrar Aprimorado",
    "combat",
    { power: "ataque-poderoso" },
  ],
  [
    "reflexos-de-combate",
    "Reflexos de Combate",
    "combat",
    { attribute: "dexterity", minimum: 1 },
  ],
  ["saque-rapido", "Saque Rápido", "combat", { trainedSkill: "initiative" }],
  ["trespassar", "Trespassar", "combat", { power: "ataque-poderoso" }],
  [
    "vitalidade",
    "Vitalidade",
    "combat",
    { attribute: "constitution", minimum: 1 },
  ],
  [
    "acrobatico",
    "Acrobático",
    "destiny",
    { attribute: "dexterity", minimum: 2 },
  ],
  ["ao-sabor-do-destino", "Ao Sabor do Destino", "destiny", { minLevel: 6 }],
  [
    "aparencia-inofensiva",
    "Aparência Inofensiva",
    "destiny",
    { attribute: "charisma", minimum: 1 },
  ],
  ["atletico", "Atlético", "destiny", { attribute: "strength", minimum: 2 }],
  ["atraente", "Atraente", "destiny", { attribute: "charisma", minimum: 1 }],
  ["comandar", "Comandar", "destiny", { attribute: "charisma", minimum: 1 }],
  [
    "costas-largas",
    "Costas Largas",
    "destiny",
    {
      all: [
        { attribute: "constitution", minimum: 1 },
        { attribute: "strength", minimum: 1 },
      ],
    },
  ],
  [
    "foco-em-pericia",
    "Foco em Perícia",
    "destiny",
    { trainedSkill: "chosen-skill" },
  ],
  [
    "inventario-organizado",
    "Inventário Organizado",
    "destiny",
    { attribute: "intelligence", minimum: 1 },
  ],
  [
    "investigador",
    "Investigador",
    "destiny",
    { attribute: "intelligence", minimum: 1 },
  ],
  ["lobo-solitario", "Lobo Solitário", "destiny", {}],
  [
    "medicina",
    "Medicina",
    "destiny",
    {
      all: [{ attribute: "wisdom", minimum: 1 }, { trainedSkill: "medicine" }],
    },
  ],
  [
    "parceiro",
    "Parceiro",
    "destiny",
    {
      all: [
        { minLevel: 5 },
        {
          any: [
            { trainedSkill: "animalHandling" },
            { trainedSkill: "diplomacy" },
          ],
        },
      ],
    },
  ],
  [
    "sentidos-agucados",
    "Sentidos Aguçados",
    "destiny",
    {
      all: [
        { attribute: "wisdom", minimum: 1 },
        { trainedSkill: "perception" },
      ],
    },
  ],
  ["sortudo", "Sortudo", "destiny", {}],
  ["surto-heroico", "Surto Heroico", "destiny", {}],
  ["torcida", "Torcida", "destiny", { attribute: "charisma", minimum: 1 }],
  ["treinamento-em-pericia", "Treinamento em Perícia", "destiny", {}],
  ["veneficio", "Venefício", "destiny", { trainedSkill: "craft-alchemist" }],
  [
    "vontade-de-ferro",
    "Vontade de Ferro",
    "destiny",
    { attribute: "wisdom", minimum: 1 },
  ],
  [
    "celebrar-ritual",
    "Celebrar Ritual",
    "magic",
    {
      all: [
        { minLevel: 8 },
        { classFeature: "spellcasting" },
        { any: [{ trainedSkill: "mysticism" }, { trainedSkill: "religion" }] },
      ],
    },
  ],
  [
    "escrever-pergaminho",
    "Escrever Pergaminho",
    "magic",
    {
      all: [{ trainedSkill: "craft-scribe" }, { classFeature: "spellcasting" }],
    },
  ],
  ["foco-em-magia", "Foco em Magia", "magic", { classFeature: "spellcasting" }],
  ["magia-acelerada", "Magia Acelerada", "magic", { spellCircle: 2 }],
  [
    "magia-ampliada",
    "Magia Ampliada",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "magia-discreta",
    "Magia Discreta",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "magia-ilimitada",
    "Magia Ilimitada",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "preparar-pocao",
    "Preparar Poção",
    "magic",
    {
      all: [
        { trainedSkill: "craft-alchemist" },
        { classFeature: "spellcasting" },
      ],
    },
  ],
];

// Exceções expressas no livro v1.3: cada repetição exige uma escolha diferente.
const repeatablePowerIds = new Set([
  "foco-em-arma",
  "foco-em-pericia",
  "foco-em-magia",
  "proficiencia",
  "treinamento-em-pericia",
]);

const powerDescriptions: Record<string, string> = {
  "acuidade-com-arma":
    "Ao atacar com arma corpo a corpo leve ou arma de arremesso, permite usar Destreza no lugar de Força tanto no teste de ataque quanto no dano.",
  "arma-secundaria-grande":
    "Permite empunhar duas armas de uma mão usando Estilo de Duas Armas.",
  "arremesso-potente":
    "Com armas de arremesso, permite usar Força no lugar de Destreza nos testes de ataque. Também permite aplicar Ataque Poderoso a esses ataques.",
  "arremesso-multiplo":
    "Uma vez por rodada, ao atacar com uma arma de arremesso, permite gastar 1 PM para realizar outro ataque contra o mesmo alvo, usando uma segunda arma.",
  "ataque-com-escudo":
    "Uma vez por rodada, ao realizar a ação agredir enquanto empunha um escudo, permite gastar 1 PM para fazer um ataque corpo a corpo adicional com ele, sem perder seu bônus de Defesa.",
  "ataque-pesado":
    "Ao fazer um ataque corpo a corpo com arma de duas mãos, você pode pagar 1 PM. Se acertar, além do dano, faz uma manobra derrubar ou empurrar contra o alvo como ação livre, usando o resultado do ataque como teste da manobra.",
  "ataque-poderoso":
    "Em um ataque corpo a corpo, permite aceitar –2 no teste de ataque para receber +5 na rolagem de dano.",
  "ataque-preciso":
    "Com uma arma corpo a corpo em uma das mãos e a outra livre, concede +2 na margem de ameaça e +1 no multiplicador de crítico dessa arma.",
  "bloqueio-com-escudo":
    "Quando sofre dano enquanto usa escudo, permite gastar 1 PM para reduzir o dano pelo valor do bônus de Defesa fornecido pelo escudo contra aquele dano.",
  "carga-de-cavalaria":
    "Durante uma investida montada, acrescenta 2d8 ao dano e permite continuar o deslocamento após o ataque, desde que siga em linha reta e não ultrapasse o dobro do deslocamento.",
  "combate-defensivo":
    "Ao realizar a ação agredir, permite trocar precisão por proteção: sofre –2 nos testes de ataque e recebe +5 na Defesa até seu próximo turno.",
  "derrubar-aprimorado":
    "Concede +2 nos testes de ataque para derrubar. Quando derruba uma criatura, permite gastar 1 PM para fazer um ataque adicional contra ela.",
  "desarmar-aprimorado":
    "Concede +2 nos testes de ataque para desarmar. Ao desarmar uma criatura, permite gastar 1 PM para arremessar a arma dela para longe. Para determinar onde ela cai, role 1d8 para a direção (1 diretamente à sua frente, 2 à frente e à direita, e assim por diante) e 1d6 para a distância, medida em quadrados de 1,5 m a partir da criatura desarmada.",
  "disparo-preciso":
    "Permite fazer ataques à distância contra oponentes envolvidos em combate corpo a corpo sem a penalidade habitual de –5 no teste de ataque.",
  "disparo-rapido":
    "Com uma arma de disparo que possa ser recarregada como ação livre, ao usar uma ação completa para agredir permite fazer um ataque adicional; todos os ataques sofrem –2 até seu próximo turno.",
  "empunhadura-poderosa":
    "Ao usar uma arma feita para uma categoria de tamanho maior que a sua, reduz para –2 a penalidade nos testes de ataque que normalmente seria –5.",
  encouracado:
    "Enquanto usa armadura pesada, concede +2 na Defesa. Esse bônus aumenta em mais +2 para cada outro poder que tenha Encouraçado como pré-requisito.",
  esquiva: "Concede +2 na Defesa e nos testes de Reflexos.",
  "estilo-desarmado":
    "Seus ataques desarmados passam a causar 1d6 pontos de dano e podem causar dano letal ou não letal sem penalidade.",
  "estilo-de-arma-e-escudo":
    "Enquanto usa um escudo, aumenta em +2 o bônus de Defesa fornecido por ele.",
  "estilo-de-arma-longa":
    "Concede +2 nos testes de ataque com armas alongadas e permite atacar criaturas adjacentes com elas.",
  "estilo-de-arremesso":
    "Permite sacar armas de arremesso como ação livre e concede +2 nas rolagens de dano com elas. Com Saque Rápido, também concede +2 nos testes de ataque.",
  "estilo-de-disparo":
    "Ao usar uma arma de disparo, permite somar Destreza às rolagens de dano.",
  "estilo-de-duas-armas":
    "Ao agredir empunhando duas armas, sendo pelo menos uma leve, permite atacar uma vez com cada arma. Ao fazê-lo, sofre –2 nos testes de ataque até seu próximo turno; Ambidestria elimina essa penalidade.",
  "estilo-de-duas-maos":
    "Ao usar uma arma corpo a corpo com as duas mãos, concede +5 nas rolagens de dano. Não funciona com armas leves.",
  "estilo-de-uma-arma":
    "Com uma arma corpo a corpo em uma das mãos e a outra vazia, concede +2 na Defesa e nos testes de ataque com essa arma, exceto ataques desarmados.",
  "finta-aprimorada":
    "Concede +2 nos testes de Enganação para fintar e permite realizar a finta como ação de movimento.",
  "foco-em-arma":
    "Escolha uma arma com a qual seja proficiente: você recebe +2 nos testes de ataque com ela. Este poder pode ser escolhido novamente para armas diferentes.",
  ginete:
    "Você passa automaticamente nos testes de Cavalgar para não cair da montaria ao sofrer dano e não sofre penalidades para atacar à distância ou lançar magias enquanto montado.",
  inexpugnavel:
    "Enquanto usa armadura pesada, concede +2 em todos os testes de resistência.",
  fanatico: "Seu deslocamento não é reduzido pelo uso de armaduras pesadas.",
  "mira-apurada":
    "Ao usar a ação mirar, concede +2 nos testes de ataque à distância e na margem de ameaça desses ataques até o fim do turno.",
  piqueiro:
    "Uma vez por rodada, quando um inimigo entra voluntariamente no alcance corpo a corpo de sua arma alongada, permite gastar 1 PM para atacá-lo. Se ele tiver se aproximado com uma investida, o ataque causa dois dados extras de dano do mesmo tipo.",
  "presenca-aterradora":
    "Permite gastar uma ação padrão e 1 PM para assustar as criaturas escolhidas em alcance curto, seguindo as regras de Intimidação.",
  proficiencia:
    "Escolha uma categoria entre armas marciais, armas de fogo, armaduras pesadas ou escudos para receber a proficiência correspondente. Quem já é proficiente em armas marciais também pode escolher armas exóticas. Você pode escolher este poder novamente para proficiências diferentes.",
  "quebrar-aprimorado":
    "Concede +2 nos testes de ataque para quebrar. Ao reduzir os pontos de vida de uma arma a 0 ou menos, permite gastar 1 PM para atacar o usuário dela novamente, repetindo os valores do ataque e do dano, mas rolando os dados outra vez.",
  "reflexos-de-combate":
    "Concede uma ação de movimento adicional no primeiro turno de cada combate.",
  "saque-rapido":
    "Concede +2 em Iniciativa e permite sacar ou guardar itens como ação livre. Também reduz em uma categoria o tempo de recarga de armas de disparo.",
  trespassar:
    "Quando um ataque corpo a corpo reduz os PV do alvo a 0 ou menos, permite gastar 1 PM para fazer um ataque adicional contra outra criatura ao alcance.",
  vitalidade:
    "Concede +1 PV por nível de personagem e +2 nos testes de Fortitude.",
  acrobatico:
    "Permite usar Destreza no lugar de Força em testes de Atletismo. Terreno difícil deixa de reduzir seu deslocamento ou impedir que você faça investidas.",
  "ao-sabor-do-destino":
    "Ao abrir mão de usar voluntariamente itens mágicos (poções são exceção), recebe benefícios conforme o nível: 6º, +2 em uma perícia; 7º, +1 na Defesa; 8º, +1 nas rolagens de dano; 9º, +1 em um atributo; 11º, +2 em uma perícia; 12º, +2 na Defesa; 13º, +2 nas rolagens de dano; 14º, +1 em um atributo; 16º, +2 em uma perícia; 17º, +3 na Defesa; 18º, +3 nas rolagens de dano; 19º, +1 em um atributo. Os bônus não se acumulam: a cada benefício de atributo ou perícia, escolha uma característica diferente. Se usar voluntariamente qualquer outro item mágico, perde os benefícios até o fim da aventura. Você ainda pode lançar magias, receber magias benéficas e aproveitar itens usados por outras pessoas.",
  "aparencia-inofensiva":
    "A primeira criatura inteligente (Inteligência –3 ou maior) que atacar você em uma cena deve fazer um teste de Vontade contra CD baseada em seu Carisma. Se falhar, perde sua ação. Este poder só funciona uma vez por cena; independentemente do resultado, a criatura poderá atacá-lo nas rodadas seguintes.",
  atletico: "Concede +2 em Atletismo e aumenta seu deslocamento em 3 metros.",
  atraente:
    "Concede +2 nos testes de perícias baseadas em Carisma contra criaturas que possam sentir atração física por você.",
  comandar:
    "Como ação de movimento e gastando 1 PM, permite dar ordens a aliados em alcance médio; eles recebem +1 nos testes de perícia até o fim da cena.",
  "costas-largas":
    "Aumenta em 5 espaços seu limite de carga e permite receber o benefício de mais um item vestido.",
  "foco-em-pericia":
    "Escolha uma perícia treinada. Ao testá-la, você pode gastar 1 PM para rolar dois dados e usar o melhor resultado. Não se aplica a Luta ou Pontaria; pode ser escolhido para perícias diferentes.",
  "inventario-organizado":
    "Soma sua Inteligência ao limite de espaços que pode carregar. Itens muito leves ou pequenos que normalmente ocupam meio espaço passam a ocupar um quarto de espaço para você.",
  investigador:
    "Concede +2 em Investigação e permite somar Inteligência aos testes de Intuição.",
  "lobo-solitario":
    "Enquanto não houver aliados em alcance curto, concede +1 nos testes de perícia e na Defesa. Você também não sofre a penalidade por usar Cura em si mesmo.",
  medicina:
    "Uma vez por dia por criatura, permite gastar uma ação completa e fazer um teste de Cura contra CD 15 para restaurar 1d6 PV, mais 1d6 para cada 5 pontos que o resultado superar a CD.",
  parceiro:
    "Você recebe um parceiro animal ou humanoide iniciante, de um tipo à sua escolha, que o acompanha em aventuras, obedece às suas ordens e se arrisca para ajudá-lo. Escolha seus detalhes, como nome, aparência e personalidade. Se for maltratado, pode deixar de segui-lo, a critério do mestre. Se perder o parceiro, recebe outro no início da próxima aventura.",
  "sentidos-agucados":
    "Concede +2 em Percepção, impede que você fique desprevenido contra inimigos que não possa perceber e permite repetir a rolagem da chance de falha quando um ataque erra por camuflagem.",
  sortudo: "Ao fazer um teste, permite gastar 3 PM para rolá-lo novamente.",
  "surto-heroico":
    "Uma vez por rodada, permite gastar 5 PM para realizar uma ação padrão ou de movimento adicional.",
  torcida:
    "Quando conta com criaturas inteligentes em alcance médio torcendo por você, recebe +2 nos testes de perícia e na Defesa.",
  "treinamento-em-pericia":
    "Você se torna treinado em uma perícia à sua escolha. Pode escolher este poder novamente para perícias diferentes.",
  veneficio:
    "Ao usar venenos, você não corre o risco de se envenenar acidentalmente e aumenta em +2 a CD para resistir a eles.",
  "vontade-de-ferro":
    "Concede +1 PM para cada dois níveis de personagem e +2 nos testes de Vontade.",
  "celebrar-ritual":
    "Permite lançar magias como rituais, dobrando o limite de PM, mas exigindo uma execução de uma hora ou o dobro do tempo normal, o que for maior, e um gasto de T$ 10 por PM. Magias lançadas como rituais não podem ser armazenadas em itens.",
  "escrever-pergaminho":
    "Permite usar Ofício (escriba) para fabricar pergaminhos de magias que você conhece, seguindo as regras de fabricação de itens.",
  "foco-em-magia":
    "Escolha uma magia que possa lançar: seu custo é reduzido em 1 PM, cumulativo com outras reduções. Pode ser escolhido novamente para magias diferentes.",
  "magia-acelerada":
    "Permite alterar a execução de uma magia de movimento, padrão ou completa para ação livre, com custo adicional de +4 PM. Só é possível lançar uma magia como ação livre por rodada.",
  "magia-ampliada":
    "Permite aumentar o alcance da magia em um passo ou dobrar sua área de efeito, com custo adicional de +2 PM.",
  "magia-discreta":
    "Permite lançar a magia apenas com concentração, sem gestos ou palavras, com custo adicional de +2 PM. Isso possibilita conjurar com mãos presas ou amordaçado e lançar magias arcanas usando armadura sem teste de Misticismo; perceber a conjuração exige Misticismo contra CD 20.",
  "magia-ilimitada":
    "Soma seu atributo-chave ao limite de PM que pode gastar em uma magia.",
  "preparar-pocao":
    "Permite usar Ofício (alquimista) para fabricar poções de magias conhecidas de 1º ou 2º círculo.",
};

export const generalPowers: Readonly<Record<string, Power>> = Object.freeze({
  ...Object.fromEntries(
    entries.map(([id, name, category, requirements]) => [
      id,
      {
        id,
        name,
        source: SOURCE_BASE_BOOK,
        category,
        requirements,
        repeatable: repeatablePowerIds.has(id),
        // Todo poder da lista tem descrição.
        description: powerDescriptions[id]!,
      },
    ]),
  ),
  ...heroesGeneralPowers,
});
