import { power } from "./helper.js";

// Novos poderes de arcanista (Heróis de Arton, pp. 54–56).
export const heroesArcanistPowers = [
  power(
    "chain-the-fallen",
    "Agrilhoar os Caídos",
    ["class-level:3"],
    "Quando uma de suas magias de necromancia reduz os PV de um inimigo vivo a 0 ou menos, você pode aprisionar uma parte de seu espírito, que então fica flutuando ao seu redor. Para cada espírito, você recebe +2 na Defesa e em testes de resistência. Quando lança uma magia de dano, você pode libertar um espírito para causar +2d6 pontos de dano de trevas. Você pode acumular um máximo de espíritos simultâneos igual ao seu atributo-chave e eles permanecem ao seu redor até serem libertados ou até o fim do dia.",
  ),
  power(
    "arcane-alchemy",
    "Alquimia Arcana",
    ["trained:craft-alchemist"],
    "A CD para resistir aos preparados alquímicos e poções que você usa aumenta em +1 para cada círculo de magia a que você tiver acesso.",
  ),
  power(
    "celestial-apotheosis",
    "Apoteose Celestial",
    ["power:superior-heritage", "bloodline:blessed", "class-level:17"],
    "Sua conexão com o divino se torna ainda mais profunda, às custas de uma fração de sua mortalidade. Você recebe +1 em Sabedoria e aprende uma magia divina de cada círculo a que tenha acesso. Entretanto, sua Constituição diminui em –1.",
    { effect: { attributeBonus: { wisdom: 1, constitution: -1 } } },
  ),
  power(
    "draconic-apotheosis",
    "Apoteose Dracônica",
    ["power:superior-heritage", "bloodline:draconic", "class-level:17"],
    "A influência de sua magia dracônica se torna cada vez mais evidente, tornando-o mais e mais próximo dos dragões. As magias do seu elemento escolhido causam +1 ponto de dano por dado e, contra criaturas imunes a esse elemento, ainda causam metade do dano. Contudo, você não pode mais lançar magias do tipo oposto ao seu elemento escolhido (fogo para frio e ácido para eletricidade).",
  ),
  power(
    "fey-apotheosis",
    "Apoteose Feérica",
    ["power:superior-heritage", "bloodline:fey", "class-level:17"],
    "Sua natureza feérica se acentua, mas isso o afasta do mundo dos mortais. Sempre que um ou mais inimigos falharem em um teste de Vontade contra uma de suas magias, você recebe 1 PM temporário cumulativo que dura até o fim da cena. Se a magia é de encantamento ou ilusão, em vez disso você recebe 2 PM temporários. Em ambos os casos, o ganho é limitado pelo total de PM gasto na magia. Contudo, você não pode mais lançar magias de convocação e necromancia.",
  ),
  power(
    "red-apotheosis",
    "Apoteose Rubra",
    ["power:superior-heritage", "bloodline:red", "class-level:17"],
    "Você acolheu a corrupção rubra em seu ser — uma escolha que pode ser percebida por todos ao redor. Escolha uma magia que cause dano de cada círculo a que tem acesso. O tipo de dano dessas magias muda para psíquico. Além disso, quando lança uma magia de dano psíquico, você soma seu total de poderes da Tormenta na rolagem de dano. Este poder conta como um poder da Tormenta (exceto para perda de Carisma).",
  ),
  power(
    "front-line-arcanist",
    "Arcanista de Linha de Frente",
    [],
    "Quando você lança uma magia, criaturas adjacentes sofrem –2 em seus testes de resistência contra ela e, se ela causar dano, causa um dado extra do mesmo tipo.",
  ),
  power(
    "toad-wings",
    "Asas de Sapo",
    ["trained:craft-alchemist"],
    "Você pode empunhar dois catalisadores diferentes em uma mão ao mesmo tempo e, quando lança uma magia, pode gastar ambos para aplicar seus efeitos.",
  ),
  power(
    "arcane-contingency",
    "Contingência Arcana",
    ["spell:runa-de-protecao"],
    "Quando lança Runa de Proteção com o aprimoramento que muda o alvo para “você”, você pode substituir o componente material da magia por uma penalidade em PM igual ao círculo da magia inscrita na runa.",
  ),
  power(
    "superior-counterspell",
    "Contramágica Superior",
    ["power:improved-counterspell", "class-level:9"],
    "Quando anula uma magia com uma contramágica, você recebe uma quantidade de PM temporários igual ao círculo da magia anulada (limitada pelos PM que gastou para anular).",
  ),
  power(
    "summoning-specialist",
    "Especialista em Invocações",
    [],
    "Você soma seu atributo-chave na Defesa de suas criaturas conjuradas por habilidades mágicas (incluindo capangas) e a ação necessária para comandá-las diminui em um passo (de padrão para movimento e de movimento para livre). Contudo, cada comando só pode ser executado uma vez por rodada.",
  ),
  power(
    "improved-familiar",
    "Familiar Aprimorado",
    ["power:familiar", "class-level:5"],
    "Seu familiar pode falar e passa a fornecer um segundo benefício, escolhido entre os tipos comuns de familiares (Tormenta20, p. 38).",
  ),
  power(
    "special-ingredient",
    "Ingrediente Especial",
    ["power:witch-cauldron", "class-level:5"],
    "Quando usa uma poção, você pode usar um catalisador e aplicar seus efeitos a ela.",
  ),
  power(
    "performative-magic",
    "Magia Performática",
    ["attribute:charisma:1", "trained:performance"],
    "Quando lança uma magia diante de uma ou mais criaturas inteligentes (Int –3 ou mais), você pode fazer um teste de Atuação (CD 20 + custo em PM da magia) para lançá-la de forma impressionante. Se você passar, a CD da magia aumenta em +1. Esse bônus aumenta em +1 para cada 10 pontos pelos quais o teste passar da CD. Se falhar, a magia não funciona.",
  ),
  power(
    "sudden-memory",
    "Memória Súbita",
    ["path:wizard"],
    "Escolha uma de suas magias que não esteja memorizada. Você pode gastar uma ação de movimento para memorizar essa magia até o fim da cena. Se fizer isso, uma de suas outras magias memorizadas, a sua escolha, deixa de estar memorizada.",
  ),
  power(
    "own-blood",
    "O Próprio Sangue",
    ["path:sorcerer"],
    "Se você aprender novamente como feiticeiro uma magia que já possa lançar por uma habilidade qualquer (como uma habilidade de raça ou um poder concedido), a CD para resistir a ela aumenta em +2.",
  ),
  power(
    "split-ray",
    "Raio Dividido",
    ["power:arcane-ray", "class-level:5"],
    "Você pode usar Raio Arcano como uma ação completa, em vez de padrão. Se fizer isso, ele afeta um número de alvos igual ao seu atributo-chave.",
  ),
  power(
    "mana-siphon",
    "Sifão de Mana",
    ["class-level:17"],
    "Quando você lança uma magia e pelo menos um inimigo falha no teste de resistência contra ela, você recupera uma quantidade de pontos de mana igual ao círculo da magia (limitada pelo total de PM gastos nela).",
  ),
  power(
    "swift-weave",
    "Trama Célere",
    ["class-level:9"],
    "Uma vez por rodada, quando usa uma ação padrão para lançar uma magia, você pode gastar 2 PM para fazer uma conjuração dupla. Isso permite que você lance uma segunda magia de 1º círculo como ação livre, pagando seu custo em PM como normal.",
  ),
  power(
    "impossible-transliteration",
    "Transliteração Impossível",
    ["power:arcane-scribe"],
    "Quando usa um pergaminho de uma magia que conheça, você recebe +2 PM para gastar em aprimoramentos e a magia não pode ser anulada por contramágica.",
  ),
];
