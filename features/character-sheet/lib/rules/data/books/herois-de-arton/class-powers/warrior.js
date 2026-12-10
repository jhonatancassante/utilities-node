import { power } from "./helper.js";

// Novos efeitos de Golpe Pessoal (Heróis de Arton, p. 68).
export const PERSONAL_BLOW_NEW_EFFECTS = [
  {
    id: "advance",
    name: "Avanço",
    cost: 1,
    description:
      "Você pode percorrer até o seu deslocamento em linha reta antes de desferir o golpe.",
  },
  {
    id: "gentle",
    name: "Brando",
    cost: 0,
    description: "Seu golpe causa dano não letal.",
  },
  {
    id: "charged",
    name: "Carregado",
    cost: 1,
    description:
      "Você pode gastar uma ação padrão para energizar seu ataque. Se você fizer isso e atacar até a próxima rodada, seu ataque causa +2d8 pontos de dano.",
  },
  {
    id: "sequential",
    name: "Sequencial",
    cost: 2,
    description:
      "Seu golpe causa +1d6 pontos de dano. A cada vez que você acerta o golpe na mesma cena, esse bônus aumenta em um passo.",
  },
  {
    id: "siphon",
    name: "Sifão",
    cost: 2,
    description:
      "Você recebe 1 PM temporário para cada 10 pontos da rolagem de dano. Você pode receber um máximo de PM temporários por cena igual ao seu nível e eles desaparecem no fim da cena.",
  },
  {
    id: "opening-strike",
    name: "Golpe de Abertura",
    cost: -2,
    description:
      "Seu golpe só pode ser usado em seu primeiro turno do combate.",
  },
  {
    id: "secret-trick",
    name: "Truque Secreto",
    cost: -2,
    description:
      "Seu golpe só pode ser usado uma vez contra cada alvo por cena.",
  },
];

