import { power } from "./helper.js";

const SHOUT_POWERS = [
  "frightening-shout",
  "haunting-shout",
  "slowing-shout",
  "seismic-shout",
];

// Novos poderes de bárbaro (Heróis de Arton, pp. 56–57). Poderes de brado
// compartilham as regras: emitir um brado gasta uma ação de movimento e 1 PM
// (salvo se a descrição disser o contrário) e brados têm alcance curto.
export const heroesBarbarianPowers = [
  power(
    "unshakable-soul",
    "Alma Inabalável",
    ["trained:intimidation"],
    "Quando faz um teste de resistência, você pode gastar 1 PM para substituir a perícia normal por Intimidação. Se você passar no teste e a fonte do efeito for uma criatura, ela fica abalada por 1d4 rodadas (Vontade CD igual ao resultado do teste de Intimidação evita).",
  ),
  power(
    "amplified-shout",
    "Ampliar Brado",
    [],
    "O alcance de seus brados aumenta para médio e a CD para resistir a eles aumenta em +2.",
  ),
  power(
    "violent-throw",
    "Arremesso Violento",
    ["power:savanna-rage"],
    "Enquanto você está em fúria, o dano e o alcance de suas armas de arremesso aumenta em um passo (de curto para médio e de médio para longo) e a penalidade em ataques que você sofre por arremessar armas sem alcance diminui para –2.",
  ),
  power(
    "savage-drinker",
    "Beberrão Selvagem",
    ["attribute:constitution:3"],
    "Você pode gastar uma ação de movimento para ingerir um preparado alquímico que cause dano e tenha uma criatura como alvo. Se fizer isso, armazena o equivalente a 3 cargas do preparado em sua boca. Até o fim da cena, sempre que acerta um ataque corpo a corpo, você pode gastar uma carga para que o ataque cause dano adicional igual ao do preparado.",
  ),
  power(
    "haunting-shout",
    "Brado: Assombroso",
    ["power:frightening-shout"],
    "Você pode gastar uma quantidade de PM limitada pela sua Constituição. Para cada PM que gastar, você causa 1d6 pontos de dano psíquico em todos os inimigos no alcance do brado (Von CD Con reduz à metade). Medo.",
  ),
  power(
    "slowing-shout",
    "Brado: Retardante",
    [],
    "Você dá um berro que faz seus inimigos hesitarem. Criaturas a sua escolha no alcance do brado ficam lentas por 1 rodada. Medo.",
  ),
  power(
    "seismic-shout",
    "Brado: Sísmico",
    [
      `power:${SHOUT_POWERS.filter((id) => id !== "seismic-shout").join("-or-")}`,
    ],
    "Você emite um brado que faz o chão tremer. Criaturas no alcance do brado ficam vulneráveis por 1d4 rodadas e caídas (Fort CD For reduz para vulneráveis por 1 rodada). Criaturas que já estavam vulneráveis, inclusive por este efeito, ficam desprevenidas pelo mesmo tempo.",
  ),
  power(
    "victorious-shout",
    "Brado Vitorioso",
    ["power:frightening-shout", "power:enemy-blood"],
    "Quando faz um acerto crítico ou reduz um inimigo a 0 ou menos PV enquanto está em fúria, você pode usar um dos seus poderes de brado como ação livre.",
  ),
  power(
    "steel-enigma",
    "Enigma do Aço",
    ["class-level:17"],
    "Após tantas lutas e matanças, você descobriu que a verdadeira força não reside na arma, mas na mão de quem a empunha. Se estiver empunhando uma arma mundana, você recebe +5 em testes de ataque e causa dois dados extras de dano do mesmo tipo.",
  ),
  power(
    "spiritualist",
    "Espiritualista",
    ["attribute:wisdom:2", "power:spirit-totem", "class-level:6"],
    "Você recebe +1 PM a cada nível ímpar. Além disso, aprende e pode lançar uma magia adicional definida pelo seu animal totêmico (atributo-chave Sabedoria) e pode lançá-la e sustentá-la mesmo em fúria. As magias são: Coruja (Augúrio), Corvo (Voz Divina), Falcão (Mapear), Grifo (Físico Divino), Lobo (Localização), Raposa (Camuflagem Ilusória), Tartaruga (Vestimenta da Fé), Urso (Soco de Arsenal).",
  ),
  power(
    "bestial-fury",
    "Fúria Bestial",
    [],
    "Enquanto você está em fúria, o dano das suas armas naturais aumenta em dois passos e o multiplicador de crítico delas aumenta em +1.",
  ),
  power(
    "elemental-fury",
    "Fúria Elemental",
    ["power:spirit-totem", "class-level:11"],
    "Escolha um elemento entre ácido, eletricidade, fogo ou frio. Uma vez feita, essa escolha não pode ser mudada. Enquanto está em fúria e faz um ataque em que aplique seus benefícios, você causa +1d12 pontos de dano do tipo escolhido.",
  ),
  power(
    "ruthless",
    "Impiedoso",
    [],
    "Você recebe +2 em testes de ataque, rolagens de dano e na CD de suas habilidades contra criaturas vulneráveis.",
  ),
  power(
    "summon-ancestors",
    "Invocar os Ancestrais",
    ["power:spirit-totem", "class-level:11"],
    "Você pode gastar uma ação completa e 2 PM para invocar 1d4+1 ancestrais capangas em espaços desocupados em alcance curto. Eles têm Defesa igual à sua, 1 PV, são incorpóreos e falham automaticamente em qualquer teste de resistência ou oposto. Você pode gastar uma ação de movimento para fazê-los se mover (deslocamento 9m). Cada ancestral fornece um bônus cumulativo de +2 em rolagens de dano a um personagem adjacente e, uma vez por rodada, quando faz a ação agredir, você pode gastar um ancestral pra fazer um ataque adicional.",
  ),
  power(
    "manifest-totem",
    "Manifestar Totem",
    ["power:spirit-totem", "class-level:7"],
    "Escolha um tipo de parceiro entre assassino, atirador, combatente, fortão, guardião, perseguidor ou montaria. Uma vez feita, essa escolha não pode ser mudada. Você pode gastar 3 PM e uma ação de movimento para invocar uma manifestação espiritual de seu animal totêmico até o fim da cena. Ele é um parceiro veterano do tipo escolhido.",
  ),
  power(
    "guttural-recovery",
    "Recuperação Gutural",
    ["power:bronze-soul", `power:${SHOUT_POWERS.join("-or-")}`],
    "Quando usa um brado enquanto está em fúria, você recebe uma quantidade de PV temporários igual à metade do seu nível + sua Força.",
  ),
  power(
    "supernatural-regeneration",
    "Regeneração Sobrenatural",
    ["attribute:constitution:5", "power:primal-vigor", "class-level:5"],
    "Enquanto está em fúria e com menos da metade de seus PV máximos, você tem Cura Acelerada 5.",
  ),
  power(
    "retaliation",
    "Revide",
    ["power:frenzy", "class-level:11"],
    "Uma vez por rodada, quando sofre dano de um ataque corpo a corpo enquanto está em fúria, você pode gastar 2 PM para fazer um ataque corpo a corpo contra a criatura que o atacou, desde que ela esteja em seu alcance.",
  ),
  power(
    "savage-rigidity",
    "Rigidez Selvagem",
    [],
    "Enquanto está em fúria, você soma o bônus da fúria na Defesa, em Fortitude e em RD.",
  ),
  power(
    "bloodthirst",
    "Sede Sanguinária",
    ["power:enemy-blood", "class-level:5"],
    "Enquanto está em fúria, quando faz um acerto crítico ou reduz um inimigo a 0 PV ou menos, você recupera 10 PV e 2 PM.",
  ),
];
