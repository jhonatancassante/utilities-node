import type {
  FeatureDescription,
  FeatureDescriptions,
} from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";

// Habilidades das classes variantes (Heróis de Arton, pp. 22–45). Ids que
// repetem os da classe básica (Briga, Evasão, Baluarte…) usam a descrição dela.

const scaled = (
  entries: number[],
  idFor: (value: number) => string,
  nameFor: (value: number) => string,
  descriptionFor: (value: number) => string,
): Record<string, FeatureDescription> =>
  Object.fromEntries(
    entries.map((value) => [
      idFor(value),
      { name: nameFor(value), description: descriptionFor(value) },
    ]),
  );

const demoralize = scaled(
  [1, 2, 3, 4, 5],
  (value) => `demoralize-${value}`,
  (value) => `Desmoralizar (–${value})`,
  (value) =>
    `Você aprende e pode lançar Perdição, usando seus aprimoramentos como se tivesse acesso aos círculos de um clérigo de seu nível, mas apenas em criaturas inteligentes (Int –3 ou maior). Não é uma habilidade mágica (magia simulada). Penalidade atual: –${value}.`,
);

const emulsions = scaled(
  [1, 2, 3],
  (value) => `emulsion-${value}`,
  (value) => `Fabricar Emulsão (${value} encanto${value > 1 ? "s" : ""})`,
  (value) =>
    `Você fabrica emulsões, óleos que concedem ${value} encanto(s) a um item até o fim da cena (ação padrão, sem custo adicional, contando no limite de encantos do item). Custo de fabricação e CD: 1 encanto, T$ 250 e CD 25; 2 encantos, T$ 750 e CD 30; 3 encantos, T$ 1.500 e CD 35. Emulsões não são comercializadas.`,
);

const necrology = scaled(
  [2, 3, 4, 5],
  (value) => `necrology-${value}`,
  (value) => `Necrologia (+${value})`,
  (value) =>
    `Você recebe +${value} em Cura, Fortitude e na CD para resistir às suas magias de necromancia. A cada cinco níveis, o bônus aumenta em +1.`,
);

const litany = scaled(
  [1, 2, 3, 4, 5],
  (value) => `combat-litany-${value}`,
  (value) => `Ladainha de Combate (+${value})`,
  (value) =>
    `Com uma ação padrão e 2 PM, você gera uma aura sustentada de 9 m: você e os aliados dentro dela recebem +${value} em testes de ataque, rolagens de dano e Defesa. A cada quatro níveis, você pode gastar +2 PM para aumentar os bônus em +1. Conta como Aura Sagrada para pré-requisitos e efeitos de poderes de paladino.${
      value >= 2
        ? " A partir do 5º nível, você e os aliados causam +1d8 de dano de luz contra devotos de deuses que canalizam apenas energia negativa e criaturas malignas."
        : ""
    }${value >= 3 ? " A partir do 9º nível, as armas na aura recebem o encanto veloz." : ""}`,
);

const sequences = scaled(
  [2, 4, 6, 8, 10],
  (value) => `special-sequence-${value}`,
  (value) => `Sequência Especial (+${value})`,
  (value) =>
    `Você gasta 2 PM para iniciar uma sequência de movimentos inovadores. Cada vez que ataca com uma arma que ainda não usou na sequência, recebe +1 em testes de ataque e rolagens de dano, cumulativo até +${value}. A cada 4 níveis, você pode gastar +1 PM para aumentar o limite em +2. A sequência termina ao fim da cena ou se você ficar 1 rodada sem trocar de arma.`,
);

const dodges = scaled(
  [2, 3, 4, 5],
  (value) => `duel-${value}-plus`,
  (value) => `Duelo (+${value})`,
  (value) =>
    `Você gasta 2 PM para escolher um oponente em alcance curto e receber +${value} em testes de ataque e rolagens de dano contra ele até o fim da cena; se atacar outro oponente, o bônus termina. A cada cinco níveis, você pode gastar +1 PM para aumentar o bônus em +1.`,
);

