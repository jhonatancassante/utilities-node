import { classVariantFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variant-descriptions.ts";
import { heroesOfArtonClassFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-feature-descriptions.ts";

export type FeatureDescription = { name: string; description: string };
export type FeatureDescriptions = Readonly<Record<string, FeatureDescription>>;

// Uma habilidade por valor (nível, bônus ou dados), com o texto de cada um.
const scaled = <Value extends string | number>(
  values: Value[],
  idFor: (value: Value) => string,
  nameFor: (value: Value) => string,
  descriptionFor: (value: Value) => string,
): Record<string, FeatureDescription> =>
  Object.fromEntries(
    values.map((value) => [
      idFor(value),
      {
        name: nameFor(value),
        description: descriptionFor(value),
      },
    ]),
  );

const spellCircles = scaled(
  [1, 2, 3, 4, 5],
  (circle) => `spells-circle-${circle}`,
  (circle) => `Magias de ${circle}º círculo`,
  (circle) =>
    `Você passa a poder lançar magias de ${circle}º círculo. A lista disponível e o aprendizado continuam seguindo as regras da sua classe.`,
);

const classFeatureDefinitions: FeatureDescriptions = {
  "arcanist-path": {
    name: "Caminho do Arcanista",
    description:
      "Escolha Bruxo, Feiticeiro ou Mago. O caminho define a origem de seu poder, a forma como aprende ou prepara magias e o atributo-chave usado na conjuração.",
  },
  "arcanist:spellcasting": {
    name: "Magias",
    description:
      "Você lança magias arcanas: 1º círculo no início e um círculo maior a cada quatro níveis (2º no 5º nível, 3º no 9º e assim por diante). Começa com três magias de 1º círculo e aprende uma magia de qualquer círculo que possa lançar a cada nível. O atributo-chave vem do Caminho escolhido e é somado ao total de PM.",
  },
  "bard:spellcasting": {
    name: "Magias",
    description:
      "Escolha três escolas de magia e não poderá mudá-las depois. Você pode lançar magias arcanas dessas escolas, começa com duas magias de 1º círculo e aprende uma nova magia de qualquer círculo e escola disponível a cada nível par. Pode lançar essas magias usando armaduras leves sem teste de Misticismo. Carisma é seu atributo-chave e é somado ao total de PM.",
  },
  "cleric:spellcasting": {
    name: "Magias",
    description:
      "Você pode lançar magias divinas. Começa com três magias de 1º círculo e aprende uma nova magia de qualquer círculo que possa lançar a cada nível. A cada quatro níveis, passa a poder lançar magias de um círculo maior. Sabedoria é seu atributo-chave e é somada ao total de PM.",
  },
  "druid:spellcasting": {
    name: "Magias",
    description:
      "Escolha três escolas de magia; essa escolha não pode ser mudada. Você pode lançar magias divinas dessas escolas, começa com duas magias de 1º círculo e aprende uma nova magia de qualquer círculo e escola disponível a cada nível par. Sabedoria é seu atributo-chave e é somada ao total de PM.",
  },
  "cleric:faithful-devotee": {
    name: "Devoto Fiel",
    description:
      "Escolha uma divindade maior permitida para clérigos e receba dois poderes concedidos dela. Como alternativa, você pode cultuar o Panteão inteiro: não recebe poderes concedidos, sua única obrigação e restrição é não usar armas cortantes ou perfurantes, sua arma preferida é a maça e você escolhe, em definitivo, canalizar energia positiva ou negativa. Isso conta como sua devoção.",
  },
  "friar:faithful-devotee": {
    name: "Devoto Fiel",
    description:
      "Você se torna devoto de uma divindade maior e recebe dois poderes concedidos dela, em vez de apenas um. Como alternativa, pode cultuar o Panteão inteiro: não recebe poderes concedidos, sua única obrigação e restrição é não usar armas cortantes ou perfurantes, sua arma preferida é a maça e você escolhe, em definitivo, canalizar energia positiva ou negativa. Isso conta como sua devoção.",
  },
  "friar:spellcasting": {
    name: "Magias",
    description:
      "Você pode lançar magias divinas de 1º círculo e, a cada quatro níveis, de um círculo maior (2º no 5º nível, 3º no 9º e assim por diante). Começa com três magias de 1º círculo e aprende uma nova magia de qualquer círculo que possa lançar a cada nível. Pode lançar magias com armaduras leves; com armadura pesada, faz um teste de Misticismo como um conjurador arcano. Sabedoria é seu atributo-chave e é somada ao total de PM.",
  },
  erudition: {
    name: "Erudição",
    description:
      "Ao fazer um teste de perícia (exceto de ataque), você pode gastar PM à sua escolha, limitados pela sua Inteligência. Para cada PM gasto, recebe +2 no teste.",
  },
  versicle: {
    name: "Versiculário",
    description:
      "Você recebe um versiculário, um livro de anotações religiosas pessoais. Uma vez por dia, gastando 1 hora de estudo, escolha magias em quantidade igual à sua Inteligência (limitada pelo seu nível). Até o próximo dia, ao lançar uma delas você recebe +1 PM para gastar em aprimoramentos. Se perder o livro, pode escrever outro com 1 semana de trabalho e T$ 100.",
  },
  "faith-gift": {
    name: "Dádiva da Fé",
    description:
      "Você recebe Proteção Sagrada, se sua divindade canaliza energia positiva, ou Cólera Divina, se canaliza energia negativa. Com uma ação de movimento e até 2 PM por círculo de magia a que tem acesso, você energiza seu símbolo sagrado até o fim da cena; enquanto o empunhar, ele projeta uma aura de 9m. Proteção Sagrada: criaturas à sua escolha na aura recebem redução de dano igual à metade dos PM gastos. Cólera Divina: recebem bônus nas rolagens de dano igual à metade dos PM gastos.",
  },
  "hallowed-ground": {
    name: "Solo Santificado",
    description:
      "O raio da sua Dádiva da Fé passa a ser 30m e as criaturas afetadas por ela também somam o bônus concedido na CD das próprias habilidades.",
  },
  "druid:faithful-devotee": {
    name: "Devoto Fiel",
    description:
      "Escolha Allihanna, Megalokk ou Oceano como divindade padroeira e receba dois poderes concedidos dela, respeitando as obrigações e restrições da devoção.",
  },
  ...spellCircles,
  "arcane-high-magic": {
    name: "Alta Arcana",
    description:
      "No 20º nível, o custo em PM de suas magias arcanas é reduzido à metade, arredondada para baixo, depois de aplicadas outras reduções de custo.",
  },
  ...scaled(
    [2, 3, 4, 5],
    (bonus) => `rage-${bonus}`,
    (bonus) => `Fúria +${bonus}`,
    (bonus) =>
      `Você pode gastar 2 PM para receber +2 em testes de ataque e rolagens de dano corpo a corpo. A cada cinco níveis, pode gastar +1 PM para aumentar esse bônus em +1, até +${bonus}. Enquanto está em Fúria, não pode realizar ações que exijam calma ou concentração. A Fúria termina se, ao fim da rodada, você não tiver atacado nem sido alvo de um efeito hostil.`,
  ),
  ...scaled(
    [1, 2, 3],
    (bonus) => `wild-instinct-${bonus}`,
    (bonus) => `Instinto Selvagem +${bonus}`,
    (bonus) =>
      `Você recebe +${bonus} em rolagens de dano, testes de Percepção e testes de Reflexos. O bônus aumenta conforme sua progressão de bárbaro.`,
  ),
  ...scaled(
    [2, 4, 6, 8, 10],
    (value) => `damage-reduction-${value}`,
    (value) => `Redução de Dano ${value}`,
    (value) => `Você recebe redução de dano ${value} contra todo dano sofrido.`,
  ),
  "titanic-rage": {
    name: "Fúria Titânica",
    description:
      "No 20º nível, enquanto estiver em Fúria, você dobra os bônus concedidos por Fúria em testes de ataque e rolagens de dano corpo a corpo.",
  },
  ...scaled(
    [1, 2, 3, 4, 5],
    (bonus) => `inspiration-${bonus}`,
    (bonus) => `Inspiração +${bonus}`,
    (bonus) =>
      `Com uma ação padrão e 2 PM, você inspira a si mesmo e todos os seus aliados em alcance curto, que recebem +${bonus} em testes de perícia até o fim da cena. A cada quatro níveis, você pode gastar +2 PM para aumentar o bônus em +1.`,
  ),
  eclectic: {
    name: "Eclético",
    description:
      "Quando faz um teste de perícia, você pode gastar 1 PM para receber, apenas nesse teste, os benefícios de ser treinado na perícia.",
  },
  "complete-artist": {
    name: "Artista Completo",
    description:
      "No 20º nível, você pode ativar Inspiração como ação livre. Enquanto estiver sob esse efeito, o custo em PM de suas habilidades de bardo e de suas magias é reduzido à metade, depois de outras reduções.",
  },
  audacity: {
    name: "Audácia",
    description:
      "Quando faz qualquer teste de perícia, você pode gastar 2 PM para somar seu modificador de Carisma ao resultado. A habilidade não pode ser usada em testes de ataque.",
  },
  insolence: {
    name: "Insolência",
    description:
      "Você soma seu modificador de Carisma à Defesa, limitado pelo seu nível. Esse benefício exige liberdade de movimento e não funciona se você estiver usando armadura pesada ou estiver imóvel.",
  },
  evasion: {
    name: "Evasão",
    description:
      "Quando um efeito permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano se passar. Você precisa estar livre para se mover e não pode estar usando armadura pesada.",
  },
  ...scaled(
    [1, 2, 3, 4, 5],
    (bonus) => `cunning-dodge-${bonus}`,
    (bonus) => `Esquiva Sagaz +${bonus}`,
    (bonus) =>
      `Você recebe +${bonus} na Defesa e em testes de Reflexos. O benefício exige liberdade de movimento e não funciona se você estiver usando armadura pesada ou estiver imóvel.`,
  ),
  panache: {
    name: "Panache",
    description:
      "Quando consegue um acerto crítico ou reduz um inimigo a 0 PV ou menos, você recupera 1 PM. A recuperação não pode ultrapassar seu limite normal de PM.",
  },
  "improved-evasion": {
    name: "Evasão Aprimorada",
    description:
      "Sua Evasão melhora: quando passa em um teste de Reflexos para reduzir dano à metade, não sofre dano; quando falha, sofre apenas metade. Você precisa estar livre para se mover e não pode usar armadura pesada.",
  },
  "nimb-luck": {
    name: "Sorte de Nimb",
    description:
      "Quando faz um teste, você pode gastar 5 PM para rolá-lo novamente. Se o resultado do novo dado for 11 ou mais, trate-o como um 20 natural.",
  },
  ...scaled(
    ["1d4", "1d8", "1d12", "2d8", "2d10"],
    (damage) => `prey-mark-${damage}`,
    (damage) => `Marca da Presa +${damage}`,
    (damage) =>
      `Como ação de movimento, gaste 1 PM para marcar uma criatura em alcance curto. Até o fim da cena, seus ataques contra ela causam ${damage} de dano adicional. A cada quatro níveis, você pode gastar +1 PM para aumentar o dano da marca conforme a progressão.`,
  ),
  tracker: {
    name: "Rastreador",
    description:
      "Você recebe +2 em testes de Sobrevivência. Além disso, pode se deslocar em seu movimento normal enquanto rastreia, sem sofrer a redução usual.",
  },
  explorer: {
    name: "Explorador",
    description:
      "No 3º nível, escolha um tipo de terreno (aquático, ártico, colina, deserto, floresta, montanha, pântano, planície, subterrâneo ou urbano; a partir do 11º nível, também área de Tormenta). Nele, você soma sua Sabedoria (mínimo +1) na Defesa e em Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. A cada quatro níveis, escolha outro terreno ou aumente em +2 o bônus de um terreno já escolhido.",
  },
  "explorer-path": {
    name: "Caminho do Explorador",
    description:
      "Nos terrenos escolhidos com Explorador, você atravessa terrenos difíceis sem redução no deslocamento, e a CD para rastreá-lo aumenta em +10.",
  },
  "master-hunter": {
    name: "Mestre Caçador",
    description:
      "Você pode marcar sua presa como ação livre. Contra a criatura marcada, pode gastar 5 PM para aumentar sua margem de ameaça em +2. Quando reduz sua presa a 0 PV ou menos, recupera 5 PM.",
  },
  ...scaled(
    [2, 4, 6, 8, 10],
    (bonus) => `bulwark-${bonus}`,
    (bonus) => `Baluarte +${bonus}`,
    (bonus) =>
      `Quando é atacado ou faz um teste de resistência, você pode gastar PM para receber +${bonus} na Defesa e em testes de resistência até o início do seu próximo turno. O custo é de 1 PM para cada +2 de bônus.`,
  ),
  "bulwark-adjacent-allies": {
    name: "Baluarte (aliados adjacentes)",
    description:
      "Você pode gastar 2 PM adicionais ao usar Baluarte para estender o mesmo bônus aos aliados adjacentes.",
  },
  "bulwark-close-allies": {
    name: "Baluarte (aliados em alcance curto)",
    description:
      "Você pode gastar 5 PM adicionais ao usar Baluarte para estender o mesmo bônus a todos os aliados em alcance curto.",
  },
  "code-of-honor": {
    name: "Código de Honra",
    description:
      "Você não pode atacar um oponente pelas costas (ou se beneficiar do bônus de flanquear), caído, desprevenido ou incapaz de lutar. Se violar esse código, perde todos os PM e só pode recuperá-los a partir do próximo dia.",
  },
  ...scaled(
    [2, 3, 4, 5],
    (bonus) => `duel-${bonus}`,
    (bonus) => `Duelo +${bonus}`,
    (bonus) =>
      `Gaste 2 PM para escolher um oponente em alcance curto: você recebe +${bonus} em ataques e rolagens de dano contra ele até o fim da cena. Atacar outro oponente encerra o bônus. A cada cinco níveis, você pode gastar +1 PM para aumentá-lo em +1.`,
  ),
  "knight-path": {
    name: "Caminho do Cavaleiro",
    description:
      "Escolha Bastião ou Montaria. Bastião concede redução de dano 5 enquanto você usa armadura pesada. Montaria concede um parceiro montaria veterano, que se torna mestre no 11º nível; se morrer, pode ser substituído conforme as regras de parceiros.",
  },
  resolute: {
    name: "Resoluto",
    description:
      "Quando falha em um teste de resistência contra uma condição, você pode gastar 1 PM para refazê-lo com +5. Se passar, cancela o efeito que causaria a condição. Só pode usar essa habilidade uma vez contra cada efeito.",
  },
  "final-bravery": {
    name: "Bravura Final",
    description:
      "Quando seria reduzido a 0 PV ou menos, você pode gastar 3 PM para permanecer consciente e de pé. O efeito é sustentado; quando termina, você sofre as consequências correspondentes aos seus PV atuais e pode morrer.",
  },
  "divine-hand": {
    name: "Mão da Divindade",
    description:
      "No 20º nível, com uma ação completa e 15 PM, você canaliza energia divina e lança três magias divinas à sua escolha (de qualquer círculo, mesmo que não as conheça, desde que se lancem com uma ação de movimento, padrão ou completa) como ação livre, sem pagar o custo em PM delas; outros custos continuam valendo e os aprimoramentos escolhidos devem ser pagos. Depois, você fica atordoado por 1d4 rodadas, mesmo que seja imune a essa condição.",
  },
  "wild-empathy": {
    name: "Empatia Selvagem",
    description:
      "Você pode se comunicar com animais por linguagem corporal e vocalizações. Pode usar Adestramento para mudar a atitude de animais e persuadi-los, seguindo as regras de Diplomacia.",
  },
  "wilderness-path": {
    name: "Caminho dos Ermos",
    description:
      "No 2º nível, você pode atravessar terrenos difíceis sem sofrer redução em seu deslocamento e a CD para rastreá-lo aumenta em +10. Esta habilidade só funciona em terrenos naturais.",
  },
  "force-of-nature": {
    name: "Força da Natureza",
    description:
      "Você reduz em 2 PM o custo de suas magias e aumenta em +2 a CD delas. Em terrenos naturais, esses benefícios são dobrados.",
  },
  ...scaled(
    [4, 8, 12, 16, 20],
    (bonus) => `special-attack-${bonus}`,
    (bonus) => `Ataque Especial +${bonus}`,
    (bonus) =>
      `Ao fazer um ataque, você pode gastar PM para receber +${bonus} no teste de ataque ou na rolagem de dano. O bônus pode ser dividido entre ataque e dano, e cada +4 exige 1 PM.`,
  ),
  tough: {
    name: "Durão",
    description:
      "Quando sofre dano, você pode gastar 3 PM para reduzir esse dano à metade.",
  },
  "extra-attack": {
    name: "Ataque Extra",
    description:
      "Quando usa a ação agredir, você pode gastar 2 PM para realizar um ataque adicional. Só pode usar essa habilidade uma vez por rodada.",
  },
  champion: {
    name: "Campeão",
    description:
      "O dano de seus ataques aumenta em uma categoria. Quando acerta um ataque usando Ataque Especial ou Golpe Pessoal, recupera metade dos PM gastos nessa habilidade, arredondada para baixo.",
  },
  ingenuity: {
    name: "Engenhosidade",
    description:
      "Quando faz um teste de perícia, você pode gastar 2 PM para somar seu modificador de Inteligência ao resultado. Não pode usar essa habilidade em testes de ataque.",
  },
  prototype: {
    name: "Protótipo",
    description:
      "Você começa com um item superior à sua escolha ou com dez itens alquímicos, somando até T$ 500, representando um protótipo de sua criação.",
  },
  ...scaled(
    [1, 2, 3, 4],
    (value) => `craft-superior-item-${value}`,
    (value) =>
      `Fabricar Item Superior (${value} ${value === 1 ? "melhoria" : "melhorias"})`,
    (value) =>
      `Você recebe um item superior de até T$ 2.000 com ${value} ${value === 1 ? "melhoria" : "melhorias"} e pode fabricar itens superiores com até esse número de melhorias. Nos níveis 5, 8 e 11, pode substituir o item recebido por outro com duas, três e quatro melhorias, respectivamente. O item recebido não exige custo nem tempo de fabricação; itens fabricados depois seguem as regras normais.`,
  ),
  merchant: {
    name: "Comerciante",
    description:
      "Você vende itens por 10% a mais do preço normal. Esse benefício não se acumula com outros efeitos que aumentem o valor de venda.",
  },
  "find-weakness": {
    name: "Encontrar Fraqueza",
    description:
      "Como ação de movimento e gastando 2 PM, analise um objeto em alcance curto para ignorar sua redução de dano. Contra criaturas de armadura ou construtos, você recebe +2 em testes de ataque contra elas até o fim da cena.",
  },
  "craft-magic-item-lesser": {
    name: "Fabricar Item Mágico (menor)",
    description:
      "Você recebe um item mágico menor e pode fabricar itens dessa categoria. O item recebido não exige custo, tempo ou PM de fabricação; outros itens seguem as regras normais de criação.",
  },
  "craft-magic-item-medium": {
    name: "Fabricar Item Mágico (médio)",
    description:
      "Você pode trocar o item mágico recebido no 9º nível por um médio e passa a poder fabricar itens dessa categoria. O item recebido não exige custo, tempo ou PM de fabricação; outros itens seguem as regras normais de criação.",
  },
  "craft-magic-item-greater": {
    name: "Fabricar Item Mágico (maior)",
    description:
      "Você pode trocar o item mágico recebido antes por um maior e passa a poder fabricar itens dessa categoria. O item recebido não exige custo, tempo ou PM de fabricação; outros itens seguem as regras normais de criação.",
  },
  "dragons-eye": {
    name: "Olho do Dragão",
    description:
      "Com uma ação completa examinando um item, você identifica automaticamente se ele é mágico, suas propriedades e como utilizá-lo.",
  },
  masterpiece: {
    name: "Obra-Prima",
    description:
      "No 20º nível, você pode criar uma obra-prima única, aprovada pelo mestre, com benefícios equivalentes a cinco melhorias e quatro encantos. A criação não exige custo, tempo nem PM.",
  },
  ...scaled(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    (dice) => `sneak-attack-${dice}d6`,
    (dice) => `Ataque Furtivo +${dice}d6`,
    (dice) =>
      `Uma vez por rodada, quando acerta um ataque corpo a corpo ou em alcance curto contra uma criatura desprevenida ou flanqueada, você causa ${dice}d6 pontos de dano adicional. Criaturas imunes a acertos críticos também são imunes a esse dano.`,
  ),
  expertise: {
    name: "Especialista",
    description:
      "Escolha uma quantidade de perícias treinadas igual ao seu modificador de Inteligência, desconsiderando bônus temporários (mínimo uma perícia). Ao fazer um teste de uma dessas perícias, você pode gastar 1 PM para dobrar seu bônus de treinamento. Não pode usar esta habilidade em testes de ataque.",
  },
  "uncanny-dodge": {
    name: "Esquiva Sobrenatural",
    description:
      "Seus instintos reagem ao perigo antes mesmo dos sentidos: você nunca fica surpreendido.",
  },
  "eyes-in-the-back": {
    name: "Olhos nas Costas",
    description: "Você não pode ser flanqueado.",
  },
  "right-person-for-the-job": {
    name: "A Pessoa Certa para o Trabalho",
    description:
      "Ao fazer um ataque furtivo ou usar uma perícia da lista de ladino, você pode gastar 5 PM para receber +10 no teste.",
  },
  ...scaled(
    ["1d6", "1d8", "1d10", "2d6", "2d8"],
    (damage) => `brawl-${damage}`,
    (damage) => `Briga (${damage})`,
    (damage) =>
      `Seus ataques desarmados causam ${damage} de dano, letal ou não letal à sua escolha, sem penalidade. O valor vale para criaturas Pequenas e Médias: Minúsculas reduzem o dano em um passo, Grandes e Enormes o aumentam em um passo e Colossais em dois.`,
  ),
  "lightning-blow": {
    name: "Golpe Relâmpago",
    description:
      "Quando usa a ação agredir para fazer um ataque desarmado, você pode gastar 1 PM para realizar um ataque desarmado adicional.",
  },
  ...scaled(
    [0, 1, 2, 3, 4],
    (bonus) =>
      bonus === 0
        ? "thick-skin-constitution"
        : `thick-skin-constitution-${bonus}`,
    (bonus) =>
      bonus === 0 ? "Casca Grossa (Con)" : `Casca Grossa (Con+${bonus})`,
    (bonus) =>
      `Você soma seu modificador de Constituição à Defesa, limitado pelo seu nível${bonus ? `, e recebe +${bonus} adicional` : ""}. O benefício não funciona com armadura pesada. O adicional começa em +1 no 7º nível e cresce +1 a cada quatro.`,
  ),
  "cruel-blow": {
    name: "Golpe Cruel",
    description: "A margem de ameaça de seus ataques desarmados aumenta em 1.",
  },
  "violent-blow": {
    name: "Golpe Violento",
    description:
      "O multiplicador de crítico de seus ataques desarmados aumenta em 1.",
  },
  "king-of-the-street-2d10": {
    name: "Dono da Rua (2d10)",
    description:
      "Para criaturas Médias, seu dano desarmado aumenta para 2d10. Quando usa a ação agredir para fazer um ataque desarmado, você pode fazer dois ataques em vez de um; ainda pode usar Golpe Relâmpago para fazer um terceiro ataque.",
  },
  "self-confidence": {
    name: "Autoconfiança",
    description:
      "Você pode somar seu modificador de Carisma à Defesa no lugar de Destreza. Esse benefício não funciona se estiver usando armadura pesada.",
  },
  spoils: {
    name: "Espólio",
    description: "Você recebe um item de até T$ 2.000, à sua escolha.",
  },
  pride: {
    name: "Orgulho",
    description:
      "Quando faz um teste de perícia, você pode gastar PM, até o limite de seu modificador de Carisma, para receber +2 no teste por PM gasto.",
  },
  ...scaled(
    [2, 4, 6, 8, 10],
    (damage) => `sharp-words-${damage}d6`,
    (damage) => `Palavras Afiadas (${damage}d6)`,
    (damage) =>
      `Com uma ação padrão e 1 PM, faça um teste de Diplomacia ou Intimidação oposto à Vontade de uma criatura inteligente (Int –3 ou mais) em alcance curto. Se vencer, causa ${damage}d6 de dano psíquico não letal; se perder, metade. Se a criatura chegar a 0 PV ou menos, ela não desmaia: rende-se (Diplomacia) ou fica apavorada e foge (Intimidação). A cada quatro níveis, você pode gastar +1 PM para aumentar o dano, conforme a tabela da classe.`,
  ),
  wealth: {
    name: "Riqueza",
    description:
      "Uma vez por aventura, faça um teste de Carisma e some seu nível de nobre. O resultado é quanto você recebe em tibares de ouro (TO), conforme as condições de acesso a seus recursos e contatos.",
  },
  "shout-orders": {
    name: "Gritar Ordens",
    description:
      "Gaste PM, até o limite de seu modificador de Carisma, para dar ordens aos aliados em alcance curto. Até o início do seu próximo turno, eles recebem bônus igual aos PM gastos em testes de perícia.",
  },
  "aristocratic-presence": {
    name: "Presença Aristocrática",
    description:
      "Quando uma criatura inteligente tenta feri-lo (com ataque, magia ou habilidade que cause dano), você pode gastar 2 PM para obrigá-la a passar num teste de Vontade (CD Car). Se falhar, ela não consegue feri-lo e perde a ação. Cada criatura só pode ser afetada uma vez por cena.",
  },
  royalty: {
    name: "Realeza",
    description:
      "A CD para resistir à sua Presença Aristocrática aumenta em +5. Uma criatura que falhe por 10 ou mais no teste de Vontade contra essa habilidade passa a lutar ao seu lado pelo resto da cena e segue suas ordens, se puder entendê-lo. Além disso, uma criatura que seria reduzida a 0 PV por Palavras Afiadas não sofre esse dano; em vez disso, passa a lutar ao seu lado pelo resto da cena.",
  },
  blessed: {
    name: "Abençoado",
    description:
      "Você soma seu modificador de Carisma ao total de PM e se torna devoto de uma divindade permitida para paladinos, recebendo dois poderes concedidos. Como alternativa, pode ser um paladino do bem: não recebe poderes concedidos nem segue Obrigações & Restrições, mas continua sujeito ao Código do Herói.",
  },
  "hero-code": {
    name: "Código do Herói",
    description:
      "Você deve sempre manter sua palavra e nunca pode recusar um pedido de ajuda de alguém inocente. Além disso, nunca pode mentir, trapacear ou roubar. Se violar o código, perde todos os PM e só pode recuperá-los a partir do próximo dia.",
  },
  ...scaled(
    [1, 2, 3, 4, 5],
    (dice) => `divine-strike-${dice}d8`,
    (dice) => `Golpe Divino (+${dice}d8)`,
    (dice) =>
      `Quando faz um ataque corpo a corpo, gaste 2 PM para somar seu modificador de Carisma ao teste de ataque e causar ${dice}d8 pontos de dano adicional. A cada quatro níveis, você pode gastar +1 PM para aumentar o dano em +1d8.`,
  ),
  ...scaled(
    [1, 2, 3, 4, 5],
    (dice) => `lay-on-hands-${dice}d8-${dice}`,
    (dice) => `Cura pelas Mãos (${dice}d8+${dice} PV)`,
    (dice) =>
      `Com uma ação de movimento e 1 PM, cure ${dice}d8+${dice} PV (energia de luz) de um alvo em alcance corpo a corpo, inclusive você. A cada quatro níveis, você pode gastar +1 PM para aumentar a cura em +1d8+1. Contra mortos-vivos, causa dano de luz (CD Car). A partir do 6º nível, +1 PM também anula uma condição do alvo entre abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo.`,
  ),
  "holy-aura": {
    name: "Aura Sagrada",
    description:
      "Gaste 1 PM para criar uma aura de 9 m, sustentada. Você e seus aliados dentro dela somam seu modificador de Carisma aos testes de resistência.",
  },
  "justice-blessing": {
    name: "Bênção da Justiça",
    description:
      "No 5º nível, escolha permanentemente Égide Sagrada ou Montaria Sagrada. Com Égide Sagrada, gaste uma ação de movimento e 2 PM para energizar seu escudo ou símbolo sagrado; até o fim da cena, você e todos os aliados adjacentes somam seu Carisma à Defesa, cumulativo com outros efeitos. A partir do 11º nível, quando fizer um teste de resistência contra uma magia lançada contra você, pode gastar 5 PM para rolar novamente; se passar e você for o único alvo, a magia é revertida ao conjurador, que se torna o novo alvo; as demais características, incluindo a CD, são mantidas. Com Montaria Sagrada, gaste uma ação de movimento e 2 PM para invocar uma montaria até o fim da cena. Ela entende você, fornece os benefícios de um parceiro veterano de seu tipo (mestre a partir do 11º nível) e cumpre qualquer ordem sua, mesmo que arrisque a vida. Se morrer, você fica atordoado por uma rodada; pode invocar outra após um dia de prece e meditação.",
  },
  "holy-avenger": {
    name: "Vingador Sagrado",
    description:
      "No 20º nível, gaste 10 PM e uma ação completa para assumir sua forma de vingador sagrado: você recebe voo 18 m e redução de dano 20, e Golpe Divino custa metade dos PM e causa dois dados adicionais de dano.",
  },
};

export const classFeatureDescriptions: FeatureDescriptions = Object.freeze({
  ...classFeatureDefinitions,
  ...heroesOfArtonClassFeatureDescriptions,
  ...classVariantFeatureDescriptions,
  "necromancer:spellcasting": {
    name: "Magias",
    description:
      "Você lança magias arcanas: 1º círculo no início e um círculo maior a cada quatro níveis (2º no 5º nível, 3º no 9º e assim por diante). Começa com três magias de 1º círculo e aprende uma nova magia por nível. Veja o Caminho do Necromante. Atributo-chave: Inteligência.",
  },
  "usurper:spellcasting": {
    name: "Magias",
    description:
      "Você pode lançar magias divinas de 1º círculo e, a cada quatro níveis, de um círculo maior (2º no 5º nível, 3º no 9º e assim por diante). Não começa com magias nem as aprende automaticamente (veja Usurpar). Atributo-chave: Carisma, somado ao total de PM.",
  },
  "ventanista:spellcasting": {
    name: "Magias",
    description:
      "Veja Truques do Ofício: magias arcanas de encantamento e ilusão, com duas magias iniciais e uma nova a cada nível par.",
  },
});
