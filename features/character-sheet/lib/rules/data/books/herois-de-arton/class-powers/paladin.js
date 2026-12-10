import { power } from "./helper.js";

// Novos poderes de paladino (Heróis de Arton, pp. 76–77).
export const heroesPaladinPowers = [
  power(
    "sworn-weapon",
    "Arma Juramentada",
    ["devotee"],
    "Se você estiver empunhando a arma preferida de sua divindade, ela recebe uma fração do poder divino. Em suas mãos, ela é considerada mágica e recebe os benefícios de uma melhoria (escolhida ao receber este poder, exceto material especial), cujos pré-requisitos ela cumpra. Essa melhoria não conta no limite da arma. Se você descumprir as Obrigações & Restrições da divindade, este efeito deixa de funcionar até você recuperar seus PM.",
  ),
  power(
    "sacramented-weapon",
    "Arma Sacramentada",
    ["power:sworn-weapon", "class-level:11"],
    "A conexão de sua arma com sua divindade se torna mais forte. Em suas mãos, a arma também recebe os benefícios de um encanto (escolhido ao receber este poder) cujos pré-requisitos ela cumpra. Esse encanto não conta no limite da arma e também deixa de funcionar se você descumprir suas Obrigações & Restrições.",
  ),
  power(
    "avenging-aura",
    "Aura Vingadora",
    ["class-level:8"],
    "Enquanto sua aura estiver ativa, você e cada aliado dentro dela recebem +1d6 de luz em uma rolagem de dano corpo a corpo uma vez por rodada.",
  ),
  power(
    "divine-block",
    "Bloqueio Divino",
    ["shield-proficiency"],
    "Quando sofre um ataque, se estiver empunhando um escudo, você pode gastar 2 PM para receber +5 na Defesa contra esse ataque.",
  ),
  power(
    "heroic-conviction",
    "Convicção Heroica",
    ["class-level:11"],
    "Uma vez por cena, quando seus pontos de vida forem reduzidos a 0 ou menos, você pode gastar 5 PM para curar 50 PV.",
  ),
  power(
    "holy-purge",
    "Expurgo Sagrado",
    [],
    "Quando você usa Golpe Divino contra um abissal ou um morto-vivo, seu custo diminui em –1 PM (cumulativo com outras reduções) e o bônus de dano da habilidade aumenta em mais um dado.",
  ),
  power(
    "fraternal-shield",
    "Escudo Fraterno",
    [],
    "Se você estiver empunhando um escudo, sua Égide Sagrada afeta aliados até 9m (em vez de apenas adjacentes). Pré-requisito (conferir): Égide Sagrada.",
  ),
  power(
    "sacred-shield",
    "Escudo Sagrado",
    ["power:divine-block", "class-level:7"],
    "Se estiver empunhando um escudo, você pode gastar uma ação de movimento e 1 PM para criar uma barreira sagrada com duração sustentada a partir dele. Você recebe redução de dano igual ao seu Carisma.",
  ),
  power(
    "burning-glare",
    "Fulgor Ardente",
    ["power:divine-glow"],
    "Quando usa Golpe Divino, você pode gastar +1 PM. Se fizer isso e acertar o ataque, todos os inimigos a até 6m do alvo do ataque sofrem dano de luz igual ao dano extra causado por essa habilidade.",
  ),
  power(
    "celestial-guardian",
    "Guardião Celestial",
    ["class-level:17"],
    "Você pode gastar uma ação padrão e 10 PM para convocar um espírito para lutar ao seu lado. O guardião celestial flutua ao seu redor, é incorpóreo e imune a dano e possui 100 pontos de luz. Uma vez por rodada, quando você sofre dano, pode fazer o espírito absorver esse dano. Ele perde pontos de luz igual ao dano que você sofreria, e desaparece se seus pontos de luz forem reduzidos a 0. Além disso, uma vez por rodada, você pode gastar 2 PM para fazer o espírito atacar uma criatura em alcance curto (ataque igual a sua Religião com um bônus adicional de +10, dano 4d8 mais seu Carisma de luz, crítico 18/x3).",
  ),
  power(
    "sacred-charge",
    "Investida Sagrada",
    ["class-level:10"],
    "Quando faz uma investida montada, você pode pagar 1 PM para receber deslocamento de voo igual ao seu deslocamento base até o fim do seu turno e causar +1d8 pontos de dano. Pré-requisito (conferir): Montaria Sagrada.",
  ),
  power(
    "judgment-challenge",
    "Julgamento Divino: Desafio",
    [],
    "Você pode gastar 2 PM para marcar um inimigo em alcance curto. Sempre que esse inimigo ataca um de seus aliados, ele recebe uma penalidade cumulativa de –1 em testes de ataque (limitado pelo seu Carisma). Essa penalidade acaba se ele atacar você ou se você terminar seu turno além do alcance corpo a corpo dele.",
  ),
  power(
    "judgment-protection",
    "Julgamento Divino: Proteção",
    [],
    "Você pode gastar 2 PM para conceder 10 PV temporários e +2 na Defesa para uma criatura em alcance curto.",
  ),
  power(
    "judgment-redemption",
    "Julgamento Divino: Redenção",
    [],
    "Você é capaz de criar um vínculo espiritual com um aliado. Você pode lançar Escudo da Fé, mas apenas com o aprimoramento que divide o dano entre o alvo e você (mas não precisa cumprir seu requisito de círculo).",
  ),
  power(
    "judgment-retribution",
    "Julgamento Divino: Retribuição",
    [],
    "Você pode marcar um inimigo em alcance curto. Na próxima vez em que esse inimigo causar dano em você, você pode gastar 2 PM para fazer um ataque corpo a corpo contra ele (desde que ele esteja em seu alcance).",
  ),
  power(
    "purifying-light",
    "Luz Purificadora",
    [],
    "Quando usa Golpe Divino, você pode gastar +1 PM para converter todo o dano causado para luz e ignorar 10 pontos de redução de dano do alvo.",
  ),
  power(
    "battle-mantle",
    "Manto de Batalha",
    ["class-level:5"],
    "Você aprende e pode lançar Vestimenta da Fé, e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível.",
    { effect: { learnSpell: "vestimenta-da-fe" } },
  ),
  power(
    "realm-paladin",
    "Paladino do Reino",
    ["trained:nobility"],
    "Você recebe um poder de cavaleiro cujos pré-requisitos cumpra, usando seu nível como nível de cavaleiro.",
  ),
  power(
    "divine-barrage",
    "Rajada Divina",
    ["power:purifying-light"],
    "Quando faz um Golpe Divino com Luz Purificadora, você pode gastar +1 PM para aumentar o alcance desse ataque para curto (ele ainda conta como um ataque corpo a corpo).",
  ),
  power(
    "sacrifice",
    "Sacrifício",
    [],
    "Uma vez por rodada, quando faz um ataque corpo a corpo, você pode sacrificar 5 PV por patamar para aumentar o dano desse ataque em +1d10 por patamar. Por exemplo, se você for um personagem de 5º nível, pode perder 10 PV para causar +2d10 pontos de dano.",
  ),
  power(
    "double-sentence",
    "Sentença Dobrada",
    [],
    "Quando profere um julgamento, você pode gastar +1 PM para proferir um segundo julgamento com a mesma ação (pagando o custo de ambos).",
  ),
  power(
    "paladin-virtue-patience",
    "Virtude Paladinesca: Paciência",
    [],
    "Em combate, você pode ficar uma rodada inteira em meditação, sem fazer ações (exceto reações), para receber +2 em testes de perícia e na Defesa até o fim da cena.",
  ),
];
