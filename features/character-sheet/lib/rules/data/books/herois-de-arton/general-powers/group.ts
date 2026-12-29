import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import { entry } from "./helper.ts";

const GROUP_NOTE =
  " Poder de grupo: só funciona se outro personagem jogador da cena também tiver escolhido este poder (o motor não confere isso).";

const group = (
  id: string,
  name: string,
  requirements: Requirement,
  description: string,
  sourcePage: number,
) =>
  entry(
    id,
    name,
    "group",
    requirements,
    `${description}${GROUP_NOTE}`,
    sourcePage,
  );

// Poderes de grupo (Heróis de Arton, pp. 92–95).
export const heroesGroupPowers = [
  group(
    "abrir-a-guarda",
    "Abrir a Guarda",
    { any: [{ trainedSkill: "fight" }, { trainedSkill: "aim" }] },
    "Quando você agarra ou derruba um inimigo, aliados com este poder em alcance curto desse inimigo podem gastar 2 PM para fazer um ataque contra ele. Cada personagem só pode fazer um ataque dessa forma por rodada.",
    92,
  ),
  group(
    "ajuda-do-amador",
    "Ajuda do Amador",
    {},
    "Você pode gastar uma ação padrão e fazer um teste para ajudar, mas para atrapalhar um inimigo em alcance curto, usando qualquer perícia que possa justificar e que seja aprovada pelo mestre. Se fizer isso, seus aliados com este poder aplicam o bônus da ajuda em seus testes de ataque contra esse inimigo por 1 rodada.",
    92,
  ),
  group(
    "apontar-fraqueza",
    "Apontar Fraqueza",
    {},
    "Quando você faz um acerto crítico, cada aliado com este poder pode gastar 2 PM em seu primeiro ataque contra o mesmo alvo nessa rodada. Se acertar, o ataque é um crítico. Cada personagem só pode fazer um acerto crítico dessa forma por cena.",
    93,
  ),
  group(
    "barragem-de-golpes",
    "Barragem de Golpes",
    {},
    "Quando você causa dano em um inimigo, seus aliados com este poder recebem um bônus de +1 em rolagens de dano contra o mesmo alvo pela cena (limitado, para cada personagem, pelo nível dele). O bônus acaba se nenhum personagem com este poder causar dano ao inimigo em uma rodada.",
    93,
  ),
  group(
    "bode-expiatorio",
    "Bode Expiatório",
    {},
    "Sempre que a categoria de atitude de um NPC piorar em relação a um personagem com este poder, você pode automaticamente assumir a culpa por qualquer evento ou interação que tenha causado isso. A categoria de atitude do NPC piora para você, permanecendo a mesma para seu aliado.",
    93,
  ),
  group(
    "bote-coletivo",
    "Bote Coletivo",
    { trainedSkill: "initiative" },
    "Você recebe um bônus igual ao número de aliados com este poder em testes de Iniciativa e, na primeira rodada de cada combate, em testes de perícia e na CD de suas habilidades.",
    93,
  ),
  group(
    "conforto-familiar",
    "Conforto Familiar",
    {},
    "Independente das condições de descanso, sempre que você dorme perto de aliados com este poder (na mesma estalagem, no mesmo acampamento, na mesma ala do castelo...), para cada um desses aliados com este poder, você começa o dia seguinte com 3 PV e 1 PM temporários por patamar. Por exemplo, se você e outros dois personagens com este poder em patamar veterano dormirem juntos, os três começarão o dia seguinte com 18 PV e 6 PM temporários.",
    93,
  ),
  group(
    "conselhos-salvadores",
    "Conselhos Salvadores",
    {},
    "Você pode gastar 2 PM para fazer um teste de resistência usando o valor de perícia de um aliado em alcance curto que tenha este poder.",
    93,
  ),
  group(
    "corrente-de-corpos",
    "Corrente de Corpos",
    {},
    "Uma vez por rodada, você pode entregar um item que esteja empunhando a qualquer aliado com este poder como uma ação livre. Para isso, vocês devem estar em alcance curto um do outro ou deve haver outros aliados com este poder entre os dois.",
    94,
  ),
  group(
    "defesa-do-martir",
    "Defesa do Mártir",
    {},
    "Uma vez por rodada, quando um aliado em alcance curto que também tenha este poder sofrer dano, você pode gastar 2 PM para sofrer esse dano no lugar dele.",
    94,
  ),
  group(
    "dinheiro-atrai-dinheiro",
    "Dinheiro Atrai Dinheiro",
    {},
    "Cada personagem com este poder adiciona 5% ao resultado das tabelas em todas as rolagens de tesouro do grupo. Esse benefício só vale para tesouro rolado (não recompensas fixas) e só para tesouro encontrado por todo o grupo (não para algo que tenha surgido num momento em que só um personagem está presente).",
    94,
  ),
  group(
    "escudo-vivo",
    "Escudo Vivo",
    {},
    "Quando mais de um personagem com este poder for afetado por dano em área, você pode gastar 2 PM para sofrer o dano no lugar desses aliados que estejam em alcance curto. Cada um faz um teste de resistência normalmente. Você sofre todo o dano que seus aliados sofreriam de acordo com seus testes de resistência. Suas próprias imunidades e RD se aplicam normalmente.",
    94,
  ),
  entry(
    "espirito-de-uniao",
    "Espírito de União",
    "group",
    {
      all: [
        { power: "exercito-de-um-grupo-so" },
        { powerCategory: "group", minimum: 2 },
      ],
    },
    "Este poder é diferente de outros poderes de grupo — ele só funciona se todos os membros do grupo o tiverem escolhido, independente de quantos sejam. No início da rodada, cada personagem com este poder pode gastar 2 PM. Se fizerem isso, até o fim da cena, em vez de pontos de vida individuais, esses personagens compartilham de um total de PV igual à soma dos PV de cada um. Dano, recuperação e perda de vida são todos aplicados a esse total (após aplicar quaisquer habilidades, como RD do alvo original do efeito). Entretanto, se o total de PV acabar, todos os personagens sofrem os efeitos de serem reduzidos a 0 PV ou menos (cada um ainda morre no seu limite individual de pontos de vida). No fim da cena, divida os PV restantes igualmente entre os personagens. Pré-requisito: Exército de Um Grupo Só e outro poder de grupo (o motor confere os dois).",
    94,
  ),
  group(
    "exercito-de-um-grupo-so",
    "Exército de Um Grupo Só",
    { trainedSkill: "war" },
    "Você pode gastar uma ação padrão e 2 PM para formar um bando com seus aliados com este poder, desde que cada um gaste uma ação padrão e 2 PM na mesma rodada. Enquanto estiverem formando um bando com você, os aliados não podem executar ações (exceto reações), mas cada um fornece +2 em seus testes de ataque. Quando você ataca, causa metade do dano mesmo que erre e, se acertar por 10 ou mais, seus aliados podem rolar o dano de um único ataque que poderiam fazer com uma ação padrão e somar ao dano do seu ataque (esse dano não é multiplicado em caso de acerto crítico). O bando se mantém até um personagem desfazer a formação (uma ação livre) ou ficar inconsciente, ou até o fim da cena.",
    95,
  ),
  group(
    "magia-comunitaria",
    "Magia Comunitária",
    {},
    "Uma vez por rodada, quando você lança uma magia com alvo você ou 1 criatura, para cada aliado em alcance curto com este poder você pode pagar o custo da magia novamente para que ele também se beneficie do efeito. Se o efeito tiver duração sustentada, cada personagem afetado precisa pagar seu custo individualmente.",
    95,
  ),
  group(
    "mao-amiga",
    "Mão Amiga",
    {},
    "Sempre que você fizer uma ação que demora mais de uma semana, seus aliados com este poder podem ajudá-lo. Cada aliado que gastar uma semana ao mesmo tempo que você adiciona uma semana ao tempo de sua ação. Por exemplo, se você quiser fabricar um item superior (uma tarefa que exige um mês), três aliados com este poder podem gastar cada um uma semana, ao mesmo tempo que você. Assim, a fabricação demora apenas uma semana (pois quatro semanas equivalem a um mês).",
    95,
  ),
  group(
    "parede-de-escudos",
    "Parede de Escudos",
    {},
    "Se você estiver usando um escudo, pode gastar uma ação de movimento para formar uma parede de escudos com um ou mais aliados adjacentes com este poder que também estejam usando escudos. Enquanto permanecerem adjacentes, os participantes da parede recebem +5 na Defesa e RD 5.",
    95,
  ),
  group(
    "presenca-luminosa",
    "Presença Luminosa",
    {},
    "Todos os personagens com este poder podem gastar 2 PM. Se fizerem isso, até o fim da cena, cada personagem pode usar o maior valor de cada perícia baseada em Carisma de cada personagem com este poder em suas rolagens.",
    95,
  ),
  group(
    "saude-coletiva",
    "Saúde Coletiva",
    {},
    "Sempre que você curar outro membro do grupo que também possui este poder, os PV recuperados aumentam em +2 por dado de cura.",
    95,
  ),
  group(
    "uma-mao-lava-a-outra",
    "Uma Mão Lava a Outra",
    { power: "mao-amiga" },
    "Quando faz um teste de perícia, você pode gastar 1 PM para rolar novamente esse teste. Você pode usar este poder um número de vezes por cena igual ao total de membros do grupo com este poder. Este poder não funciona em cenas de combate.",
    95,
  ),
];