export const classVariantFeatureDescriptions: FeatureDescriptions = {
  ...demoralize,
  ...emulsions,
  ...necrology,
  ...litany,
  ...sequences,
  ...dodges,
  // Alquimista
  "personal-laboratory": {
    name: "Laboratório Pessoal",
    description:
      "Você começa o jogo com instrumentos de alquimista aprimorados e 10 itens alquímicos com preço total de até T$ 300. Seu Ofício inicial é alquimista.",
  },
  "alchemist-initiate": {
    name: "Alquimista Iniciado",
    description:
      "Você recebe o poder de inventor Alquimista Iniciado (Tormenta20, p. 68).",
  },
  "basic-mixture": {
    name: "Mistura Básica",
    description:
      "Você pode usar catalisadores em itens alquímicos como se fossem magias.",
  },
  "quick-application": {
    name: "Aplicação Rápida",
    description:
      "Você pode gastar uma ação completa e 2 PM para usar dois preparados alquímicos ao mesmo tempo. Precisa tê-los em mãos ou poder sacá-los como ação livre.",
  },
  "bottled-magic": {
    name: "Magia Engarrafada",
    description: "Você pode usar Mistura Básica e Aplicação Rápida em poções.",
  },
  "alchemical-odors": {
    name: "Odores Alquímicos",
    description:
      "Você pode gastar uma ação completa para detectar itens alquímicos e poções em alcance médio, descobrindo o tipo e o uso geral dos itens e, nas poções, a magia e os PM gastos.",
  },
  "master-alchemist": {
    name: "Mestre Alquimista",
    description:
      "Você recebe o poder de inventor Mestre Alquimista (Tormenta20, p. 69).",
  },
  "efficient-bombardment": {
    name: "Bombardeio Eficiente",
    description:
      "Quando usa um preparado alquímico ou poção que causa dano, você pode gastar 1 PM para que o item ignore 10 pontos da redução de dano das criaturas atingidas.",
  },
  "philosophers-stone": {
    name: "Pedra Filosofal",
    description:
      "Você recebe uma pedra filosofal. Enquanto estiver com ela, tem Cura Acelerada 10 e rola dois dados em testes de Fortitude, usando o melhor. Você pode sacrificá-la para dar a você ou a um aliado em alcance curto reduzido a 0 PV (ou morto) o efeito básico de Segunda Chance, reconstruindo o corpo. Só pode ter uma por vez; refazê-la custa 1 semana e T$ 18.000.",
  },
  // Atleta
  "athletic-feat": {
    name: "Façanha Atlética",
    description:
      "Ao fazer um teste de perícia, você pode gastar PM à sua escolha (limitados pela sua Força); para cada PM, recebe +2 no teste.",
  },
  "athletic-throw": {
    name: "Arremesso Atlético",
    description:
      "O alcance de seus ataques com armas de arremesso aumenta em um passo e você pode usar o dano da Briga no lugar do dano da arma. A partir do 10º nível, seus ataques com armas de arremesso contam como desarmados para suas habilidades de lutador.",
  },
  "muscular-might": {
    name: "Poderio Muscular",
    description:
      "Você aprende e pode lançar Primor Atlético, mas apenas em si mesmo. Não é uma habilidade mágica (magia simulada).",
  },
  "taller-and-faster": {
    name: "Mais Alto e Mais Rápido",
    description:
      "Seu deslocamento aumenta em +3 m e você recebe deslocamento de escalada e natação igual à metade do normal (se já os tem, eles aumentam em +3 m). Esse nado não permite respirar debaixo d'água, mas você soma seu nível de atleta às rodadas para prender o fôlego.",
  },
  "athletic-discipline": {
    name: "Disciplina Atlética",
    description:
      "Quando falha em um teste de resistência, você pode gastar 2 PM para rolá-lo novamente usando Atletismo no lugar da perícia original.",
  },
  "ideal-body": {
    name: "Corpo Ideal (2d10)",
    description:
      "Você recebe imunidade a cansaço, condições de metabolismo e veneno, redução de dano 10, e seu dano desarmado e com armas de arremesso aumenta para 2d10 (criaturas Médias).",
  },
  // Burguês
  "means-of-production": {
    name: "Meios de Produção",
    description:
      "No início de cada aventura, você recebe T$ 100 em dinheiro, itens mundanos ou poções à sua escolha. O valor sobe para T$ 300 no patamar veterano, T$ 600 no campeão e T$ 1.000 no lenda.",
  },
  "monetary-power": {
    name: "Poder Monetário",
    description:
      "Ao usar uma habilidade com custo em PM, você pode consumir tibares de ouro (limitados pelo seu Carisma); cada TO paga 1 PM. Você consome até seu nível em TO por dia, e o dobro disso a partir do 5º nível.",
  },
  "born-dealer": {
    name: "Negociante Nato",
    description:
      "Ao chegar a uma comunidade, você pode gastar 1 dia fazendo contatos para um teste de Diplomacia (CD 20). Se passar, vende itens por 60% do preço (em vez de 50%), +10% para cada 10 pontos acima da CD, até 100%. Não se acumula com barganha.",
  },
  bribery: {
    name: "Suborno",
    description:
      "Você aprende e pode lançar Enfeitiçar (atributo-chave Carisma), como magia simulada. A CD aumenta em +2 se você consumiu ao menos 1 tibar de ouro para pagar seu custo.",
  },
  ostentation: {
    name: "Ostentação",
    description:
      "Você pode se beneficiar de um item vestido adicional. A CD de suas habilidades de burguês aumenta em +1 para cada item banhado a ouro, cravejado de gemas ou de mitral que você possuir (cumulativo).",
  },
  "nouveau-riche": {
    name: "Novo Rico",
    description:
      "Para cada item mágico vestido, você recebe +1 PM por nível de poder do item (após 1 dia de uso).",
  },
  tycoon: {
    name: "Magnata",
    description:
      "Quando usa Desmoralizar, a penalidade em testes de ataque também se aplica à CD das habilidades das criaturas afetadas. Ao consumir um tibar de ouro para pagar PM, você recebe 10 PV temporários cumulativos até o fim da cena.",
  },
  // Duelista
  "duel-school": {
    name: "Escola de Duelo",
    description:
      "No 2º nível, escolha em definitivo: Escola Ambidestra (empunhando duas armas, uma delas leve: +2 na Defesa e em Reflexos), Escola Clássica (arma corpo a corpo em uma mão e nada na outra: +2 em rolagens de dano) ou Escola de Tiro (proficiência com armas de fogo leves e de uma mão).",
  },
  "cape-tricks": {
    name: "Truques de Capa",
    description:
      "Com uma capa esvoaçante, você gasta 2 PM e a ação indicada para: Capa Inoportuna (livre; fintar com uma ação menor), Distração Oportuna (reação; +5 em Reflexos ou Vontade), Efeito Dramático (livre; +5 em perícia de Carisma), Impulso (livre; deslocamento +9 m e +5 em Acrobacia e Atletismo por 1 rodada), Paraquedas (reação; –6d6 no dano de queda) ou Rasgar a Capa (reação; metade do dano, destruindo a capa).",
  },
  "advanced-technique": {
    name: "Técnica Avançada",
    description:
      "No 10º nível, você aprende uma técnica conforme sua escola, que só usa enquanto estiver com ela. Ambidestra: uma vez por rodada, se uma criatura o ataca e erra, gaste 1 PM para atacá-la. Clássica: o dano da escola vira +5 e, uma vez por rodada, ao agredir você pode gastar 1 PM e, se um ataque for crítico, fazer um ataque adicional. Tiro: dano de armas de fogo +1 passo e alcance +1 categoria.",
  },
  "legendary-duelist": {
    name: "Duelista Lendário",
    description:
      "Ao atacar usando sua escola, você pode gastar 1 PM para rolar o ataque novamente. Quando um oponente o ataca enquanto você usa sua escola, pode gastar 1 PM para forçá-lo a rolar de novo (uma vez por ataque).",
  },
  // Ermitão
  "hermit-wild-empathy": {
    name: "Empatia Selvagem",
    description:
      "Como a do druida básico, mas você também pode se comunicar com criaturas vegetais não inteligentes (Int –4 ou –5) e com espíritos.",
  },
  "sacred-site": {
    name: "Sítio Sagrado",
    description:
      "No 3º nível, você assume uma área erma de 5 km de raio, sagrada para sua divindade. Se for destruída, você perde todos os PM até criar outro sítio. Aliados da Natureza: criaturas não inteligentes têm atitude melhor (animais amistosos e espíritos e monstros indiferentes no 7º nível, um passo melhor no 15º) e defendem o sítio. Terreno Associado: escolha um terreno (aquático, ártico, colina, deserto, floresta, montanha, pântano, planície ou subterrâneo); nele você soma sua Sabedoria (mínimo +1) em Furtividade, Percepção, Misticismo, Religião e Sobrevivência. No 7º nível e a cada quatro níveis, escolha outro terreno ou aumente um bônus em +2. Dentro do sítio, o Vínculo com a Terra passa a –2 PM. Caminhos Sagrados: sem redução de deslocamento por terreno difícil natural e CD para rastreá-lo +10. Base: o sítio conta como base básica, com metade do custo para aumentar e construir.",
  },
  "land-bond": {
    name: "Vínculo com a Terra",
    description:
      "Quando está em um terreno dos tipos de seu sítio sagrado, suas magias custam –1 PM (cumulativo com outras reduções).",
  },
  "weathered-by-climate": {
    name: "Temperado pelo Clima",
    description:
      "Você recebe RD 5 contra os danos dos terrenos associados ao sítio: aquático (eletricidade), ártico (frio), colina (impacto), deserto (fogo), floresta (corte), montanha (perfuração), pântano (ácido), planície (luz) e subterrâneo (trevas).",
  },
  "stone-axis": {
    name: "Eixo de Pedras",
    description:
      "Você cria um eixo de pedras em seu sítio. Uma vez por aventura, lança nele magias de custo total igual a seu nível + Sabedoria (execução de movimento, padrão ou completa). Até o fim da aventura, em terreno associado ao sítio, uma vez por rodada você descarrega uma delas como ação livre, sem custo.",
  },
  // Inovador
  "best-of-the-best": {
    name: "Do Bom e do Melhor",
    description:
      "Você começa com uma arma, armadura ou escudo superior à sua escolha, de até T$ 500. Entretanto, é não proficiente em qualquer arma, armadura ou escudo que não seja superior ou mágico.",
  },
  "sequential-bombardment": {
    name: "Bombardeio Sequencial",
    description:
      "Você pode usar a Sequência Especial ao usar itens alquímicos ou poções, aplicando o bônus de ataque acumulado à CD para resistir ao item.",
  },
  "defensive-acrobatics": {
    name: "Acrobacia Defensiva",
    description:
      "Quando sofre dano, você pode gastar 2 PM para fazer um teste de Acrobacia e subtrair o resultado do dano sofrido.",
  },
  "eccentric-mastery": {
    name: "Domínio Excêntrico",
    description:
      "Sempre que passar pelo menos uma semana carregando uma arma exótica ou de fogo superior ou mágica, você recebe proficiência nela.",
  },
  "revolutionary-technique": {
    name: "Técnica Revolucionária",
    description:
      "Você gasta 2 PM para, até o fim do combate, usar as armas empunhadas como se tivessem uma habilidade à escolha: adaptável, ágil, alongada, dupla ou versátil (para uma manobra escolhida). Ativar de novo encerra o efeito anterior.",
  },
  "unique-style": {
    name: "Estilo Único",
    description:
      "Escolha dois poderes de guerreiro ou de combate que possua: para eles, você ignora todos os requisitos e restrições relacionados a armas.",
  },
  // Machado de Pedra
  grunts: {
    name: "Grunhidos",
    description:
      "Você conhece apenas o idioma rústico de sua comunidade, além de uma palavra de valkar por nível de machado de pedra, e se comunica com grunhidos e sons simples.",
  },
  "stone-axe-weapons": {
    name: "Machado de Pedra",
    description:
      "Você não tem proficiência com armas simples; só sabe usar adaga, azagaia, clava, funda, lança, machadinha e tacape. No 9º nível, aprende uma arma simples ou marcial à escolha. Com arma natural, ataque desarmado ou essas armas, recebe +1 no ataque e no dano.",
  },
  "skin-loincloth": {
    name: "Tanga de Peles",
    description:
      "Você não tem proficiência com armaduras leves. Sem armadura, soma sua Constituição na Defesa. No 3º nível e a cada quatro níveis, recebe +1 na Defesa.",
  },
  "primitive-rage": {
    name: "Fúria Primitiva",
    description:
      "Sem armadura e empunhando uma arma de Machado de Pedra, o custo de sua Fúria cai em –1 PM. Uma vez por cena, ao entrar em fúria, você recebe PV temporários iguais ao seu nível + Constituição.",
  },
  "primal-resilience-3": {
    name: "Resiliência Primal (RD 3)",
    description:
      "Graças a seu vigor, você recebe redução de dano 3. A cada três níveis a RD aumenta em 3, até RD 15 no 17º nível.",
  },
  "rustic-rage": {
    name: "Fúria Rústica",
    description:
      "Ao entrar em fúria, você pode gastar 5 PM: durante a fúria recebe Cura Acelerada 10 (cumulativa) e, ao agredir, faz um ataque desarmado adicional.",
  },
  ...scaled(
    [1, 2, 3, 4, 5],
    (value) => `skin-loincloth-${value}`,
    (value) => `Tanga de Peles (Defesa +${value})`,
    (value) =>
      `Sem armadura, você soma sua Constituição na Defesa e recebe +${value} na Defesa (+1 no 3º nível e a cada quatro níveis seguintes).`,
  ),
  ...scaled(
    [6, 9, 12, 15],
    (value) => `primal-resilience-${value}`,
    (value) => `Resiliência Primal (RD ${value})`,
    (value) =>
      `Sua redução de dano aumenta para ${value} (máximo RD 15 no 17º nível).`,
  ),
  // Magimarcialista
  "martial-cadence": {
    name: "Cadência Magimarcial",
    description:
      "Sempre que lança uma magia de bardo você recebe uma carga arcana e, ao fazer a ação agredir, uma carga marcial. Acumula até seu Carisma de cada tipo; duram até o fim da cena.",
  },
  "magification-2": {
    name: "Magificação (+2)",
    description:
      "Com pelo menos 1 carga arcana e 1 marcial, você recebe +2 em testes de ataque e rolagens de dano e conta como sob Inspiração. A cada cinco níveis o bônus aumenta em +1.",
  },
  "martial-bravado": {
    name: "Bravado Magimarcial",
    description:
      "Ao lançar uma magia, você pode gastar 1 carga marcial para reduzir seu custo em –1 PM; ao atacar, pode gastar 1 carga arcana para receber +1d6 no dano.",
  },
  "defensive-dance": {
    name: "Dança Defensiva",
    description:
      "Ao fazer um teste de resistência, você pode gastar 1 carga marcial para receber +5; ao sofrer dano, pode gastar 1 carga arcana para receber redução de dano 10 contra ele.",
  },
  "sublime-art": {
    name: "Arte Sublime",
    description:
      "Ao usar Bravado Magimarcial ou Dança Defensiva, você pode gastar uma carga adicional do tipo exigido para dobrar o efeito.",
  },
  "victorious-crescendo": {
    name: "Crescendo Vitorioso",
    description:
      "No início de cada combate, você recebe 1 carga arcana e 1 marcial. Soma suas cargas marciais na CD de suas habilidades de bardo e as arcanas em ataques e dano.",
  },
  ...scaled(
    [3, 4, 5],
    (value) => `magification-${value}`,
    (value) => `Magificação (+${value})`,
    (value) =>
      `Com pelo menos 1 carga arcana e 1 marcial, você recebe +${value} em testes de ataque e rolagens de dano e conta como sob Inspiração.`,
  ),
  // Necromante
  "necromancer-path": {
    name: "Caminho do Necromante",
    description:
      "Você lança magias por uma conexão com a morte: pode aprender magias divinas de necromancia como se fossem arcanas, mas não magias de encantamento, e pelo menos metade das magias aprendidas deve ser de necromancia. Para lançar, gaste PV iguais ao círculo máximo que deseja usar; a conexão dura até o fim da cena. Atributo-chave: Inteligência.",
  },
  "speak-with-dead": {
    name: "Falar com Mortos",
    description:
      "Você pode usar Misticismo com mortos-vivos para mudar atitude e persuasão. A partir do 3º nível, com uma ação padrão e 1 PM, conversa com um cadáver em alcance curto (como Voz Divina, com o aprimoramento que dá um pouco de vida ao cadáver).",
  },
  "animate-corpse": {
    name: "Animar Cadáver",
    description:
      "Com uma ação completa e 3 PM, você anima o cadáver de uma criatura Pequena, Média ou Grande em alcance curto como parceiro iniciante de um tipo à sua escolha, que não conta no limite de parceiros (um por vez). Ao sofrer dano, pode sacrificá-lo para reduzir o dano à metade. No 7º nível gasta 6 PM para um parceiro veterano e, no 11º, 9 PM para um mestre.",
  },
  "necrotic-distortion": {
    name: "Distorção Necrótica",
    description:
      "Escolha uma magia conhecida de 1º círculo que não seja de necromancia: sua escola passa a ser necromancia, sem efeitos mecânicos além da troca.",
  },
  necropotence: {
    name: "Necropotência",
    description:
      "Ao estabelecer sua conexão com a morte, você pode gastar o dobro de PV; se fizer isso, ao reduzir inimigos vivos a 0 PV com magia de necromancia, recebe 2 PM temporários (máximo igual ao seu nível por cena).",
  },
  "dominion-over-death": {
    name: "Domínio sobre a Morte",
    description:
      "O custo em PM de suas magias de necromancia cai à metade (após aprimoramentos). Ao matar uma criatura viva com magia de necromancia, você pode gastar 2 PM para erguê-la como morto-vivo sob seu controle (como Servo Morto-Vivo, sem componente material), sem contar no limite de parceiros na cena.",
  },
  // Santo
  "saint-blessed": {
    name: "Abençoado",
    description:
      "Como o paladino básico, mas você não pode escolher ser um santo do bem.",
  },
  "healing-saint": {
    name: "Santo Curandeiro",
    description:
      "Com uma ação de movimento e PM à escolha (limitados pelo seu Carisma), o aliado em alcance médio com maior perda de PV recupera 2d8 PV de luz por PM. A partir do 6º nível, você também pode remover uma condição entre abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo.",
  },
  "spirit-vessel": {
    name: "Vaso do Espírito",
    description:
      "Ao fazer um teste de resistência, você pode gastar 1 PM para somar seu Carisma.",
  },
  martyr: {
    name: "Mártir",
    description:
      "Quando um aliado em alcance médio faz um teste de resistência, você pode gastar 1 PM para conceder a ele bônus igual ao seu Carisma. A partir do 12º nível, uma vez por cena, se ele falhar, você pode sofrer o efeito no lugar dele.",
  },
  "holy-pyre": {
    name: "Pira Santa",
    description:
      "Sob a Ladainha de Combate, com uma ação de movimento e PM à escolha (limitados pelo seu Carisma), o inimigo de maior ND em alcance médio sofre 2d8 de dano de luz por PM e fica ofuscado por 1 rodada (Fort CD Car reduz à metade).",
  },
  "sanctified-avenger": {
    name: "Vingador Santificado",
    description:
      "Ao usar a Ladainha de Combate, você pode gastar +5 PM: os bônus numéricos dobram e você e os aliados na aura recebem imunidade a acertos críticos e RD igual a 5 + seu Carisma.",
  },
  // Seteiro
  "marksman-path": {
    name: "Caminho do Atirador",
    description:
      "Suas habilidades de seteiro relacionadas a ataques e armas só funcionam com arcos e bestas.",
  },
  "suppressive-fire": {
    name: "Tiro de Supressão",
    description:
      "Sempre que causa dano com arco ou besta em uma criatura sob sua Marca da Presa, ela sofre penalidade cumulativa de –1 em rolagens de dano, até o valor dos PM gastos na Marca, até o fim da cena.",
  },
  "constricting-shot": {
    name: "Disparo Constritor",
    description:
      "Ao usar a ação mirar, você pode pagar 2 PM para executar uma manobra (desarmar, empurrar ou quebrar) com um ataque à distância até o fim do turno.",
  },
  "arrow-volley": {
    name: "Rajada de Flechas",
    description:
      "Com uma ação completa e 2 PM, você escolhe um ponto no alcance da arma e ataca todos os inimigos num raio de 3 m dele (uma munição), com +2 de dano cumulativo por acerto.",
  },
  sentinel: {
    name: "Sentinela",
    description:
      "Uma vez por rodada, quando uma criatura sob sua Marca da Presa acerta um aliado, você pode gastar 1 PM para atacá-la.",
  },
  "master-of-the-shot": {
    name: "Mestre do Disparo",
    description:
      "Você usa a Marca da Presa como ação livre e, uma vez por rodada, ao atacar com arco ou besta um alvo da Marca, faz um ataque adicional contra ele.",
  },
  // Usurpador
  "enemy-of-the-gods": {
    name: "Inimigo dos Deuses",
    description: "Nenhum deus o aceita: você não pode ter nenhuma devoção.",
  },
  usurp: {
    name: "Usurpar",
    description:
      "Você pode lançar qualquer magia divina de um círculo a que tenha acesso, com um teste de Enganação (CD 15 + custo em PM; sem escolher 10, com penalidade de armadura e –5 perto de símbolo sagrado). Se falhar, a magia é perdida, mas os PM são gastos. Você não começa com magias nem as aprende automaticamente. Atributo-chave: Carisma.",
  },
  "false-channeling": {
    name: "Canalização Falsa",
    description: "Você pode canalizar tanto energia positiva quanto negativa.",
  },
  ...scaled(
    [1, 2, 3],
    (value) => `divine-discretion-${value}`,
    (value) => `Discrição Divina (+${value})`,
    (value) =>
      `Você recebe +${value} em Furtividade e testes de resistência; a cada seis níveis o bônus aumenta em +1.`,
  ),
  "captured-power": {
    name: "Poder Capturado",
    description:
      "Você rouba o poder dos deuses: escolha um deus maior por nível e um poder concedido dele (cumprindo os pré-requisitos, sem poderes exclusivos de classe). Com 1 hora e um teste de Enganação (CD 20, +5 por uso adicional no dia), você conta como devoto do deus e usa o poder até o fim do dia, sem Obrigações e Restrições. Se falhar, perde 3 PM.",
  },
  "divine-theft": {
    name: "Roubo Divino",
    description:
      "Ao lançar uma magia com Usurpar, para cada 10 pontos no teste de Enganação o custo em PM cai em –1 e a CD para resistir aumenta em +1.",
  },
  // Vassalo
  "young-page": {
    name: "Jovem Pajem",
    description:
      "Você começa como pajem de um sir ou dame e se torna treinado em Adestramento ou Ofício (armeiro). Treinamentos repetidos viram +2 na perícia.",
  },
  suzerain: {
    name: "Suserano",
    description:
      "Escolha um membro da nobreza aprovado pelo mestre: você faz parte de sua corte. +5 em Diplomacia e Intimidação contra vassalos de nível inferior ao seu e alojamento gratuito nas terras dele. Se deixar de servi-lo, perde todos os PM até ser aceito por outro suserano.",
  },
  valet: {
    name: "Valete",
    description:
      "Você se torna treinado em Diplomacia ou Nobreza e recebe um poder de cavaleiro à sua escolha.",
  },
  "apprentice-squire": {
    name: "Escudeiro Aprendiz",
    description:
      "Você se torna treinado em Cavalgar e recebe proficiência com armaduras pesadas (ou +2 na Defesa com armadura pesada, se já a tinha).",
  },
  "castle-guard": {
    name: "Guarda do Castelo",
    description:
      "Você se torna treinado em Intuição e recebe um poder de cavaleiro à sua escolha.",
  },
  "road-warden": {
    name: "Vigilante de Estradas",
    description:
      "Você recebe a habilidade Montaria e se torna treinado em Percepção.",
  },
  "knight-of-the-realm": {
    name: "Cavaleiro do Reino",
    description:
      "Você recebe o título de sir ou dame, uma arma, armadura ou escudo superior com duas melhorias à escolha e um poder de cavaleiro à sua escolha.",
  },
  "sergeant-of-the-realm": {
    name: "Sargento do Reino",
    description:
      "Você recebe um poder de cavaleiro ou de guerreiro à sua escolha (como guerreiro de nível igual ao seu para pré-requisitos).",
  },
  "captain-of-the-realm": {
    name: "Capitão do Reino",
    description:
      "Você recebe o poder Escudeiro e a habilidade Golpe Divino, como paladino de nível igual ao seu. Não é habilidade mágica (magia simulada).",
  },
  lord: {
    name: "Lorde",
    description:
      "Você recebe um feudo e o poder Autoridade Feudal (se já o possui, as pessoas convocadas contam como parceiro veterano). Escolha o Caminho do Soldado (um poder de guerreiro) ou o Caminho do Governante (um poder de nobre).",
  },
  baron: {
    name: "Barão",
    description:
      "Você recebe o poder Título e um domínio de nível 1 (se já tiver um domínio, ele recebe uma construção gratuita).",
  },
  viscount: {
    name: "Visconde",
    description:
      "Soldado: +1 PV por nível de vassalo. Governante: +1 em Inteligência.",
  },
  count: {
    name: "Conde",
    description:
      "No início de cada aventura você recebe T$ 30.000 para gastar em itens mágicos (devolvidos ou reembolsados no fim) e um poder de cavaleiro ou geral à sua escolha.",
  },
  marquis: {
    name: "Marquês",
    description:
      "Soldado: redução de dano 5 e +2 na Defesa. Governante: soma o Carisma em testes de resistência.",
  },
  duke: {
    name: "Duque",
    description:
      "Ao usar Autoridade Feudal, o nível do parceiro convocado aumenta em um passo. Você recebe um poder de cavaleiro à sua escolha.",
  },
  archduke: {
    name: "Arquiduque",
    description:
      "Uma vez por rodada, quando uma criatura inteligente lhe causa dano, você pode gastar 5 PM para reduzi-lo a 0.",
  },
  "royal-counselor": {
    name: "Conselheiro Real",
    description:
      "Você recebe um poder de cavaleiro à sua escolha e aprende e pode lançar uma magia divina de até 4º círculo à sua escolha (atributo-chave Carisma).",
  },
  "mercenary-king": {
    name: "Rei Mercenário",
    description:
      "Soldado: 3 pontos de atributo para distribuir em Força, Destreza e Constituição. Governante: 3 pontos para distribuir em Inteligência, Sabedoria e Carisma.",
  },
  king: {
    name: "Rei",
    description:
      "Você recebe +1 em Carisma e um poder de cavaleiro à sua escolha.",
  },
  "high-king": {
    name: "Alto Rei",
    description:
      "Seu orçamento de itens mágicos sobe para T$ 100.000 e seu limite de parceiros aumenta em 2.",
  },
  emperor: {
    name: "Imperador",
    description:
      "Você recebe +1 em dois atributos diferentes à sua escolha e aprende e pode lançar uma magia divina de até 5º círculo à sua escolha (atributo-chave Carisma).",
  },
  // Ventanista
  charm: {
    name: "Charme",
    description:
      "Você soma seu Carisma no total de PM. Ao fazer um teste de perícia (exceto ataque), pode gastar PM à escolha (limitados pelo seu Carisma); para cada PM, recebe +2 no teste.",
  },
  "trade-tricks": {
    name: "Truques do Ofício",
    description:
      "Você lança magias arcanas de encantamento e ilusão: 1º círculo no início, 2º no 6º nível, 3º no 10º e 4º no 14º. Começa com duas magias de 1º círculo e aprende uma de qualquer círculo a cada nível par. Lança com armadura leve sem testes de Misticismo. Atributo-chave: Inteligência. Não é habilidade mágica (magia simulada).",
  },
  "elaborate-disguise-1": {
    name: "Disfarce Elaborado (1 poder)",
    description:
      "Ao fazer um teste de Enganação para disfarce, você escolhe um poder (exceto da Tormenta) cujos pré-requisitos cumpra e que combine com o disfarce; enquanto disfarçado, sofre –3 PM e pode usá-lo. A cada seis níveis, assume –3 PM adicionais para um poder a mais.",
  },
  "elaborate-disguise-2": {
    name: "Disfarce Elaborado (2 poderes)",
    description:
      "Você pode assumir –3 PM adicionais ao se disfarçar para escolher um segundo poder.",
  },
  "elaborate-disguise-3": {
    name: "Disfarce Elaborado (3 poderes)",
    description:
      "Você pode assumir –3 PM adicionais ao se disfarçar para escolher um terceiro poder.",
  },
  turncoat: {
    name: "Virar a Casaca",
    description:
      "Disfarçado, você pode gastar 1 PM para remover o disfarce e fazer um teste de esconder-se usando Enganação no lugar de Furtividade, mesmo sem camuflagem ou cobertura.",
  },
  "bold-provocation": {
    name: "Provocação Ousada",
    description:
      "No primeiro turno de cada cena, você pode gastar uma ação completa para provocar os inimigos (cartão de visitas, plano declarado…). Até o fim da cena eles recebem +2 em Percepção, Sobrevivência e Vontade contra você, mas no início de seus turnos você recupera 2 PM (máximo igual ao seu nível por cena).",
  },
  "the-grand-heist": {
    name: "O Grande Golpe",
    description:
      "No início de cada aventura, escolha magias (arcanas ou divinas) em quantidade igual à sua Inteligência e defina para cada uma um tipo de cena (ação, exploração ou interpretação). Até o fim da aventura, nessa cena, você as lança sem gastar PM (limite de PM 20, atributo-chave Inteligência). Magia simulada.",
  },
};
