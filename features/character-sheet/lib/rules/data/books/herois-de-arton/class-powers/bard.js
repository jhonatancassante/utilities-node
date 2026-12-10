import { power } from "./helper.js";

// Novos poderes de bardo (Heróis de Arton, pp. 57–59).
export const heroesBardPowers = [
  power(
    "mystic-chord",
    "Acorde Místico",
    [],
    "Se estiver empunhando um instrumento musical, você pode gastar uma ação padrão para fazer um teste de Atuação oposto ao teste de Vontade de uma criatura em alcance curto. Se você vencer, a criatura sofre 1d6 pontos de dano de essência e fica vulnerável por 1 rodada. Esse dano aumenta em +1d6 para cada círculo de magia acima do 1º que você puder lançar. Quando faz um ataque como parte da execução de uma magia (como pelo aprimoramento de Toque Chocante), você pode usar este poder no lugar do ataque.",
  ),
  power(
    "powerful-chord",
    "Acorde Poderoso",
    ["power:mystic-chord"],
    "Os dados de dano do seu Acorde Místico aumentam para d10, o alcance dele aumenta para médio e, se você vencer o teste oposto, a vítima fica desprevenida, em vez de vulnerável.",
  ),
  power(
    "musical-accessory",
    "Adereço Musical",
    [],
    "Você pode gastar 10 minutos para acoplar (ou desacoplar) um item esotérico a um instrumento musical. Isso permite empunhar o esotérico com a mesma mão que empunha o instrumento e usar seu efeito em Acorde Místico, como se esse poder fosse uma magia. Cada instrumento musical só pode ter um esotérico acoplado.",
  ),
  power(
    "impactful-performance",
    "Apresentação Impactante",
    [],
    "Quando usa Inspiração, você impacta também os inimigos dentro do alcance. Na próxima vez que um inimigo fizer um teste de ataque ou de resistência nessa cena, ele rola dois dados e usa o pior resultado (apenas uma vez por cena).",
  ),
  power(
    "gunslinger-ballad",
    "Balada do Atirador",
    ["power:magical-fencing"],
    "Você pode usar Esgrima Mágica, e qualquer poder de bardo que o tenha como pré-requisito, com armas de ataque à distância leves ou de uma mão. Quando faz isso, você pode substituir testes de Pontaria por Atuação.",
  ),
  power(
    "arton-celebrity",
    "Celebridade Artoniana",
    ["power:star-power", "class-level:17"],
    "No início de cada cena, você pode gastar 3 PM para fazer um teste de Atuação oposto pelo teste de Vontade de uma criatura inteligente (Int –3 ou maior) que possa ver. Se você vencer, a criatura se revela sua fã. Você recebe +5 em todos os testes de perícia contra ela e ela sofre –5 em todos os testes dela contra você até o fim da aventura. Quem vai querer agredir seu ídolo?",
  ),
  power(
    "acrobatic-dance",
    "Dança Acrobática",
    [],
    "Você pode substituir testes de Acrobacia por Atuação. Quando você faz isso para passar por um inimigo, ele só pode usar Acrobacia ou Iniciativa no teste oposto.",
  ),
  power(
    "enchanted-sword",
    "Espada Encantada",
    ["power:elemental-strike"],
    "Quando você causa dano com seu Golpe Elemental, o alvo sofre uma condição conforme o tipo de dano escolhido. Ácido: vulnerável por 1 rodada. Eletricidade: ofuscado por 1 rodada. Fogo: em chamas. Frio: lento por 1 rodada.",
  ),
  power(
    "campfire-story",
    "História de Acampamento",
    [],
    "Você pode gastar 1 hora para entreter um número de pessoas igual ao seu nível com histórias e canções. A recuperação de PM por descanso dessas pessoas aumenta em +1 por nível nesse dia.",
  ),
  power(
    "spirited-inspiration",
    "Inspiração Espirituosa",
    ["class-level:11"],
    "Na primeira vez que você usa Inspiração em cada combate, você e seus aliados recebem uma quantidade de PM temporários igual ao bônus fornecido por essa habilidade.",
  ),
  power(
    "resolute-inspiration",
    "Inspiração Resoluta",
    [],
    "Quando você usa Inspiração, você e seus aliados aplicam o bônus recebido na Defesa (além de testes de perícia).",
  ),
  power(
    "invigorating-inspiration",
    "Inspiração Revigorante",
    [],
    "Quando você usa Inspiração, você e seus aliados recebem uma quantidade de PV temporários igual a 5 vezes o bônus fornecido.",
  ),
  power(
    "performative-magic",
    "Magia Performática",
    ["attribute:charisma:1", "trained:performance"],
    "Quando lança uma magia diante de uma ou mais criaturas inteligentes (Int –3 ou mais), você pode fazer um teste de Atuação (CD 20 + custo em PM da magia) para lançá-la de forma impressionante. Se você passar, a CD da magia aumenta em +1. Esse bônus aumenta em +1 para cada 10 pontos pelos quais o teste passar da CD. Se falhar, a magia não funciona.",
  ),
  power(
    "red-mage",
    "Mago Vermelho",
    ["trained:mysticism"],
    "Se estiver empunhando uma arma leve ou ágil, você soma o círculo máximo de magias que pode lançar nos testes de ataque e nas rolagens de dano com ela. Além disso, a mão da arma é considerada livre para lançar magias.",
  ),
  power(
    "music-victorious-march",
    "Música: Marcha Vitoriosa",
    ["power:martial-inspiration", "class-level:5"],
    "Faça um teste de Atuação. Para cada 10 pontos no resultado desse teste, seus aliados dentro do alcance recebem +1 em rolagens de dano por 1 rodada.",
  ),
  power(
    "music-somber-requiem",
    "Música: Réquiem Sombrio",
    [],
    "Um cadáver de uma criatura Média ou menor dentro do alcance se ergue como um morto-vivo sob seu comando. Ele é um parceiro iniciante de um tipo a sua escolha aprovado pelo mestre que não conta em seu limite de parceiros. Você pode animar um máximo de cadáveres simultâneos igual ao seu Carisma. Os cadáveres se decompõem no fim da cena. Pré-requisito (conferir): necromancia como uma de suas escolas de magia.",
  ),
  power(
    "music-distraction-sonata",
    "Música: Sonata da Distração",
    [],
    "Faça um teste de Atuação oposto pela Vontade de cada criatura a sua escolha dentro do alcance (você faz um único teste). Alvos que falharem ficam desprevenidos por 1 rodada. Alvos que passarem ficam imunes a este efeito por 1 dia. Mental.",
  ),
  power(
    "doors-of-fame",
    "Portas da Fama",
    ["power:star-power"],
    "Você recebe +10 em testes de Diplomacia, Enganação e Furtividade para entrar em lugares proibidos — as pessoas simplesmente presumem que você tem acesso a tudo!",
  ),
  power(
    "resound",
    "Ressoar",
    ["class-level:17"],
    "Quando lança uma magia que tenha apenas você como alvo, você pode gastar 2 PM e fazer um teste de Atuação (CD 15 + custo em PM da magia). Se você passar, um aliado em alcance curto que esteja sob efeito de sua Inspiração é afetado pelo efeito básico da magia como se você a tivesse lançado nele.",
  ),
  power(
    "triumph-of-love",
    "Triunfo do Amor",
    [],
    "Se você “conquistar” romanticamente um NPC, seus PM aumentam em +1 por nível até o fim da aventura. O mestre define exatamente o que você precisa fazer, de acordo com o NPC. Por padrão, isso envolve aumentar a atitude dele em relação a você para prestativo e então passar em um teste de Atuação, Diplomacia ou Enganação oposto pela Vontade do NPC +10. Você pode receber esse benefício até duas vezes por aventura (ou seja, pode conquistar até duas pessoas por aventura para ganhar +2 PM por nível).",
  ),
];
