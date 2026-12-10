import { power } from "./helper.js";

// Poderes de Combinação (Heróis de Arton, p. 74): só valem para ataques
// desarmados; cada Combinação só pode ser usada uma vez por rodada e apenas
// uma por ataque. Ao acertar usando uma Combinação você começa uma contagem
// (individual por oponente); o próximo ataque de Combinação recebe o bônus de
// contagem. A contagem zera se você passar uma rodada sem acertar uma
// Combinação.
export const FIGHTER_COMBINATION_RULES =
  "Combinações só podem ser usadas com ataques desarmados. Cada Combinação só pode ser usada uma vez por rodada, e apenas uma Combinação pode ser usada por ataque. Quando acerta um ataque usando um poder de Combinação, você começa uma contagem (individual por oponente); o próximo ataque de Combinação recebe um bônus de contagem. A contagem zera se você passar uma rodada sem acertar um ataque usando um poder de Combinação.";

// Novos poderes de lutador (Heróis de Arton, pp. 73–74).
export const heroesFighterPowers = [
  power(
    "warm-up",
    "Aquecimento",
    [],
    "Em seu primeiro turno de um combate, você pode gastar uma ação completa para aquecer seus músculos. Você soma sua Constituição em seus testes de ataque desarmado (limitada pelo seu nível) e recebe uma quantidade de PV temporários igual a sua Constituição + seu nível. Ambos os bônus duram até o fim da cena.",
  ),
  power(
    "wall-walking",
    "Caminhar pelas Paredes",
    ["trained:athletics"],
    "Você recebe +10 em testes de Atletismo para saltar e pode se deslocar por paredes e tetos. Contudo, se terminar seu movimento enquanto se desloca em uma parede, você cai (e sofre os efeitos normais de uma queda).",
  ),
  power(
    "smooth-path",
    "Caminho Suave",
    ["attribute:wisdom:1"],
    "Quando faz um teste de manobra com um ataque desarmado, você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Sabedoria). Para cada PM que gastar, você recebe +2 no teste.",
  ),
  power(
    "combo-stomach",
    "Combinação: Boca do Estômago",
    [],
    `Quando faz um ataque, você pode gastar 1 PM para que seu golpe seja debilitante. Se acertar, você recebe um bônus na rolagem de dano igual à sua contagem de combinações e o oponente fica enjoado até o fim do seu próximo turno. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-roundhouse",
    "Combinação: Chute Circular",
    ["prefix:combo-:1"],
    `Quando faz um ataque, você pode gastar 2 PM para que seu golpe seja giratório. Se acertar, para cada ponto em sua contagem de combinações você causa +1d6 pontos de dano. Além disso, você pode fazer uma manobra empurrar contra o mesmo oponente como uma ação livre (use o resultado do ataque como o teste de manobra). ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-knee-kick",
    "Combinação: Chute no Joelho",
    [],
    `Quando faz um ataque, você pode gastar 1 PM para que seu golpe seja um chute baixo cruel. Se acertar, até o fim do seu próximo turno o oponente fica lento e sofre uma penalidade em testes de ataque e rolagens de dano igual à sua contagem de combinações. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-technical-dodge",
    "Combinação: Esquiva Técnica",
    ["prefix:combo-:1"],
    `Uma vez por rodada, quando sofre um ataque corpo a corpo, você pode gastar 2 PM para fazer um teste de Reflexos oposto ao teste de Percepção do atacante. Você recebe um bônus nesse teste igual à sua contagem de combinações. Se vencer o teste oposto, você evita o ataque e recebe +5 em seu próximo teste de ataque desarmado contra o atacante nessa rodada. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-guard-breaker",
    "Combinação: Quebra-guarda",
    [],
    `Quando faz um ataque, você pode gastar 1 PM para que seu golpe supere defesas. Se fizer isso, recebe um bônus no teste de ataque igual à sua contagem de combinações. Se acertar, o oponente não pode usar habilidades para reduzir o dano do ataque ou receber RD adicional contra ele. Além disso, o oponente fica vulnerável até o fim do seu próximo turno. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-one-two",
    "Combinação: Um-Dois",
    ["power:footwork"],
    `Quando faz um ataque, você pode gastar 1 PM para atacar de vários lados. Se fizer isso, você não precisa de um aliado para flanquear o oponente (faz isso sozinho). Além disso, se acertar, recebe um bônus na Defesa igual à sua contagem de combinações até o fim do seu próximo turno. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "combo-sacrifice-technique",
    "Combinação: Técnica de Sacrifício",
    [],
    `Quando faz um ataque, você pode gastar 1 PM para que ele seja um movimento de projeção. Para isso, faça uma manobra agarrar com um bônus igual à sua contagem de combinações. Se vencer o teste de manobra, além de agarrar o oponente, você se joga no chão com ele. Ambos ficam caídos, mas ele sofre dano como se você tivesse acertado um ataque desarmado. ${FIGHTER_COMBINATION_RULES}`,
  ),
  power(
    "closed-body",
    "Corpo Fechado",
    [],
    "Quando faz um teste de resistência, você pode gastar 1 PM para somar sua Constituição no teste.",
  ),
  power(
    "martial-dance",
    "Dança Marcial",
    ["trained:acrobatics", "trained:performance"],
    "Você pode gastar uma ação de movimento e 2 PM para receber +2 na Defesa, em Acrobacia e em testes de Enganação para fintar. A partir do 6º nível, e a cada cinco níveis seguintes (11º e 16º), você pode gastar +1 PM para aumentar esses bônus em +1. Os bônus duram até o fim da cena ou até você ficar atordoado ou sob alguma condição de movimento.",
  ),
  power(
    "elusive-sway",
    "Gingado Elusivo",
    ["power:martial-dance", "class-level:7"],
    "Se estiver sob efeito de sua Dança Marcial, uma vez por rodada, quando sofre um efeito hostil, você pode gastar 2 PM para receber +5 na Defesa e em testes de Reflexos contra ele. Após a resolução do efeito, você salta para um espaço adjacente desocupado.",
  ),
  power(
    "invincible",
    "Invencível",
    ["power:arena-name", "class-level:17"],
    "Você é um campeão de incontáveis embates, famoso e endurecido por isso. Quando faz um teste de perícia baseada em Carisma, você pode gastar 2 PM para somar a sua Força no teste. Além disso, sempre que é reduzido a 0 ou menos pontos de vida, pode gastar 5 PM para recuperar PV igual à metade dos seus PV máximos.",
  ),
  power(
    "footwork",
    "Jogo de Pernas",
    ["attribute:dexterity:1"],
    "Uma vez por rodada, quando faz um ataque corpo a corpo, você pode se mover 1,5m em qualquer direção, antes ou depois do ataque. Esse movimento não ativa reações de seus inimigos (como de Ataque Reflexo).",
  ),
  power(
    "combination-master",
    "Mestre das Combinações",
    ["prefix:combo-:2"],
    "Sua contagem de combinações aumenta em +2 (em vez de +1) para cada ataque de Combinação diferente com o qual você acertar o oponente.",
  ),
  power(
    "gnash-teeth",
    "Rilhar os Dentes",
    [],
    "Quando sofre dano de um ataque corpo a corpo, você pode gastar 1 PM para receber RD igual a 5 + sua Constituição contra esse dano.",
  ),
  power(
    "escape-roll",
    "Rolamento Escapatório",
    ["trained:acrobatics"],
    "Quando falha em um teste para evitar uma condição de movimento (como o teste oposto para evitar ser agarrado), você pode gastar 2 PM para rolá-lo novamente usando Acrobacia.",
  ),
  power(
    "furious-streets",
    "Ruas Furiosas",
    [],
    "Quando destrói um objeto empunhado por um inimigo com a manobra quebrar, você recebe uma quantidade de PV temporários igual a 1d6 x sua Constituição.",
  ),
  power(
    "defensive-sequence",
    "Sequência Defensiva",
    [],
    "Quando acerta um ataque desarmado em uma criatura, você recebe um bônus cumulativo de +2 na Defesa contra essa criatura até o início do seu próximo turno.",
  ),
];
