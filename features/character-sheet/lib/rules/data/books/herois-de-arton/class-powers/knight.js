import { power } from "./helper.js";

const PASSIONS = [
  "passion-love",
  "passion-honor",
  "passion-hospitality",
  "passion-loyalty",
];

// Novos poderes de cavaleiro (Heróis de Arton, pp. 62–65).
//
// Poderes de Paixão: evocar uma Paixão é uma ação livre; faça um teste de
// Carisma (CD 10 + 5 por teste dessa Paixão na mesma aventura). Se passar,
// recebe o benefício; se falhar, não pode mais usá-la até o fim da aventura.
// Paixões sem efeito instantâneo duram até o fim da cena. Um 20 natural ou uma
// vitória significativa dá +1 permanente e cumulativo nos testes para ativá-la;
// um 1 natural ou uma falha significativa dá –1.
export const KNIGHT_PASSION_RULES =
  "Evocar uma Paixão é uma ação livre e exige um teste de Carisma (CD 10 +5 por teste dessa Paixão na mesma aventura). Se passar, recebe o benefício; se falhar, não pode mais usá-la até o fim da aventura. Paixões sem efeito instantâneo duram até o fim da cena. Com 20 natural ou uma vitória significativa (que beneficie diretamente o alvo da Paixão), você recebe +1 permanente e cumulativo nos testes de atributo para ativá-la; com 1 natural ou uma falha significativa, –1.";

