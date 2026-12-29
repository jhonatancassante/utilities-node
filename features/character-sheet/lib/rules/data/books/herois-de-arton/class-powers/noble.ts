import { power } from "./helper.js";

// Novos poderes de nobre (Heróis de Arton, pp. 75–76).
export const heroesNoblePowers = [
  power(
    "elite-agent",
    "Agente de Elite",
    ["power:noble-title", "class-level:11"],
    "Você recebe um agente especial, um parceiro veterano que fornece os benefícios de um parceiro a sua escolha (Tormenta20, p. 260) ou um poder de outra classe, cujos pré-requisitos você cumpra (para efeitos de nível na classe desse poder, considere seu nível de nobre −4). No início de cada aventura, você pode trocar seu agente.",
  ),
  power(
    "field-commander",
    "Comandante de Campo",
    ["class-level:5"],
    "Seus capangas recebem +2 nas rolagens de dano e um bônus na Defesa igual ao seu Carisma. Além disso, quando contrata ou recebe capangas por qualquer motivo, você recebe um capanga adicional do mesmo tipo.",
  ),
  power(
    "entourage",
    "Comitiva",
    ["class-level:5"],
    "Seu limite de parceiros aumenta em +1. A partir do 11º nível, esse limite aumenta em +1 adicional.",
  ),
  power(
    "battle-speech",
    "Discurso de Batalha",
    [],
    "Em seu primeiro turno de um combate, você pode gastar uma ação completa e fazer um teste de Diplomacia ou Intimidação. Se fizer isso, para cada 10 pontos no resultado do teste, você e seus aliados em alcance curto recebem 2 PM temporários. Esses PM temporários desaparecem no fim da cena.",
  ),
  power(
    "court-gossip",
    "Fofocas da Corte",
    ["trained:insight", "trained:investigation"],
    "Quando chega em um ambiente social (taverna, acampamento militar, praça de vila, salão de castelo etc.), você pode gastar 1 hora para se inteirar das “novidades”. A critério do mestre, você recebe uma informação útil sobre os habitantes ou acontecimentos locais. Além disso, recebe 4d6 dados de auxílio. Sempre que faz um teste de perícia baseada em Carisma nesse ambiente, você pode gastar um desses dados e adicionar como um bônus no teste.",
  ),
  power(
    "personal-guard",
    "Guarda Pessoal",
    ["class-level:5"],
    "Você recebe um pelotão de infantaria (p. 241) veterano que atua como seu guarda-costas. No 11º nível, o pelotão se torna um parceiro mestre. Se perder seu pelotão de infantaria, você pode arregimentar outro após uma semana.",
  ),
  power(
    "aristocratic-hedonism",
    "Hedonismo Aristocrático",
    [],
    "Uma vez por dia, você pode gastar 1 hora e um valor a sua escolha entre T$ 100, T$ 500 e T$ 2.000 em luxos como comida, bebida e apresentações artísticas. Se tiver gastado T$ 100, você recebe 4 PM temporários por patamar, que duram até o fim do dia. Se tiver gastado T$ 500, o ganho aumenta para 5 PM por patamar e, se tiver gastado T$ 2.000, para 6 PM por patamar.",
  ),
  power(
    "incite-violence",
    "Instigar Violência",
    ["trained:war", "class-level:11"],
    "Uma vez por rodada por aliado, quando um aliado em alcance curto faz um acerto crítico em um inimigo, você pode gastar 3 PM para que esse aliado faça mais um ataque contra o mesmo inimigo.",
  ),
  power(
    "inspire-charge",
    "Insuflar Investida",
    ["power:strategist"],
    "Quando faz uma investida, você pode gastar 1 PM por aliado a sua escolha em alcance curto. Se fizer isso, a próxima investida que cada um desses aliados fizer até o início do seu próximo turno causa +2d8 pontos de dano.",
  ),
  power(
    "magical-legacy",
    "Legado Mágico",
    ["class-level:11"],
    "Você recebe um item mágico menor a sua escolha, como um presente ou uma herança de família. No início de cada aventura, você pode substituir esse item por outro. A partir do 14º nível, quando substitui o item pode escolher um item mágico médio e, a partir do 17º nível, um item mágico maior.",
  ),
  power(
    "energetic-leader",
    "Líder Enérgico",
    ["trained:initiative"],
    "Você soma seu Carisma em Iniciativa. Além disso, se for o primeiro na iniciativa, em seu primeiro turno você pode usar uma habilidade de nobre com execução de ação de movimento ou padrão como ação livre.",
  ),
  power(
    "ruthless-leader",
    "Líder Impiedoso",
    ["class-level:5"],
    "Sempre que um aliado sob efeito da sua habilidade Gritar Ordens fizer um acerto crítico ou reduzir um inimigo para 0 PV ou menos, você recupera 1 PM.",
  ),
  power(
    "distinguished-lineage",
    "Linhagem Distinta",
    ["class-level:17"],
    "Você descende de uma família ilustre — ou, por suas ações, tornou sua família ilustre. Seja como for, o nome de sua família o inspira a grandes feitos. Quando você usa Orgulho, o custo da habilidade diminui em –1 PM. Além disso, uma vez por cena, quando usa Orgulho, você pode gastar +5 PM. Se fizer isso, o bônus fornecido pela habilidade dobra e, ao fazer o teste de perícia afetado por ela, você rola dois dados e usa o melhor resultado.",
  ),
  power(
    "aggressive-orders",
    "Ordens Agressivas",
    ["class-level:5"],
    "Quando você usa Gritar Ordens, a habilidade também soma seu bônus na primeira rolagem de dano dos aliados até o início do seu próximo turno.",
  ),
  power(
    "encouraging-orders",
    "Ordens Encorajadoras",
    ["class-level:5"],
    "Quando você usa Gritar Ordens, a habilidade também fornece 10 PV temporários cumulativos. Esses pontos desaparecem no fim da cena.",
  ),
  power(
    "effective-words",
    "Palavras de Efeito",
    ["class-level:5"],
    "Você soma seu Carisma no dano de sua habilidade Palavras Afiadas e a ação necessária para usá-la diminui em um passo (de completa para padrão, de padrão para movimento).",
  ),
  power(
    "resonant-words",
    "Palavras Ressonantes",
    ["class-level:5"],
    "Quando você usa Palavras Afiadas, sempre que rolar o resultado máximo ou um ponto abaixo do máximo em um dado da habilidade (por exemplo, um 5 ou 6 ao rolar 1d6), role um dado extra.",
  ),
  power(
    "impeccable-protocol",
    "Protocolo Impecável",
    ["trained:nobility", "power:court-game"],
    "Quando chega em um ambiente social (veja Fofocas da Corte), você pode gastar 2 PM e fazer um teste de Nobreza (CD 20). Se passar, porta-se da maneira ideal para a situação, o que melhora a atitude de todas as criaturas em relação a você em uma categoria. Se passar por 10 ou mais, a critério do mestre você pode receber possibilidades de interação que normalmente não teria — por exemplo, ao chegar em um acampamento militar ou castelo, pode ser convidado para falar com o general ou o nobre comandante.",
  ),
  power(
    "seneschal",
    "Senescal",
    ["class-level:5"],
    "Você recebe +1 por patamar em testes de perícia para resolver ações de base, domínio ou negócio e, uma vez por turno dessas estruturas, pode executar uma ação de estrutura adicional.",
  ),
  power(
    "clear-voice",
    "Voz Límpida",
    [],
    "Quando você usa uma habilidade de nobre que afete um ou mais aliados, o custo dessa habilidade diminui em –1 PM (isso não reduz efeitos baseados no custo em PM pago).",
  ),
];
