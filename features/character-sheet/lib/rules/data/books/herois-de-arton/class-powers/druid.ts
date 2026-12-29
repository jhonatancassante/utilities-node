import { power } from "./helper.js";

// Novos poderes de druida (Heróis de Arton, pp. 66–67). Poderes que exigem um
// "druida de <divindade>" usam o requisito `druid-of:<id>`.
export const heroesDruidPowers = [
  power(
    "traditional-weapon",
    "Arma Tradicional",
    ["druid-of:arton", "class-level:5"],
    "Quando faz um ataque com uma foice, você pode gastar 2 PM para lançar uma magia de ácido, eletricidade, fogo ou frio com execução de movimento, padrão ou completa como ação livre. Considere que a mão da arma está livre para lançar essa magia.",
  ),
  power(
    "twilight-auspice",
    "Auspício do Crepúsculo",
    ["druid-of:tenebra"],
    "Você pode gastar 1 PM para cobrir uma de suas armas com sombras até o fim da cena. A arma causa +1d6 pontos de dano de trevas. Se você estiver sob efeito de escuridão, sempre que acertar um ataque com ela em combate, recebe 5 PV temporários cumulativos.",
  ),
  power(
    "dawn-auspice",
    "Auspício da Madrugada",
    ["druid-of:tenebra"],
    "Você pode gastar 1 PM para impor uma penalidade de –1 em testes de perícia e na CD de habilidades de criaturas a sua escolha em alcance curto por 1 rodada. Se você estiver sob efeito de escuridão, a penalidade se torna –2.",
  ),
  power(
    "midnight-auspice",
    "Auspício da Meia-Noite",
    ["druid-of:tenebra"],
    "Você pode gastar uma ação de movimento e 2 PM para aumentar a CD das suas habilidades de druida em +1 até o fim da cena. Se você usar este poder sob efeito de escuridão, o bônus na CD se torna +2.",
  ),
  power(
    "wild-feast",
    "Banquete Selvagem",
    ["druid-of:megalokk", "power:wild-shape"],
    "Se você estiver em forma selvagem e gastar uma ação padrão para devorar um pedaço de uma criatura inconsciente que esteja com 0 PV ou menos (exceto construtos e seres incorpóreos), recebe +2 em Força, +5 em Intimidação e 2 PV temporários por nível até o fim da cena. Se a criatura é do tipo lacaio, ela morre.",
  ),
  power(
    "circle-of-life",
    "Ciclo da Vida",
    [],
    "Uma vez por cena, você pode gastar uma ação padrão para fazer um cadáver em alcance curto se decompor instantaneamente. Se fizer isso, você recebe +2 pontos de mana por ND que a criatura tinha em vida. Esses PM adicionais duram até o fim do dia.",
  ),
  power(
    "aberrant-companion",
    "Companheiro Aberrante",
    ["druid-of:aharadak", "power:animal-companion", "class-level:6"],
    "Escolha um de seus companheiros animais. Ele recebe o tipo aberrante, ganhando os bônus de seu nível. Um parceiro aberrante fornece os benefícios a seguir. Iniciante: uma vez por rodada, você pode gastar 1 PM para disparar um pulso mental contra uma criatura em alcance curto; ela sofre 2d6 pontos de dano psíquico ou perde 1d4 PM, a sua escolha. Veterano: você também pode gastar 2 PM para causar 4d6 pontos de dano ou fazer a criatura perder 2d4 PM. Mestre: você também pode gastar 4 PM para causar 6d6 pontos de dano ou fazer a criatura perder 3d4 PM.",
  ),
  power(
    "elemental-companion",
    "Companheiro Elemental",
    ["druid-of:arton", "power:animal-companion"],
    "Escolha um de seus companheiros animais. Ele recebe o tipo destruidor, ganhando os bônus de seu nível. Se você possuir o suplemento Ameaças de Arton, em vez disso ele pode se tornar também um parceiro aquin’ne, t’peel, pakk ou terrier (também ganhando o bônus de seu nível).",
  ),
  power(
    "elemental-eruption",
    "Erupção Elemental",
    ["power:elemental-form"],
    "Se você estiver em forma elemental, pode gastar uma ação de movimento e 2 PM. Se fizer isso, seu próximo ataque com uma arma natural realizado nessa cena afeta todas as criaturas em um cone de 6m (faça um único ataque corpo a corpo e compare o resultado com a Defesa de cada criatura na área) e causa dois dados de dano extras.",
  ),
  power(
    "force-of-nature",
    "Força da Natureza",
    ["power:superior-wild-shape", "class-level:17"],
    "Se estiver em forma selvagem, você pode gastar 4 PM para se cobrir de terra e raízes, como um elemental da própria terra, até o fim da cena. Nesse estado, você recebe +4 em um atributo a sua escolha.",
  ),
  power(
    "aberrant-form",
    "Forma Aberrante",
    ["druid-of:aharadak", "power:wild-shape"],
    "Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma aberrante. Nessa forma, você conta como se tivesse dois poderes da Tormenta adicionais (exceto para perda de Carisma).",
  ),
  power(
    "shoal-form",
    "Forma de Cardume",
    ["druid-of:oceano", "power:wild-shape"],
    "Quando usa Forma Selvagem, você pode gastar +1 PM para assumir a forma de um cardume de criaturas anfíbias com duração sustentada. Você recebe imunidade a manobras de combate, sofre apenas metade do dano de armas, pode entrar nos espaços ocupados por inimigos e criaturas no mesmo espaço que você ficam em condição ruim para lançar magias.",
  ),
  power(
    "elemental-form",
    "Forma Elemental",
    ["druid-of:arton", "power:wild-shape"],
    "Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma elemental. Escolha entre ácido, eletricidade, fogo ou frio. Você recebe imunidade ao tipo de dano escolhido e vulnerabilidade ao tipo oposto. Além disso, o alcance de suas armas naturais aumenta em +1,5m e elas causam dano do tipo escolhido (em vez de seu dano normal).",
  ),
  power(
    "skeletal-form",
    "Forma Esquelética",
    ["druid-of:tenebra", "power:wild-shape"],
    "Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma esquelética. Seu tipo muda para morto-vivo e você recebe redução de corte, frio e perfuração 5 e imunidade a efeitos de cansaço, metabólicos e de veneno. Por fim, você sofre dano por efeitos mágicos de cura de luz (Vontade CD do efeito reduz à metade) e recupera PV com dano de trevas.",
  ),
  power(
    "plant-form",
    "Forma Vegetal",
    ["druid-of:allihanna", "power:wild-shape"],
    "Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma vegetal. Você recebe RD 5/corte ou fogo e Natureza Vegetal (fica imune a atordoamento e metamorfose, mas é afetado por efeitos que afetem plantas monstruosas — se o efeito não tiver um teste de resistência, você tem direito a um teste de Fortitude).",
  ),
  power(
    "venomous-instinct",
    "Instinto Venenoso",
    ["power:heart-of-wild"],
    "Você pode usar Sab como atributo-chave de venenos (em vez de Int). Além disso, em Forma Selvagem, pode aplicar venenos de contato em suas armas naturais como ação livre.",
  ),
  power(
    "instant-metamorphosis",
    "Metamorfose Instantânea",
    ["power:wild-shape", "class-level:11"],
    "Uma vez por rodada, quando usa Forma Selvagem, você pode gastar +2 PM para usar essa habilidade como ação livre.",
  ),
  power(
    "nature-oracle",
    "Oráculo da Natureza",
    ["power:mystic-shaman", "class-level:11"],
    "Você pode gastar uma ação de movimento para se conectar com as energias naturais do mundo. Enquanto você permanecer no mesmo lugar, a CD para resistir a suas magias aumenta em +2 e, sempre que você lança uma magia, recebe 2 PM para gastar em aprimoramentos. Se você estiver em um ambiente urbano, a ação necessária para usar este poder muda para completa.",
  ),
  power(
    "elemental-speaker",
    "Orador dos Elementos",
    [],
    "Você aprende e pode lançar uma magia de dano de ácido, eletricidade, fogo ou frio, arcana ou divina, de qualquer círculo que possa lançar. Além disso, você pode aprender magias arcanas de ácido, eletricidade, fogo ou frio como se fossem divinas.",
  ),
  power(
    "fungal-protection",
    "Proteção Fúngica",
    ["power:heart-of-wild"],
    "Você pode gastar 1 PM para cobrir seu corpo de esporos com duração sustentada. Nesse estado, sempre que você sofrer um ataque corpo a corpo de uma criatura adjacente, ela perde 1d8 PV. A cada quatro níveis acima do 1º, você pode gastar +1 PM quando usa este poder para aumentar a perda de vida em +1d8. Veneno.",
  ),
  power(
    "repugnant-transformation",
    "Transformação Repugnante",
    ["power:aberrant-form"],
    "Quando usa Forma Selvagem, você pode gastar +2 PM. Se fizer isso, inimigos em alcance curto sofrem 1d6 pontos de dano psíquico para cada poder da Tormenta que você possui e ficam alquebrados e frustrados (Vontade CD Sab reduz à metade e evita as condições).",
  ),
  power(
    "mystic-shaman",
    "Xamã Místico",
    ["not-power:wild-shape"],
    "Você recebe +1 PM por nível de druida, pode aprender e lançar magias de uma escola adicional e a CD para resistir a suas magias aumenta em +1.",
  ),
];