// Novos poderes de guerreiro (Heróis de Arton, pp. 68–69).
export const heroesWarriorPowers = [
  power(
    "tactical-analysis",
    "Análise Tática",
    ["trained:war"],
    "Você recebe +2 em Guerra e pode fazer testes dessa perícia para identificar criatura contra humanoides (veja Misticismo em Tormenta20, p. 121).",
  ),
  power(
    "charging-throw",
    "Arremesso de Investida",
    [],
    "Quando faz uma investida, você pode gastar 1 PM para realizar um ataque à distância adicional com uma arma de arremesso contra o alvo da investida.",
  ),
  power(
    "brutal-block",
    "Bloqueio Brutal",
    ["attribute:strength:5"],
    "Uma vez por rodada, quando é atingido por um ataque, você pode gastar 2 PM para fazer uma rolagem de dano corpo a corpo e subtrair o resultado dessa rolagem do dano causado pelo ataque.",
  ),
  power(
    "agile-cut",
    "Corte Ágil",
    ["attribute:dexterity:1"],
    "Uma vez por rodada, quando faz um ataque com uma arma ágil ou leve, você pode gastar 1 PM para se mover até metade do seu deslocamento antes ou depois de fazer o ataque. Esse movimento não ativa reações dos inimigos (como de Ataque Reflexo).",
  ),
  power(
    "create-opportunity",
    "Criar Oportunidade",
    ["power:battle-chess"],
    "Quando você ou um aliado em alcance curto atacar uma criatura sob efeito do seu Xadrez de Batalha, você pode gastar 1 PM para que esse ataque cause +1d10 pontos de dano.",
  ),
  power(
    "strategic-defense",
    "Defesa Estratégica",
    ["attribute:intelligence:1"],
    "Você soma sua Inteligência na Defesa, limitada pelo seu nível.",
  ),
  power(
    "unshakable-determination",
    "Determinação Inabalável",
    ["class-level:11"],
    "Enquanto estiver com metade dos seus pontos de vida ou menos, você recebe +2 em testes de resistência e o custo de sua habilidade Durão diminui em –1 PM.",
  ),
  power(
    "inspiring-strategist",
    "Estrategista Inspirador",
    ["trained:war"],
    "Em seu primeiro turno de um combate, você pode gastar uma ação padrão e fazer um teste de Guerra. Se fizer isso, para cada 10 pontos no resultado do teste, você e seus aliados em alcance curto recebem 1 PM temporário. Esses PM temporários desaparecem no fim da cena.",
  ),
  power(
    "executor",
    "Executor",
    [],
    "Você recebe +1d6 nas rolagens de dano contra criaturas que estejam com menos da metade dos pontos de vida. A cada quatro níveis além do 1º, esse dano extra aumenta em um passo.",
  ),
  power(
    "break-defenses",
    "Fender Defesas",
    [],
    "Quando você acerta um ataque usando Ataque Especial, a criatura sofre uma penalidade na Defesa igual ao total de PM gastos nessa habilidade por 1 rodada.",
  ),
  power(
    "steel-inertia",
    "Inércia do Aço",
    ["class-level:5"],
    "Quando acerta um ataque com uma arma de duas mãos em uma criatura, você pode gastar 3 PM para causar metade do dano desse ataque a cada inimigo adjacente a essa criatura.",
  ),
  power(
    "ricochet-charge",
    "Investida Ricochete",
    ["power:run-and-hit", "class-level:5"],
    "Uma vez por rodada, quando faz uma investida e acerta o ataque, você pode gastar 2 PM para atacar outra criatura que você consiga alcançar como parte dessa investida.",
  ),
  power(
    "double-maneuver",
    "Manobra Dupla",
    [],
    "Uma vez por rodada, quando faz uma manobra de combate usando uma arma versátil, você pode pagar 1 PM para executar uma manobra diferente extra.",
  ),
  power(
    "disciplined-mind",
    "Mente Disciplinada",
    ["class-level:6"],
    "Sempre que você é afetado por uma habilidade de um aliado que fornece um bônus numérico em testes de perícia, rolagens de dano ou na Defesa, para você esse bônus aumenta em +1.",
  ),
  power(
    "combined-operations",
    "Operações Combinadas",
    ["power:engagement-orders", "class-level:14"],
    "Quando usa Ordens de Engajamento, você pode gastar +3 PM. Se fizer isso, pode atacar junto do aliado e, se um de vocês usar habilidades com custo em PM que forneçam bônus a esse ataque ou a seu dano, o outro também é afetado (apenas se isso for aplicável ao ataque).",
  ),
  power(
    "engagement-orders",
    "Ordens de Engajamento",
    ["power:create-opportunity", "power:battle-chess", "class-level:11"],
    "Uma vez por rodada, quando acerta um ataque em uma criatura sob efeito do seu Xadrez de Batalha, você pode gastar 2 PM para que um aliado em alcance curto possa fazer um ataque contra essa criatura.",
  ),
  power(
    "catch-breath",
    "Recuperar Fôlego",
    [],
    "Uma vez por cena, se estiver com 0 PM, você pode gastar uma ação de movimento para recuperar 1d8 PM.",
  ),
  power(
    "martial-resilience",
    "Resiliência Marcial",
    ["class-level:4"],
    "Sempre que sofrer dano letal, você recebe redução de dano 1 cumulativa (limitada pelo seu nível). Esse efeito dura até o fim da cena ou até você recuperar pontos de vida de qualquer forma.",
  ),
  power(
    "infantry-soldier",
    "Soldado de Infantaria",
    [],
    "Você recebe +3m em seu deslocamento e seu limite de carga aumenta em 6 espaços.",
  ),
  power(
    "war-veteran",
    "Velho de Guerra",
    ["class-level:17"],
    "Seus olhos já viram muito e você não se abala facilmente. Você recebe +5 em Intimidação e imunidade a medo. Além disso, uma vez por cena pode gastar 5 PM para evitar completamente um efeito qualquer (ataque, magia etc.) usado contra você por outra criatura. Se o efeito for de área ou tiver outros alvos, continua funcionando normalmente contra eles.",
  ),
  power(
    "battle-chess",
    "Xadrez de Batalha",
    ["trained:war"],
    "Você pode gastar uma ação de movimento e 1 PM para analisar um oponente em alcance curto. Se fizer isso, você recebe +2 na Defesa e em testes de Reflexos contra essa criatura até o fim da cena. Esse bônus aumenta em +1 para cada outro poder que você possua que tenha Xadrez de Batalha como pré-requisito.",
  ),
];