export const heroesKnightPowers = [
  power(
    "cavalry-weapons",
    "Armas da Cavalaria",
    ["class-level:5"],
    "Você recebe +2 em testes de ataque e rolagens de dano com espadas longas e bastardas, escudos leves e pesados, lanças montadas e de justa, maças e alabardas.",
  ),
  power(
    "knight-of-passions",
    "Cavaleiro das Paixões",
    [`power:${PASSIONS.join("-or-")}`],
    "Você recebe +5 em testes de atributo para usar suas Paixões.",
  ),
  power(
    "bandit-knight",
    "Cavaleiro Bandido",
    [],
    "Você abandonou sua honra em favor de vitórias fáceis. Você perde as habilidades Código de Honra e Duelo, mas recebe Ataque Furtivo como se fosse um ladino do seu nível de cavaleiro. Pré-requisitos (conferir): Código de Honra, Duelo.",
  ),
  power(
    "sacred-knight",
    "Cavaleiro Sagrado",
    ["trained:religion", "devotee"],
    "Você recebe um poder de paladino cujos pré-requisitos cumpra, usando seu nível de cavaleiro como nível de paladino. Pré-requisito (conferir): devoto de uma divindade que aceite paladinos.",
  ),
  power(
    "shielded-duelist",
    "Duelista Escudado",
    [],
    "Enquanto sua habilidade Duelo estiver ativa e você estiver empunhando um escudo, você recebe RD igual ao bônus concedido pela habilidade.",
  ),
  power(
    "unrefusable-duel",
    "Duelo Irrecusável",
    [],
    "Enquanto sua habilidade Duelo estiver ativa, a criatura escolhida sofre uma penalidade em testes de ataque e rolagens de dano contra seus aliados igual ao bônus concedido pela habilidade.",
  ),
  power(
    "grand-master",
    "Grão-Mestre",
    ["class-level:17"],
    "Você é um cavaleiro lendário. Talvez seja um oficial de alto escalão — ou mesmo o líder — de uma ordem de cavalaria, talvez seja apenas um cavaleiro errante famoso no Reinado e além. Você recebe +5 em testes de Diplomacia e Nobreza e, quando ataca um inimigo contra o qual esteja recebendo os bônus de Duelo, ou quando faz uma investida, você causa dois dados de dano extras do mesmo tipo.",
  ),
  power(
    "shared-honor",
    "Honra Compartilhada",
    ["power:honor-armor"],
    "Quando usa o poder Armadura da Honra, você pode fornecer seu benefício a todos os aliados em alcance curto.",
  ),
  power(
    "steel-inertia",
    "Inércia do Aço",
    ["class-level:5"],
    "Quando acerta um ataque com uma arma de duas mãos em uma criatura, você pode gastar 3 PM para causar metade do dano desse ataque a cada inimigo adjacente a essa criatura.",
  ),
  power(
    "convinced-charge",
    "Investida Convicta",
    [],
    "Quando faz uma investida, você pode gastar 1 PM para somar seu Carisma nos testes de ataque e rolagens de dano dela.",
  ),
  power(
    "defensive-charge",
    "Investida Defensiva",
    [],
    "Quando faz uma investida, você não sofre a penalidade de –2 na Defesa e seu deslocamento não ativa reações de inimigos (como por Ataque Reflexo).",
  ),
  power(
    "stance-master",
    "Mestre das Posturas",
    ["prefix:stance-:2", "class-level:11"],
    "O custo para assumir uma postura de combate diminui em –1 PM e você pode assumir e manter duas posturas ao mesmo tempo.",
  ),
  power(
    "passion-love",
    "Paixão: Amor",
    [],
    `Ao escolher esta Paixão, decida a quem ela vai se aplicar. Pode ser um personagem específico (como um amigo, parente ou interesse romântico) ou um grupo de pessoas (como sua família). Você pode evocar esta Paixão para extrair forças desse amor. Se passar, recupera 2d4 PM por ponto de bônus máximo que sua habilidade Duelo pode fornecer. ${KNIGHT_PASSION_RULES}`,
  ),
  power(
    "passion-honor",
    "Paixão: Honra",
    [],
    `A principal virtude de um cavaleiro, a honra é o combustível de seus feitos. Você pode evocar esta Paixão para resistir aos mais severos ferimentos. Se passar, recupera 2d12 PV por ponto de bônus máximo que sua habilidade Duelo pode fornecer. ${KNIGHT_PASSION_RULES}`,
  ),
  power(
    "passion-hospitality",
    "Paixão: Hospitalidade",
    [],
    `Para um cavaleiro, a hospitalidade vai além do abrigo físico: representa também o papel do cavaleiro como guardião daqueles ao seu redor. Você pode evocar esta Paixão para proteger seus aliados. Se passar, você emana uma aura de 6m de raio; dentro dela, você e seus aliados recebem um bônus na Defesa e em testes de resistência igual ao bônus máximo que sua habilidade Duelo pode fornecer. ${KNIGHT_PASSION_RULES}`,
  ),
  power(
    "passion-loyalty",
    "Paixão: Lealdade",
    [],
    `Ao escolher esta Paixão, decida a quem sua lealdade será dedicada. Pode ser um nobre, uma organização, uma região etc. Você pode evocar esta Paixão para buscar forças nesse compromisso de fidelidade. Se passar, você recebe um bônus em testes de ataque e rolagens de dano igual ao bônus máximo que sua habilidade Duelo pode fornecer. ${KNIGHT_PASSION_RULES}`,
  ),
  power(
    "stance-heavy-armament",
    "Postura de Combate: Armamento Pesado",
    [],
    "Para assumir esta postura, você precisa estar empunhando uma arma corpo a corpo de duas mãos. Você recebe +2 em Fortitude e em rolagens de dano com esta arma. Para cada PM adicional que você gastar quando assumir a postura, esse bônus aumenta em +1 (até um limite de +5). Além disso, quando acerta um ataque nesta postura, você pode empurrar o alvo 1,5m. Você precisa atacar todos os turnos para manter esta postura ativa.",
  ),
  power(
    "stance-spellbreaker",
    "Postura de Combate: Quebra-Magia",
    [],
    "Você recebe resistência a magia +2. Para cada PM adicional que você gastar quando assumir esta postura, esse bônus aumenta em +1. Além disso, uma vez por rodada, quando uma criatura em seu alcance usa uma habilidade mágica, você pode gastar 1 PM para fazer um ataque corpo a corpo contra ela.",
  ),
  power(
    "stance-armored-sequence",
    "Postura de Combate: Sequência Blindada",
    [],
    "Para assumir esta postura, você precisa estar vestindo armadura pesada. Quando faz a ação agredir, você pode fazer um ataque desarmado além de seus demais ataques.",
  ),
  power(
    "wall-presence",
    "Presença de Muralha",
    [],
    "Você pode gastar 1 PM para gerar uma aura com 9m de raio e duração sustentada. Cada inimigo que começar seu turno nessa área deve fazer um teste de Vontade (CD Car). Se falhar, seu deslocamento é reduzido à metade pela duração do efeito. Se passar, não é mais afetado por este efeito nesse dia. Medo.",
  ),
];
