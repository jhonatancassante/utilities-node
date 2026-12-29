import type {
  Spell,
  SpellDefinition,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Magias divinas de Deuses de Arton (pp. 60–65 do livro), com o texto
// parafraseado. `types` indica as listas em que a magia aparece: "universal"
// vira uma entrada arcana e uma divina. Os aprimoramentos exclusivos de
// devotos, raças ou classes trazem a restrição no custo, como no Livro Base.
const godsOfArtonSpellDefinitions: SpellDefinition[] = [
  {
    id: "arma-de-jade",
    name: "Arma de Jade",
    types: ["divine"],
    circle: 1,
    school: "transmutation",
    sourcePage: 60,
    execution: "padrão",
    range: "toque",
    summary: "Dá a uma arma as qualidades místicas do jade.",
    target: "1 arma",
    duration: "cena",
    resistance: null,
    description:
      "A arma se torna mágica, pode ser sacada e guardada como ação livre e fornece +1 em testes de ataque e rolagens de dano (bônus de encanto). Contra espíritos, os bônus são dobrados.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "A arma causa +1d4 de dano de eletricidade.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o bônus de ataque e dano em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM (Apenas Devotos de Lin-Wu)",
        description:
          "Muda o bônus de dano do aprimoramento de eletricidade para +2d4.",
      },
    ],
  },
  {
    id: "arsenal-de-allihanna",
    name: "Arsenal de Allihanna",
    types: ["divine"],
    circle: 1,
    school: "transmutation",
    sourcePage: 60,
    execution: "padrão",
    range: "pessoal",
    summary: "Invoca uma arma de madeira mágica em sua mão.",
    effect: "arma criada em sua mão",
    duration: "cena",
    resistance: null,
    description:
      "Você invoca uma arma à sua escolha, de madeira mágica, que dá +1 em ataque e dano (bônus de encanto) e conta como arma primitiva para efeitos como Armamento da Natureza. Armas de disparo produzem a própria munição. Não cria armas complexas (bestas, armas de fogo) e os efeitos só funcionam em suas mãos. Antes se chamava Armamento de Allihanna.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta o bônus em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description:
          "A arma (ou sua munição) fica coberta de espinhos: causa +1d6 de dano e o alvo fica sangrando.",
      },
      {
        cost: "+3 PM (Apenas Devotos de Allihanna ou Dahllan)",
        description:
          "Muda o alvo para uma planta e o alcance para toque. A planta manifesta uma arma corpo a corpo simples de madeira Tollon e uma armadura de couro batido reforçada, que você empunha e veste como ação livre e que somem quando a magia acaba. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "bofetada-de-nimb",
    name: "Bofetada de Nimb",
    types: ["divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 60,
    execution: "padrão",
    range: "curto",
    summary: "Uma mão mágica esbofeteia o alvo, humilhando-o.",
    target: "1 humanoide",
    duration: "instantânea",
    resistance: "Vontade parcial",
    description:
      "Uma mão mágica esbofeteia o alvo e desaparece. O golpe não causa dano, mas humilha: se o alvo falhar, fica desprevenido por 1 rodada e vulnerável; se passar, fica apenas vulnerável por 1 rodada.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Alvos que falhem na resistência ficam vulneráveis pela cena.",
      },
      { cost: "+2 PM", description: "Muda o alvo para 1 criatura." },
      {
        cost: "+2 PM",
        description:
          "Em vez do normal, a mão dá tapinhas que acalmam os alvos e anulam uma condição entre abalado, alquebrado, apavorado e frustrado. Requer 2º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Alvos que falhem ficam desprevenidos por 1d4+1 rodadas, em vez de apenas 1.",
      },
      {
        cost: "+5 PM (Apenas Devotos de Nimb)",
        description: "Afeta todos os alvos válidos à sua escolha no alcance.",
      },
    ],
  },
  {
    id: "couraca-de-allihanna",
    name: "Couraça de Allihanna",
    types: ["divine"],
    circle: 2,
    school: "abjuration",
    sourcePage: 60,
    execution: "padrão",
    range: "toque",
    summary: "Transforma uma armadura ou vestuário em couraça arbórea.",
    target: "1 armadura ou vestuário",
    duration: "cena",
    resistance: null,
    description:
      "Em uma armadura, o bônus na Defesa aumenta em +2; em um vestuário, ele passa a dar +2 na Defesa (não cumulativo com armadura). Os efeitos contam como bônus de encanto e a magia só pode ser lançada em terrenos naturais. Dahllan recebem 1 PM para usar em aprimoramentos ao lançá-la.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Aumenta a Defesa em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description: "Suas magias de evocação e transmutação custam –1 PM.",
      },
      {
        cost: "+2 PM",
        description:
          "O alvo é recoberto por folhas e galhos: +5 em Furtividade e pode se esconder sem camuflagem ou cobertura.",
      },
      {
        cost: "+2 PM",
        description:
          "O alvo dá o mesmo bônus em testes de resistência. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "O alvo é recoberto de esporos de cogumelo: quem fizer um ataque corpo a corpo contra você faz um teste de Fortitude (CD da magia); se falhar, fica paralisada por 1 rodada (uma vez por cena) e lenta; se passar, fica lenta por 1 rodada. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "escapatoria-de-hyninn",
    name: "Escapatória de Hyninn",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 61,
    execution: "reação",
    range: "pessoal",
    summary: "Uma agilidade súbita para escapar de um perigo.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Você recebe +5 em um teste de Ladinagem para desarmar armadilhas ou de Reflexos.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda a execução para padrão e a duração para cena; o bônus vale para todos os testes dessas perícias. Requer 3º círculo.",
      },
      {
        cost: "+3 PM (Apenas Devotos de Hyninn)",
        description: "Além do normal, o alvo pode usar Evasão.",
      },
      {
        cost: "+7 PM (Apenas Devotos de Hyninn)",
        description:
          "Além do normal, o alvo pode usar Evasão Aprimorada. Requer 4º círculo.",
      },
    ],
  },
  {
    id: "euforia-de-valkaria",
    name: "Euforia de Valkaria",
    types: ["divine"],
    circle: 1,
    school: "enchantment",
    sourcePage: 61,
    execution: "padrão",
    range: "pessoal",
    summary: "Apaga o medo e anima o alvo diante de desafios árduos.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "O alvo fica imune a medo e recebe +1 em testes de ataque quando luta em desvantagem (contra o dobro de inimigos do seu grupo, ou com ND maior que o do grupo).",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta o bônus de ataque em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a execução para reação e a duração para 1 rodada; em vez do normal, o alvo recebe imunidade a medo e +5 em Vontade. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alvo para esfera de 3m de raio: você e os aliados na área são afetados. Requer 2º círculo.",
      },
      {
        cost: "+1 PM (Apenas Devotos de Valkaria)",
        description: "Muda o alcance para toque e o alvo para 1 criatura.",
      },
    ],
  },
  {
    id: "execucao-de-thwor",
    name: "Execução de Thwor",
    types: ["divine"],
    circle: 1,
    school: "necromancy",
    sourcePage: 61,
    execution: "movimento",
    range: "curto",
    summary: "Transforma o próximo ataque em um acerto crítico.",
    target: "1 humanoide sob efeito de uma condição de medo",
    duration: "1 rodada",
    resistance: "Vontade anula",
    description:
      "Se você acertar seu próximo ataque no alvo, ele se torna um acerto crítico. Se já for um crítico natural, o multiplicador aumenta em +1.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Muda o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Em vez do normal, afeta 1 alvo sob efeito de uma condição mental. Requer 3º círculo.",
      },
      {
        cost: "+7 PM (Apenas Devotos de Thwor)",
        description:
          "Se o ataque for um acerto crítico natural, em vez do normal ele causa o efeito de um golpe de misericórdia. Requer 5º círculo.",
      },
    ],
  },
  {
    id: "flecha-de-luz",
    name: "Flecha de Luz",
    types: ["arcane", "divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 61,
    execution: "padrão",
    range: "médio",
    summary: "Uma flecha luminosa fere o alvo e o ofusca.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Reflexos parcial",
    description:
      "O alvo sofre 2d8+2 de dano de luz e fica ofuscado por 1 rodada. Passar na resistência reduz o dano à metade e evita a condição.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para uma criatura que tenha causado dano a você ou aos seus aliados na última rodada e os dados de dano para d10.",
      },
      { cost: "+2 PM", description: "Aumenta o dano em +1d8+1." },
      {
        cost: "+2 PM",
        description:
          "Aumenta o número de alvos em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+2 PM (Apenas Arcanos)",
        description:
          "Alvos que falhem na resistência ficam cegos por 1 rodada e então ofuscados. Requer 2º círculo.",
      },
      {
        cost: "+3 PM (Apenas Arqueiros de Lenórienn)",
        description:
          "Muda o alcance para pessoal, o alvo para seu arco arcano, a duração para sustentada e a resistência para nenhuma. O arco emite luz como uma tocha e causa +2d8+2 de dano de luz; criaturas feridas por ele ficam ofuscadas.",
      },
      {
        cost: "+1 PM (Apenas Elfos)",
        description:
          "Muda o alvo para 1 duyshidakk ou 1 devoto de Aharadak, Tauron ou Thwor e os dados de dano para d10.",
      },
      {
        cost: "+2 PM (Apenas Divinos)",
        description:
          "Para cada alvo que falhar na resistência, o próximo aliado que causar dano a ele recebe PV temporários iguais à metade do dano da magia. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "frescor-de-lena",
    name: "Frescor de Lena",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 61,
    execution: "padrão",
    range: "pessoal",
    summary: "Uma aura refrescante purifica o ar ao redor.",
    area: "raio de 9m",
    duration: "instantânea",
    resistance: null,
    description:
      "A aura envolve você e os aliados na área e elimina fumaça, poeira, gás nocivo, nuvem ácida ou veneno de inalação, exceto os gerados por magias de 2º círculo ou maior.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em 1 o círculo de magia afetado (limitado pelo círculo máximo que você pode lançar).",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque, a área para alvo (1 criatura) e a duração para 1 dia; em vez do normal, suprime uma doença do alvo. Requer 2º círculo.",
      },
      {
        cost: "+3 PM (Apenas Devotos de Lena)",
        description:
          "Como acima, e no teste da doença desse dia o alvo recebe +5. Requer 3º círculo.",
      },
      {
        cost: "+9 PM (Apenas Devotos de Lena)",
        description:
          "Muda o alcance para toque, a área para alvo (1 criatura) e adiciona componente material (ervas de T$ 1.000): o alvo recupera 1 ponto de atributo perdido por doença. Requer 4º círculo.",
      },
    ],
  },
  {
    id: "furia-dos-antepassados",
    name: "Fúria dos Antepassados",
    types: ["divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 61,
    execution: "padrão",
    range: "curto",
    summary: "Um antepassado da vítima a acusa e pune.",
    target: "1 humanoide",
    duration: "instantânea",
    resistance: "Vontade parcial",
    description:
      "A alma de um antepassado do alvo o acusa de erros passados: ele sofre 1d6 de dano psíquico e 1d6 de dano de luz e fica pasmo por 1 rodada (só na primeira vez que for alvo da magia na cena). Passar na resistência reduz o dano à metade e evita a condição.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o número de alvos em +1. Requer 2º círculo.",
      },
      {
        cost: "+4 PM",
        description: "Aumenta o dano psíquico e de luz em +1d6 cada.",
      },
      {
        cost: "+0 PM (Apenas Devotos de Lin-Wu)",
        description:
          "Muda o alvo para 1 criatura inteligente (Int –3 ou maior).",
      },
    ],
  },
  {
    id: "futuro-melhor",
    name: "Futuro Melhor",
    types: ["divine"],
    circle: 1,
    school: "divination",
    sourcePage: 62,
    execution: "reação",
    range: "pessoal",
    summary: "Escolhe o melhor caminho de um evento muito recente.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "O alvo recebe +2 em um teste cujo dado já foi rolado, mas cujo resultado o mestre ainda não declarou.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Thyatis)",
        description: "Muda o bônus para 1d4+2.",
      },
    ],
  },
  {
    id: "infortunio-de-sszzaas",
    name: "Infortúnio de Sszzaas",
    types: ["divine"],
    circle: 1,
    school: "necromancy",
    sourcePage: 62,
    execution: "padrão",
    range: "curto",
    summary: "Maldição menor que reduz a resiliência da vítima.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "O alvo sofre –2 em testes da sua resistência originalmente mais baixa.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A vítima também perde a imunidade a venenos até o fim da próxima rodada. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta a penalidade em –1 (limitada pelo círculo máximo de magia que você pode lançar).",
      },
      {
        cost: "+3 PM (Apenas Devotos de Sszzaas)",
        description:
          "Quando o alvo morre, deixa um pequeno cristal com memórias e segredos; ao resolver uma busca, um personagem pode quebrá-lo para receber +2 em um teste de perícia. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "instante-estoico",
    name: "Instante Estoico",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 62,
    execution: "reação",
    range: "pessoal",
    summary: "A proteção de Khalmyr reduz um dano não mágico.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Quando sofre dano não mágico, você recebe RD 10 contra esse dano.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda a RD para 20. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Para cada 10 pontos de dano que a magia reduzir em um turno, sua próxima rolagem de dano até a próxima rodada causa +1d6 de dano de essência.",
      },
      {
        cost: "+1 PM (Apenas Devotos de Khalmyr)",
        description:
          "Muda a execução para padrão e a duração para cena, até ser descarregada: ao sofrer dano não mágico, você pode receber RD 10. Descarrega após o terceiro uso. Requer 3º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Khalmyr)",
        description: "Muda o alcance para toque e o alvo para 1 criatura.",
      },
    ],
  },
  {
    id: "magia-dadivosa",
    name: "Magia Dadivosa",
    types: ["divine"],
    circle: 1,
    school: "transmutation",
    sourcePage: 62,
    execution: "movimento",
    range: "pessoal",
    summary: "Dádivas caóticas de Wynna rendem PM temporários.",
    target: "você",
    duration: "cena, até ser descarregada",
    resistance: null,
    description:
      "No início do seu turno, role 1d4: com um 4, você recebe 1 PM temporário que só pode ser gasto em aprimoramentos de magias. A magia descarrega ao somar 4 PM temporários e só pode ser lançada uma vez por cena.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 criatura. Requer 3º círculo.",
      },
      {
        cost: "+0 PM (Apenas Devotos de Wynna)",
        description:
          "Muda a execução para padrão, o ganho para +2 PM temporários e o limite para descarregar para 8 PM.",
      },
    ],
  },
  {
    id: "orbe-do-oceano",
    name: "Orbe do Oceano",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 62,
    execution: "padrão",
    range: "pessoal",
    summary: "Um globo de água salgada o protege.",
    target: "você",
    duration: "sustentada",
    resistance: null,
    description:
      "Você cria um globo protetor de água salgada, que ocupa 1 quadrado, o acompanha e fornece camuflagem leve e cobertura leve.",
    enhancements: [
      {
        cost: "+4 PM",
        description: "Muda a duração para cena. Requer 3º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos do Oceano)",
        description:
          "Você é considerado submerso: precisa prender a respiração (a menos que respire debaixo d'água), sofre só metade do dano de armas de corte e impacto que não sejam naturais e conta como submerso para os benefícios de suas habilidades.",
      },
    ],
  },
  {
    id: "paixao-de-marah",
    name: "Paixão de Marah",
    types: ["divine"],
    circle: 1,
    school: "enchantment",
    sourcePage: 62,
    execution: "padrão",
    range: "pessoal",
    summary: "Um magnetismo pessoal torna o alvo mais atraente.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Você recebe +2 em perícias originalmente baseadas em Carisma (exceto Intimidação).",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Muda o alcance para curto e o alvo para 1 criatura.",
      },
      {
        cost: "+1 PM (Apenas Devotos de Marah)",
        description:
          "O alvo também recebe +1 em Carisma, sem PV ou PM adicionais.",
      },
      {
        cost: "+3 PM (Apenas Devotos de Marah)",
        description: "Muda a duração para 1 dia. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "percepcao-rubra",
    name: "Percepção Rubra",
    types: ["arcane", "divine"],
    circle: 1,
    school: "divination",
    sourcePage: 63,
    execution: "padrão",
    range: "pessoal",
    summary: "A estranha percepção de tempo dos lefeu antecipa momentos.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "O alvo recebe +1 em testes de ataque, em Reflexos e na Defesa.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alcance para curto e o alvo para 1 criatura.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Aharadak)",
        description:
          "Aumenta o bônus em +1 (limitado pelo círculo máximo de magia que você pode lançar).",
      },
    ],
  },
  {
    id: "perturbacao-sombria",
    name: "Perturbação Sombria",
    types: ["divine"],
    circle: 1,
    school: "illusion",
    sourcePage: 63,
    execution: "padrão",
    range: "pessoal",
    summary: "Uma aura de sombras e rangidos atrapalha a percepção alheia.",
    area: "aura de 6m de raio",
    duration: "cena",
    resistance: null,
    description:
      "Com a proteção de Tenebra, você emana uma aura de sombras com 6m de raio, cheia de rangidos, vultos e faces macabras. As demais criaturas na área sofrem –5 em testes de Percepção. Medo.",
    enhancements: [
      { cost: "+2 PM", description: "Muda o efeito para aura de 9m." },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura ou objeto, que emana a aura.",
      },
      {
        cost: "+5 PM",
        description:
          "Você escolhe quais criaturas são afetadas pela aura. Requer 2º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda o alcance para curto, o alvo para esfera de 6m de raio, a execução para 1 hora, a duração para permanente e adiciona componente material (incenso e óleos de T$ 1.000). Requer 5º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Tenebra)",
        description:
          "Adiciona resistência (Vontade parcial): criaturas que comecem o turno na área ficam abaladas; passar evita a condição e impede de ser abalada por esta magia até o fim da cena. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "poder-de-kallyadranoch",
    name: "Poder de Kallyadranoch",
    types: ["divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 63,
    execution: "movimento",
    range: "pessoal",
    summary: "Aumenta a CD das suas habilidades de dano elemental.",
    target: "você",
    duration: "1 turno",
    resistance: null,
    description:
      "Até o fim do seu turno, a CD para resistir às suas habilidades mágicas que causam dano de ácido, eletricidade, fogo ou frio aumenta em +2.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta a CD em +1 (limitada pelo círculo máximo de magia que você pode lançar). Requer 3º círculo.",
      },
      {
        cost: "+1 PM (Apenas Devotos de Kallyadranoch)",
        description:
          "Quem falhar na resistência sofre uma condição conforme o dano: ácido, vulnerável até o fim da cena; eletricidade, atordoado por 1 rodada (uma vez por cena); fogo, em chamas e vulnerável enquanto estiver em chamas; frio, lento até o fim da cena. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "posse-de-arsenal",
    name: "Posse de Arsenal",
    types: ["divine"],
    circle: 1,
    school: "conjuration",
    sourcePage: 63,
    execution: "padrão",
    range: "pessoal",
    summary: "Cria um vínculo com seus pertences, dificultando perdê-los.",
    target: "1 item empunhado",
    duration: "1 dia",
    resistance: null,
    description:
      "Você recebe +5 em testes contra as manobras desarmar e quebrar e em Percepção contra punga para roubar o item. Se ele for tirado de você involuntariamente e estiver em alcance curto, você pode invocá-lo às suas mãos com uma ação livre.",
    enhancements: [
      {
        cost: "+2 PM (Apenas Devotos de Arsenal)",
        description:
          "Você também pode convocar uma arma à sua mão mesmo se ela tiver sido arremessada voluntariamente.",
      },
    ],
  },
  {
    id: "protecao-de-tauron",
    name: "Proteção de Tauron",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 63,
    execution: "movimento",
    range: "curto",
    summary: 'Luz sagrada torna o alvo um "protegido".',
    target: "1 criatura que não você",
    duration: "cena",
    resistance: null,
    description:
      "O alvo recebe +2 na Defesa e, quando se move na sua direção, seu deslocamento é dobrado. Você sabe a direção e a distância dele e se está ferido ou afetado por condições, qualquer que seja a distância. Não pode ser lançada enquanto você for o protegido de outra criatura.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Você pode usar habilidades mágicas de alcance toque no alvo como se tivessem alcance curto.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o bônus na Defesa em +2 (limitado ao dobro do círculo máximo de magia que você pode lançar). Requer 2º círculo.",
      },
      {
        cost: "+2 PM (Apenas Minotauros)",
        description:
          "Uma vez por rodada, quando uma criatura faz uma ação hostil contra o protegido, você gasta 1 PM para fazer um ataque corpo a corpo contra ela, se estiver em seu alcance pessoal.",
      },
    ],
  },
  {
    id: "punicao-do-profano",
    name: "Punição do Profano",
    types: ["divine"],
    circle: 2,
    school: "evocation",
    sourcePage: 63,
    execution: "padrão",
    range: "curto",
    summary: "Um brado fere devotos de deuses de energia oposta.",
    target: "1 humanoide",
    duration: "instantânea",
    resistance: "Vontade reduz à metade",
    description:
      "Causa 6d8 de dano de impacto a devotos de deuses que canalizam a energia oposta à do seu deus (se a sua divindade canaliza energia positiva, afeta os de energia negativa, e vice-versa). Devotos de deuses díspares, que canalizam qualquer energia ou ambas, e criaturas sem devoção sofrem só metade do dano. Celestiais e abissais contam como devotos de energia positiva e negativa, respectivamente; suraggel são afetados conforme a herança (a natureza planar prevalece sobre a devoção).",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alvo para 1 espírito ou morto-vivo.",
      },
      { cost: "+2 PM", description: "Aumenta o dano em +2d8." },
      { cost: "+2 PM", description: "Muda o alvo para 1 criatura." },
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "sigilo-de-sszzaas",
    name: "Sigilo de Sszzaas",
    types: ["divine"],
    circle: 1,
    school: "abjuration",
    sourcePage: 64,
    execution: "padrão",
    range: "pessoal",
    summary: "Preserva sua privacidade contra quem busca informações.",
    target: "você",
    duration: "1 dia",
    resistance: null,
    description:
      "Quem fizer testes de perícia para obter informação a seu respeito (Percepção para notá-lo, Conhecimento e Investigação para descobrir algo sobre você, Intuição para discernir mentiras e disfarces) sofre –5 nesses testes.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para 1 criatura. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Adiciona resistência (Vontade evita): criaturas que usem habilidades mágicas de detecção, como Vidência, fazem um teste de Vontade; se falharem, a habilidade não funciona e novas tentativas da mesma criatura falham automaticamente durante a magia. Requer 2º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Sszzaas)",
        description: "Muda a penalidade para –10.",
      },
    ],
  },
  {
    id: "siroco-de-azgher",
    name: "Siroco de Azgher",
    types: ["divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 64,
    execution: "padrão",
    range: "curto",
    summary: "Uma tempestade de areia focada esfola o alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "A criatura sofre dano de corte conforme a proteção: 3d6 sem armadura, 2d6 com armadura leve e 1d6 com armadura pesada.",
    enhancements: [
      { cost: "+1 PM", description: "Aumenta o dano em +1d6." },
      { cost: "+1 PM", description: "Muda o tipo de dano para luz." },
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para pessoal e o alvo para cone de 9m. Requer 2º círculo.",
      },
      {
        cost: "+1 PM (Apenas Devotos de Azgher)",
        description: "Quem falhar na resistência fica em chamas e sangrando.",
      },
    ],
  },
  {
    id: "sorriso-da-fortuna",
    name: "Sorriso da Fortuna",
    types: ["divine"],
    circle: 1,
    school: "evocation",
    sourcePage: 64,
    execution: "padrão",
    range: "pessoal",
    summary: "Permite manipular os resultados de jogos de azar.",
    target: "você",
    duration: "1 dia, até ser descarregada",
    resistance: null,
    description:
      "Ao fazer um teste de Jogatina (ou relacionado a um jogo, a critério do mestre), você rola dois dados e usa o melhor. A magia descarrega após três usos. Afeta só jogos e itens mundanos; grandes cassinos têm vigilantes atentos a ela.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em +1 o total de usos antes de descarregar.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a execução para reação, o alcance para curto e o alvo para 1 criatura, e você a lança só com concentração: em vez do normal, confunde um dos jogadores, que rola o teste de Jogatina com dois dados e usa o pior.",
      },
      {
        cost: "+3 PM",
        description:
          'Você escolhe um "número da sorte": se for rolado em qualquer dado, conta como um 20 natural. Requer 2º círculo.',
      },
      {
        cost: "+1 PM (Apenas Devotos de Hyninn)",
        description:
          "Muda a execução para reação e a duração para instantânea; em vez do normal, no primeiro teste de uma perícia em uma cena você rola dois dados e usa o melhor.",
      },
    ],
  },
  {
    id: "toque-de-megalokk",
    name: "Toque de Megalokk",
    types: ["divine"],
    circle: 1,
    school: "transmutation",
    sourcePage: 65,
    execution: "padrão",
    range: "pessoal",
    summary: "Você se deforma em uma criatura do tipo monstro.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Você vira uma criatura do tipo monstro: +5 em Intimidação, –5 nas demais perícias baseadas em Carisma, e uma arma natural à escolha entre chifre, ferrão e mordida (1d6, crítico x2, perfuração). Uma vez por rodada, ao usar a ação agredir com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a arma natural.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A margem de ameaça das suas armas naturais aumenta em +1.",
      },
      {
        cost: "+2 PM",
        description:
          "O dano das suas armas naturais aumenta em um passo. Requer 3º círculo.",
      },
      {
        cost: "+5 PM (Apenas Devotos de Megalokk)",
        description: "Você também recebe redução de dano 5. Requer 2º círculo.",
      },
    ],
  },
  {
    id: "traicao-da-lamina",
    name: "Traição da Lâmina",
    types: ["divine"],
    circle: 2,
    school: "abjuration",
    sourcePage: 65,
    execution: "padrão",
    range: "curto",
    summary: "Amaldiçoa uma arma contra o próprio usuário.",
    target: "1 arma em posse de uma criatura",
    duration: "cena, até ser descarregada",
    resistance: "Vontade (veja texto)",
    description:
      "Quando o usuário ataca com a arma, faz um teste de Vontade. Se falhar, a arma se volta contra ele, que se torna o alvo do próprio ataque. Após esse ataque, bem-sucedido ou não, a magia descarrega.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Em vez do usuário, a arma se volta para outra criatura em alcance curto que você perceba, à sua escolha.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para 1 arma e a duração para 1 dia, até ser descarregada. Requer 3º círculo.",
      },
      { cost: "+2 PM", description: "Aumenta o número de alvos em +1." },
      {
        cost: "+2 PM",
        description:
          "Adiciona componente material (uma dose de veneno): além do normal, o ataque envenena o usuário com esse veneno (a CD é a da magia).",
      },
    ],
  },
  {
    id: "traicao-magica",
    name: "Traição Mágica",
    types: ["arcane", "divine"],
    circle: 2,
    school: "abjuration",
    sourcePage: 65,
    execution: "padrão",
    range: "curto",
    summary: "Desestabiliza magias ativas no alvo, causando descargas.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Vontade reduz à metade",
    description:
      "Para cada círculo das magias que afetam o alvo, ele sofre 1d8 de dano de essência. Um alvo sob Velocidade e Voo (2º e 3º círculos) sofre 5d8.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description: "Muda a resistência para nenhuma. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "voz-da-razao",
    name: "Voz da Razão",
    types: ["divine"],
    circle: 1,
    school: "enchantment",
    sourcePage: 65,
    execution: "padrão",
    range: "pessoal",
    summary: "A mente transborda de argumentos e informações.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Iluminada por Tanna-Toh, sua mente fornece +5 em Conhecimento, Diplomacia e Intimidação.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Muda o bônus para +10. Requer 2º círculo.",
      },
      {
        cost: "+2 PM (Apenas Devotos de Tanna-Toh)",
        description:
          "Você também recebe +5 em Intuição e em testes de Investigação para interrogar.",
      },
    ],
  },
];

export const godsOfArtonSpells: readonly Spell[] = Object.freeze(
  godsOfArtonSpellDefinitions.flatMap(({ types, ...spell }) =>
    types.map((type) => ({
      source: SOURCE_GODS_OF_ARTON,
      ...spell,
      type,
    })),
  ),
);
