import type {
  Spell,
  SpellDefinition,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Magias de Heróis de Arton (cap. 3, pp. 252–255), com o texto parafraseado.
// `types` indica as listas em que a magia aparece: "universal" vira uma
// entrada arcana e uma divina. Restrições de aprimoramentos ficam no custo.
const heroesOfArtonSpellDefinitions: SpellDefinition[] = [
  {
    id: "armadura-elemental",
    name: "Armadura Elemental",
    types: ["arcane"],
    circle: 1,
    school: "evocation",
    sourcePage: 252,
    execution: "padrão",
    range: "pessoal",
    summary: "Aura de energia que fere quem a acerta corpo a corpo.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Escolha um tipo de energia entre ácido, eletricidade, fogo ou frio. Uma aura faiscante dessa energia emana do seu corpo: sempre que uma criatura adjacente acertar um ataque corpo a corpo em você, ela sofre 2d6 pontos de dano do tipo escolhido.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o dano em +1d6 (total de dados limitado pelo círculo máximo de magia que você pode lançar). Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description: "Muda a energia para essência. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "assobio-perigoso",
    name: "Assobio Perigoso",
    types: ["arcane"],
    circle: 1,
    school: "conjuration",
    sourcePage: 252,
    execution: "padrão",
    range: "pessoal",
    summary:
      "Conjura criaturas agressivas que atacam todos por perto, inclusive você.",
    target: "grupo de criaturas conjuradas",
    area: null,
    duration: "especial",
    resistance: null,
    description:
      "Conjura um grupo de criaturas de energia que atacam quem estiver por perto, inclusive o conjurador e seus aliados. Elas representam um encontro preparado pelo mestre, de ND igual ao nível do conjurador, surgem em alcance curto e agem imediatamente após o turno do conjurador, atacando alvos decididos aleatoriamente. Lutam até a morte ou por 1 minuto, quando desaparecem, sem deixar corpos nem tesouro. Componente material: miniaturas em metal de criaturas (T$ 25 por nível do conjurador).",
    enhancements: [],
  },
  {
    id: "aura-de-morte",
    name: "Aura de Morte",
    types: ["arcane"],
    circle: 2,
    school: "necromancy",
    sourcePage: 252,
    execution: "padrão",
    range: "pessoal",
    summary: "Aura de frio necrótico que drena você e quem está ao redor.",
    target: "você",
    area: "esfera com 6m de raio",
    duration: "cena",
    resistance: null,
    description:
      "Uma aura de frio necrótico emana do seu corpo, alimentando-se de sua força vital. Quando você lança a magia, e no início de cada um dos seus turnos, você perde 1d6 pontos de vida e cada outra criatura na área perde 2d8 pontos de vida.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Aumenta a perda de vida de outras criaturas em +1d8 (total de dados limitado pelo círculo máximo de magia que você pode lançar). Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Adiciona resistência (Fortitude parcial). Além do normal, outras criaturas que percam pontos de vida pela magia fazem um teste de Fortitude; se falharem, não podem recuperar PV por 1 rodada. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "conjurar-armadilha",
    name: "Conjurar Armadilha",
    types: ["arcane"],
    circle: 2,
    school: "transmutation",
    sourcePage: 252,
    execution: "completa",
    range: "curto",
    summary: "Transforma um ponto do terreno em uma armadilha de caçador.",
    target: "1 armadilha conjurada",
    area: null,
    duration: "permanente",
    resistance: null,
    description:
      "Você modifica o terreno ou a arquitetura de um ponto no alcance, transformando-o em uma armadilha de caçador (Tormenta20, p. 50) à sua escolha. A armadilha segue as regras normais, mas a CD para encontrá-la e para resistir a ela é a CD da magia. Ela ainda pode ser superada por meios mundanos. Depois de acionada, tenha ou não funcionado, a armadilha não se reativa: fica inerte e inofensiva, e a magia precisa ser lançada de novo.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Seus poderes que afetam armadilhas também afetam a armadilha criada pela magia.",
      },
      {
        cost: "+3 PM",
        description:
          "Ao lançar a magia, você escolhe qualquer número de criaturas no alcance para não serem afetadas pela armadilha. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda a execução para padrão. A armadilha pode ser conjurada diretamente em uma área ocupada por uma criatura, acionando-a imediatamente. Requer 3º círculo.",
      },
      {
        cost: "+1 PM (Apenas Armadilheiros Mestres e Caçadores)",
        description: "Reduz o tempo de execução para movimento.",
      },
      {
        cost: "+4 PM (Apenas Armadilheiros Mestres)",
        description:
          "Em vez do efeito normal, você pode conjurar uma das suas armadilhas de armadilheiro mestre.",
      },
    ],
  },
  {
    id: "coracao-imortal",
    name: "Coração Imortal",
    types: ["arcane", "divine"],
    circle: 3,
    school: "necromancy",
    sourcePage: 252,
    execution: "padrão",
    range: "pessoal",
    summary:
      "Concentra a força vital: fortificação total e imunidade a sangramento.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Manipulando energias necromânticas, você concentra sua força vital em uma parte específica do corpo. Você recebe fortificação 100% e imunidade a sangramento.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Muda a duração para 1 dia.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta a cura do aprimoramento abaixo para +10 PV.",
      },
      {
        cost: "+4 PM",
        description:
          "Adiciona componente material (um coração de pedra no valor de T$ 100). Além do normal, quando seus pontos de vida são reduzidos a 0 ou menos, você cura 30 PV e a magia se encerra. Só pode ser curado por este aprimoramento uma vez por dia.",
      },
    ],
  },
  {
    id: "desafio-corajoso",
    name: "Desafio Corajoso",
    types: ["arcane"],
    circle: 2,
    school: "enchantment",
    sourcePage: 253,
    execution: "padrão",
    range: "curto",
    summary: "Obriga inimigos próximos a agir contra o alvo.",
    target: "1 criatura voluntária",
    area: null,
    duration: "sustentada",
    resistance: "Vontade anula",
    description:
      "Cria uma aura de influência de 9m ao redor do alvo. Outras criaturas que iniciarem seus turnos dentro da aura fazem um teste de Vontade; se falharem, quaisquer ações hostis nesse turno devem ser feitas contra o alvo.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para 1 criatura ou objeto. Requer 4º círculo.",
      },
    ],
  },
  {
    id: "descobrir-fraqueza",
    name: "Descobrir Fraqueza",
    types: ["arcane"],
    circle: 1,
    school: "divination",
    sourcePage: 253,
    execution: "movimento",
    range: "curto",
    summary: "Analisa uma criatura em busca de pontos fracos.",
    target: "1 criatura",
    area: null,
    duration: "instantânea",
    resistance: "Vontade evita",
    description:
      "Como parte do efeito, você faz um teste de Misticismo para identificar criatura contra o alvo (independente do tipo dele) com bônus de +10.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o bônus no teste em +5.",
      },
      {
        cost: "+1 PM",
        description:
          "Além do normal, sua próxima rolagem de dano contra a criatura nessa cena ignora 10 pontos da redução de dano dela. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Além do normal, você recebe +2 em testes contra a criatura até o fim da cena. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "desfazer-engenhoca",
    name: "Desfazer Engenhoca",
    types: ["arcane", "divine"],
    circle: 2,
    school: "abjuration",
    sourcePage: 253,
    execution: "padrão",
    range: "médio",
    summary: "Desfaz os efeitos ativos de engenhocas.",
    target: "1 criatura ou engenhoca",
    area: "esfera com 3m de raio",
    duration: "instantânea",
    resistance: null,
    description:
      "Você desfaz os efeitos ativos de engenhocas, como se sua duração tivesse acabado (efeitos instantâneos não podem ser dissipados). Em uma criatura ou área, faça um teste de Misticismo: você dissipa os efeitos ativos de engenhocas com CD igual ou menor que o resultado. Lançada contra uma engenhoca, aumenta a CD para ativá-la em +10 até o fim da cena. Contra um construto, o teste é oposto à Vontade do alvo; se você vencer, além do normal ele fica fraco e vulnerável (mesmo que imune). A critério do mestre, pode afetar outras habilidades e itens similares a engenhocas.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Além do normal, você recebe +5 no seu teste de Misticismo para dissipar uma engenhoca para cada vez que a viu ser usada na cena.",
      },
      {
        cost: "+5 PM",
        description:
          "Além do normal, a magia ignora qualquer efeito ativo gerado por engenhocas (por exemplo, um Campo Antimagia).",
      },
      {
        cost: "+12 PM",
        description:
          "Muda a área para esfera com 9m de raio. Em vez do normal, cria um efeito de disjunção: todos os efeitos de engenhocas na área são dissipados e todas as engenhocas na área, exceto as que você carrega, enguiçam por uma cena (o usuário de engenhocas carregadas tem direito a um teste de Vontade). Requer 5º círculo.",
      },
    ],
  },
  {
    id: "discricao",
    name: "Discrição",
    types: ["arcane", "divine"],
    circle: 1,
    school: "enchantment",
    sourcePage: 253,
    execution: "padrão",
    range: "pessoal ou toque",
    summary:
      "Torna o alvo desinteressante, desviando a atenção dos observadores.",
    target: "você ou 1 objeto",
    area: null,
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "A aparência do alvo fica desinteressante, como parte da paisagem ou mais um na multidão. Ele não fica invisível, mas testes de Investigação e Percepção contra ele sofrem –10. Em combate, todos os inimigos que iniciarem seus turnos a até 9m do alvo fazem um teste de Vontade; se falharem, qualquer ação hostil que realizarem ignora a criatura. A magia se dissipa se você causar dano a qualquer criatura.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta a penalidade em testes para –15. Requer 2º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Além do normal, o alvo não pode ser detectado por magias de adivinhação. Requer 4º círculo.",
      },
    ],
  },
  {
    id: "distracao-fugaz",
    name: "Distração Fugaz",
    types: ["arcane"],
    circle: 1,
    school: "illusion",
    sourcePage: 253,
    execution: "padrão",
    range: "curto",
    summary: "Mostra uma breve ilusão do maior interesse do alvo.",
    target: "1 humanoide",
    area: null,
    duration: "instantânea",
    resistance: "Vontade anula",
    description:
      "A magia busca algo de grande interesse pessoal do alvo (uma pessoa, um item, uma lembrança) e produz uma breve ilusão genérica disso, visível a todos os presentes. Se falhar no teste de Vontade, o alvo fica desprevenido durante 1 rodada.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, se falhar no teste de Vontade o alvo também sofre –5 em testes de Diplomacia e Intimidação até o fim da cena.",
      },
      {
        cost: "+1 PM",
        description: "Muda o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Em vez de desprevenido, o alvo fica atordoado (apenas uma vez por cena).",
      },
      {
        cost: "+2 PM",
        description:
          "Afeta todos os alvos válidos a sua escolha dentro do alcance. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "emular-magia",
    name: "Emular Magia",
    types: ["arcane", "divine"],
    circle: 2,
    school: "evocation",
    sourcePage: 253,
    execution: "movimento",
    range: "pessoal",
    summary: "Permite lançar uma magia que você viu ser lançada.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Pela duração da magia, você pode lançar uma única magia que tenha visto ser lançada em alcance curto desde sua última rodada. A magia deve ser de um tipo (arcana ou divina) e de um círculo a que você tenha acesso.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A magia emulada pode ser de qualquer tipo, arcana ou divina.",
      },
    ],
  },
  {
    id: "espirito-balistico",
    name: "Espírito Balístico",
    types: ["arcane"],
    circle: 1,
    school: "conjuration",
    sourcePage: 253,
    execution: "padrão",
    range: "curto",
    summary: "Invoca um espírito fixo que dispara projéteis contra inimigos.",
    target: "1 criatura conjurada",
    area: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Invoca um pequeno espírito de energia, de aparência à sua escolha, em um espaço desocupado. Ele é fixo. No começo dos seus turnos, dispara um projétil mágico contra o inimigo mais próximo em alcance médio, causando 1d6+1 de dano de perfuração, até a magia terminar, não haver inimigos no alcance ou ele ser destruído. Tem Defesa igual à sua e 20 PV, é imune a efeitos que pedem Fortitude ou Vontade e falha automaticamente em Reflexos.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta o dano em um dado do mesmo tipo (total de dados limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description: "Muda o número de espíritos para dois. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description: "Muda o número de espíritos para três. Requer 3º círculo.",
      },
      {
        cost: "+3 PM (Apenas Golem [energia elemental], Qareen ou Kallyanach)",
        description:
          "Muda o dado de dano para d8 e o tipo de dano para o tipo escolhido para sua habilidade racial elemental.",
      },
    ],
  },
  {
    id: "farejar-fortuna",
    name: "Farejar Fortuna",
    types: ["arcane"],
    circle: 1,
    school: "divination",
    sourcePage: 254,
    execution: "padrão",
    range: "pessoal",
    summary: "Revela se há algum tesouro em alcance longo.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Você descobre se existe algum tesouro em alcance longo: qualquer acúmulo de itens valiosos (acima do dinheiro inicial de um personagem do seu nível) que não esteja sendo carregado ou vestido por uma criatura inteligente. Você sabe apenas se há tesouros, sem direção, localização ou valor.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para toque, o alvo para um item recém-encontrado e a duração para instantânea. Em vez do normal, você recebe +5 em testes de perícia para identificar o item.",
      },
      {
        cost: "+2 PM",
        description:
          "Além do normal, você recebe +5 em testes de perícia para localizar o tesouro.",
      },
      {
        cost: "+2 PM",
        description:
          "Em vez do normal, quando você rola qualquer dado para definir um tesouro, pode rolar dois dados e escolher o resultado.",
      },
    ],
  },
  {
    id: "maaais-klunc",
    name: "Maaais Klunc",
    types: ["arcane"],
    circle: 1,
    school: "transmutation",
    sourcePage: 254,
    execution: "padrão",
    range: "pessoal",
    summary: "Força +10, ao custo de Inteligência –3.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Você adquire Força +10, mas sua Inteligência cai para –3 (um valor, não uma penalidade; penalidades no atributo são aplicadas depois). Pela duração, você não pode lançar magias nem encerrar a magia voluntariamente. O mestre pode exigir testes de Inteligência até para tarefas mentais simples, como achar a saída de um aposento vazio ou diferenciar aliados de inimigos.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura voluntária. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 criatura involuntária (Vontade evita). Requer 3º círculo.",
      },
    ],
  },
  {
    id: "maquina-de-combate",
    name: "Máquina de Combate",
    types: ["arcane"],
    circle: 2,
    school: "transmutation",
    sourcePage: 254,
    execution: "padrão",
    range: "toque",
    summary: "Sobrecarrega a fonte de energia de um construto.",
    target: "1 construto",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "O alvo recebe +5 em Atletismo e Luta, mas perde 1d4 pontos de vida no fim de cada turno em que executar uma ação padrão.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Além do normal, os ataques corpo a corpo do alvo causam +1d6 pontos de dano.",
      },
      {
        cost: "+2 PM",
        description: "Além do normal, o alvo recebe +2 na Defesa.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o bônus na Defesa em +1.",
      },
    ],
  },
  {
    id: "ossos-de-adamante",
    name: "Ossos de Adamante",
    types: ["arcane"],
    circle: 1,
    school: "transmutation",
    sourcePage: 254,
    execution: "padrão",
    range: "pessoal",
    summary: "Esqueleto resistente: redução de impacto e fortificação.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "O alvo recebe redução de impacto 5 e fortificação 25%. O esqueleto rígido impede mudar de forma (como Forma Selvagem); se sofrer metamorfose, em vez de mudar de forma o alvo perde 1d6 PV por PM gasto no efeito e fica lento, condição que não pode ser removida enquanto a magia durar. Não afeta construtos.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Muda o alcance para toque e o alvo para 1 criatura viva.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a redução de impacto para RD 5 e a fortificação para 50%. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "piscar",
    name: "Piscar",
    types: ["arcane"],
    circle: 2,
    school: "transmutation",
    sourcePage: 255,
    execution: "padrão",
    range: "pessoal",
    summary: "Você alterna entre o Plano material e o etéreo.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Quaisquer ataques e habilidades (inclusive benéficos) de outras criaturas têm 50% de chance de não afetá-lo. Você recebe +2 em testes de ataque, mas seus próprios ataques e habilidades têm 25% de chance de não afetar outras criaturas. Você pode interagir com criaturas etéreas, com as mesmas chances de falha.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura voluntária. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "pocao-explosiva",
    name: "Poção Explosiva",
    types: ["arcane"],
    circle: 2,
    school: "transmutation",
    sourcePage: 255,
    execution: "padrão",
    range: "curto",
    summary: "Transforma uma poção em uma substância explosiva.",
    target: "1 poção",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Quando a poção é usada, em vez do efeito normal, causa 2d6 pontos de dano de essência por círculo da magia que continha (alvos, área e testes de resistência se mantêm). Se for ingerida, causa dano máximo a quem a ingeriu, sem teste de resistência. Em poção carregada por uma criatura, ela tem direito a Reflexos para evitar. Reconhecer a adulteração exige Misticismo ou Ofício (alquimista) CD 25.",
    enhancements: [
      {
        cost: "+5 PM",
        description:
          "Você determina uma palavra-chave que, dita por qualquer pessoa em alcance curto, faz a poção explodir. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alcance para pessoal e o alvo para área (esfera com 9m de raio), afetando mesmo poções carregadas. Requer 4º círculo.",
      },
    ],
  },
  {
    id: "punho-de-mitral",
    name: "Punho de Mitral",
    types: ["arcane"],
    circle: 1,
    school: "transmutation",
    sourcePage: 255,
    execution: "padrão",
    range: "pessoal",
    summary: "Transforma uma de suas mãos em mitral.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "A mão continua capaz de movimentos normais, mas também golpeia. Se não estiver segurando nada, você recebe +1 em testes de ataque e na margem de ameaça com ataques desarmados e pode causar dano letal ou não letal. Também manipula venenos com essa mão sem risco de se envenenar.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o bônus em testes de ataque e na margem de ameaça para +2.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Além do normal, se estiver empunhando uma arma ou esotérico com essa mão, ele recebe os benefícios do material especial mitral (mesmo que tenha outro material). Requer 2º círculo.",
      },
    ],
  },
  {
    id: "toque-do-horizonte",
    name: "Toque do Horizonte",
    types: ["arcane"],
    circle: 1,
    school: "transmutation",
    sourcePage: 255,
    execution: "padrão",
    range: "toque",
    summary: "Aumenta o alcance de uma arma de ataque à distância.",
    target: "1 arma de ataque à distância",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Aumenta o alcance da arma em um passo (curto para médio, médio para longo); se já for longo, é dobrado. Os efeitos contam como bônus de encanto.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A arma ignora camuflagem leve e penalidades por cobertura leve.",
      },
      {
        cost: "+1 PM",
        description:
          "Além do normal, a arma fornece +1 em testes de ataque e rolagens de dano feitos dentro do alcance original.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o bônus do aprimoramento acima em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description:
          "A margem de ameaça da arma aumenta em +1. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para uma arma de arremesso e a duração para sustentada. Em vez do normal, a arma recebe o benefício do encanto dançarina. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "transposicao",
    name: "Transposição",
    types: ["arcane"],
    circle: 2,
    school: "conjuration",
    sourcePage: 255,
    execution: "padrão",
    range: "curto",
    summary: "Faz duas criaturas trocarem de lugar.",
    target: "2 criaturas voluntárias",
    area: null,
    duration: "instantânea",
    resistance: null,
    description:
      "Teletransporta duas criaturas, incluindo seu equipamento, fazendo com que troquem de lugar imediatamente.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta o número de alvos em +2. Você determina com quais criaturas cada alvo troca de lugar.",
      },
      {
        cost: "+5 PM",
        description:
          "A troca não exige linha de efeito, mas os alvos ainda devem estar no alcance. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para 2 criaturas do tipo lacaio e adiciona resistência (Vontade anula). Requer 4º círculo.",
      },
    ],
  },
  {
    id: "viagem-onirica",
    name: "Viagem Onírica",
    types: ["arcane"],
    circle: 2,
    school: "divination",
    sourcePage: 255,
    execution: "padrão",
    range: "pessoal",
    summary: "Seu espírito deixa o corpo adormecido e viaja incorpóreo.",
    target: "você",
    area: null,
    duration: "cena",
    resistance: null,
    description:
      "Você adormece e abandona o corpo, tornando-se um espírito incorpóreo com deslocamento de voo 18m. Vê e ouve, mas não fala, não ataca, não lança magias nem interage com criaturas e objetos materiais; pode ser visto (translúcido) e afetado por efeitos que afetem incorpóreos. Ao fim, volta ao corpo e desperta; a magia também acaba se o corpo for perturbado. Você sofre –10 em Percepção para ruídos perto do corpo.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Você pode falar em sua forma incorpórea. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Você pode lançar magias em sua forma incorpórea. Requer 4º círculo.",
      },
    ],
  },
];

export const heroesOfArtonSpells: readonly Spell[] = Object.freeze(
  heroesOfArtonSpellDefinitions.flatMap(({ types, ...spell }) =>
    types.map((type) => ({
      source: SOURCE_HEROES_OF_ARTON,
      ...spell,
      type,
    })),
  ),
);
