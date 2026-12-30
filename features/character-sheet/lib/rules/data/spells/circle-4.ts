import type { SpellCircle } from "./index.ts";

// Magias do 4º círculo: nomes por escola (arcanas e divinas) e detalhes por id.

export const circle4Spells: SpellCircle = {
  arcane: [
    ["abjuration", ["Campo Antimagia", "Libertação"]],
    ["divination", ["Sonho", "Visão da Verdade"]],
    ["enchantment", ["Alterar Memória", "Marionete"]],
    [
      "evocation",
      [
        "Raio Polar",
        "Relâmpago Flamejante de Reynard",
        "Talho Invisível de Edauros",
      ],
    ],
    ["illusion", ["Duplicata Ilusória", "Explosão Caleidoscópica"]],
    [
      "conjuration",
      ["Conjurar Elemental", "Mão Poderosa de Talude", "Viagem Planar"],
    ],
    ["necromancy", ["Assassino Fantasmagórico", "Muralha de Ossos"]],
    [
      "transmutation",
      [
        "Animar Objetos",
        "Controlar a Gravidade",
        "Desintegrar",
        "Forma Etérea",
      ],
    ],
  ],
  divine: [
    ["abjuration", ["Cúpula de Repulsão", "Libertação"]],
    ["divination", ["Premonição", "Visão da Verdade"]],
    ["conjuration", ["Guardião Divino", "Viagem Planar"]],
    ["enchantment", ["Conceder Milagre"]],
    [
      "evocation",
      [
        "Círculo da Restauração",
        "Cólera de Azgher",
        "Manto do Cruzado",
        "Terremoto",
      ],
    ],
    ["necromancy", ["Ligação Sombria", "Muralha de Ossos"]],
    ["transmutation", ["Controlar o Clima"]],
  ],
  details: {
    "campo-antimagia": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Cria uma barreira móvel que suprime efeitos mágicos dentro de seu raio.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você é cercado por uma barreira invisível com 3 metros de raio que o acompanha. A barreira suprime habilidades mágicas e itens mágicos que entrem em sua área enquanto permanecerem nela. Criaturas convocadas que entrem em um Campo Antimagia desaparecem e reaparecem na mesma posição quando a duração do campo termina, desde que a duração da magia que as convocou ainda esteja ativa. Criaturas mágicas ou imbuídas com magia durante sua criação não são diretamente afetadas pelo Campo Antimagia. Entretanto, como qualquer criatura, não podem usar magias ou habilidades mágicas dentro dele. Magias que dissipam outras magias, como Dissipar Magia, não dissipam um Campo Antimagia. Dois Campos na mesma área não se neutralizam. Artefatos e deuses maiores não são afetados por um Campo Antimagia.",
      enhancements: [],
    },
    libertacao: {
      execution: "padrão",
      range: "curto",
      summary:
        "Liberta o alvo de efeitos que restrinjam ou impeçam seu deslocamento.",
      target: "1 criatura",
      duration: "cena",
      resistance: null,
      description:
        "O alvo fica imune às condições agarrado e paralisado e ignora efeitos que impeçam, restrinjam ou reduzam seu deslocamento. Também pode usar habilidades que exigem liberdade de movimentos mesmo quando estiver usando armadura ou escudo.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Também permite caminhar sobre água ou outros líquidos com deslocamento normal, sem proteger contra os efeitos nocivos do líquido.",
        },
        {
          cost: "+2 PM",
          description:
            "Também permite escolher 20 em todos os testes de Atletismo.",
        },
        {
          cost: "+2 PM",
          description:
            "Também permite escolher 20 em todos os testes de Acrobacia e realizar suas manobras mesmo sem treinamento.",
        },
        {
          cost: "+5 PM",
          description:
            "Muda o alcance para curto e o alvo para até cinco criaturas.",
        },
        {
          cost: "+5 PM",
          description: "Também dissipa Aprisionamento.",
        },
      ],
    },
    sonho: {
      execution: "10 minutos",
      range: "ilimitado",
      summary:
        "Permite entrar nos sonhos de uma criatura viva e conversar com ela.",
      target: "1 criatura viva",
      duration: "veja descrição",
      resistance: null,
      description:
        "O conjurador entra no sonho de uma criatura e pode conversar com ela até que desperte. Se o alvo estiver acordado, o conjurador permanece em transe até que ele adormeça; durante esse período fica indefeso e sem percepção dos arredores. O transe pode ser encerrado voluntariamente, terminando a magia.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Transforma o sonho em pesadelo. O alvo faz um teste de Vontade; se falhar, não recupera PV nem PM naquela noite, sofre 1d10 pontos de dano de trevas e desperta fatigado. Modificadores do teste dependem do quanto o conjurador conhece o alvo, seguindo os critérios usados por Vidência.",
        },
        {
          cost: "+1 PM",
          description:
            "Aumenta o número de alvos em +1. Todos os alvos compartilham o mesmo sonho (ou pesadelo) entre si e com você.",
        },
      ],
    },
    "visao-da-verdade": {
      execution: "movimento",
      range: "pessoal",
      summary:
        "Revela a forma verdadeira das coisas, atravessando camuflagem, escuridão, ilusões e transmutação.",
      target: "você",
      duration: "cena",
      resistance: null,
      description:
        "Você enxerga a forma real das coisas e vê através de camuflagem e escuridão, inclusive mágicas, além de efeitos de ilusão e transmutação, percebendo-os como formas translúcidas ou sobrepostas.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Muda o alcance para toque e o alvo para uma criatura.",
        },
        {
          cost: "+1 PM",
          description: "O alvo recebe sentidos apurados e +10 em Percepção.",
        },
        {
          cost: "+2 PM",
          description: "O alvo percebe falsidades e recebe +10 em Intuição.",
        },
        {
          cost: "+4 PM",
          description:
            "O alvo enxerga através de paredes e barreiras com até 30 cm de espessura, que parecem translúcidas.",
        },
      ],
    },
    "alterar-memoria": {
      execution: "padrão",
      range: "toque",
      summary: "Altera ou apaga lembranças recentes do alvo.",
      target: "1 criatura",
      duration: "instantânea",
      resistance: "Vontade evita",
      description:
        "Você invade a mente do alvo e modifica ou apaga as memórias que ele possui da última hora.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Muda o alcance para pessoal e o alvo para uma área em cone de 4,5 m.",
        },
        {
          cost: "+5 PM",
          description:
            "Permite alterar ou apagar as memórias das últimas 24 horas.",
        },
      ],
    },
    "raio-polar": {
      execution: "padrão",
      range: "médio",
      summary:
        "Dispara gelo concentrado que causa dano de frio e aprisiona o alvo em um bloco de gelo.",
      target: "1 criatura",
      duration: "instantânea",
      resistance: "Fortitude parcial",
      description:
        "Você dispara um raio azul esbranquiçado de gelo e ar congelante. O alvo sofre 10d8 pontos de dano de frio e fica preso em um bloco de gelo (paralisado). Se passar no teste de resistência, sofre metade do dano e, em vez de paralisado, fica lento por uma rodada. É possível quebrar o gelo para libertar uma criatura presa: o bloco tem 20 PV, RD 10 e é vulnerável a fogo. Uma criatura presa pode gastar uma ação completa para fazer um teste de Atletismo e se libertar do gelo (mesma CD para resistir à magia); cada vez que passar no teste, causa 10 pontos de dano ao bloco, ignorando a RD.",
      enhancements: [
        {
          cost: "+3 PM",
          description: "Aumenta o dano em +2d8.",
        },
        {
          cost: "+5 PM",
          description:
            "Muda o alvo para área de esfera com 6 m de raio. Em vez de um raio, você dispara uma bola de gelo que explode e aplica o efeito da magia em todas as criaturas na área.",
        },
      ],
    },
    "relampago-flamejante-de-reynard": {
      execution: "duas rodadas",
      range: "médio",
      summary:
        "Permite disparar bolas de fogo, relâmpagos ou uma descarga de energia mista.",
      effect: "bolas de fogo e relâmpagos",
      target: null,
      duration: "sustentada",
      resistance: "Reflexos reduz à metade",
      description:
        "Esta é uma magia poderosa, desenvolvida pelo metódico e impassível arquimago Reynard. Você invoca as energias elementais do fogo e do relâmpago, fazendo com que uma de suas mãos fique em chamas e a outra eletrificada. Pela duração da magia, pode usar uma ação de movimento para disparar uma bola de fogo que causa 10d6 pontos de dano de fogo numa esfera de 6 m de raio ou um relâmpago que causa 10d6 pontos de dano de eletricidade numa linha. Também pode, como uma ação padrão, usar as duas mãos num ataque de energia mista, causando 20d12 pontos de dano, metade de fogo e metade de eletricidade, numa esfera de 9 m de raio. Você precisa estar com as duas mãos livres para invocar o efeito misto; isso consome toda a energia da magia e a encerra imediatamente. Por se tratar de um ritual complexo, o tempo de execução não pode ser reduzido de nenhuma maneira.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Aumenta o dano das rajadas em +1d6 e o dano da rajada mista em +2d12.",
        },
      ],
    },
    "talho-invisivel-de-edauros": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Dispara uma lâmina de ar em um cone, causando dano de corte e sangramento.",
      area: "cone de 9 m",
      target: null,
      duration: "instantânea",
      resistance: "Fortitude parcial",
      description:
        "Você dispara uma lâmina de ar em alta velocidade. Criaturas na área sofrem 10d8 pontos de dano de corte e ficam sangrando. Quem passar em Fortitude sofre metade do dano e evita a condição.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano em +2d8.",
        },
        {
          cost: "+2 PM",
          description:
            "Muda o alvo para você e a duração para sustentada. Uma vez por rodada, como uma ação padrão, você pode disparar uma lâmina de ar contra um alvo em alcance médio, causando 6d8 de dano de corte; Fortitude reduz à metade.",
        },
      ],
    },
    "duplicata-ilusoria": {
      execution: "padrão",
      range: "médio",
      summary: "Cria uma cópia ilusória semirreal do próprio conjurador.",
      effect: "cópia ilusória",
      target: null,
      duration: "cena",
      resistance: null,
      description:
        "Você cria uma duplicata intangível, idêntica em aparência, som e cheiro. A cada turno, escolhe perceber o mundo pelos sentidos da cópia ou do corpo original. A duplicata reproduz suas ações e pode ser a origem de magias de toque ou alcance maior; para fazê-la agir de modo diferente, é preciso gastar uma ação de movimento. Uma criatura que interaja com ela pode fazer Vontade para reconhecer a ilusão, mas as magias originadas pela cópia são reais. Ela desaparece se sair do alcance.",
      enhancements: [
        {
          cost: "+3 PM",
          description: "Cria uma cópia adicional.",
        },
      ],
    },
    "explosao-caleidoscopica": {
      execution: "padrão",
      range: "curto",
      summary:
        "Desorienta criaturas com uma explosão de luzes estroboscópicas e sons cacofônicos.",
      area: "esfera com 6 m de raio",
      target: null,
      duration: "instantânea",
      resistance: "Fortitude parcial",
      description:
        "Uma explosão de luzes estroboscópicas e sons cacofônicos desorienta as criaturas conforme seu nível ou ND. Alvos de nível ou ND 4 ou menor que falhem ficam inconscientes; se passarem, ficam atordoados por 1d4 rodadas e enjoados pelo restante da cena. Alvos de nível ou ND entre 5 e 9 que falhem ficam atordoados por 1d4 rodadas e enjoados pelo restante da cena; se passarem, ficam atordoados por uma rodada e enjoados por 1d4 rodadas. Alvos de nível ou ND 10 ou maior que falhem ficam atordoados por uma rodada e enjoados por 1d4 rodadas; se passarem, ficam desprevenidos e enjoados por uma rodada. Uma criatura só pode ser atordoada por esta magia uma vez por cena.",
    },
    "conjurar-elemental": {
      execution: "completa",
      range: "médio",
      summary:
        "Transforma uma porção de matéria elemental inerte em um parceiro elemental Grande.",
      effect: "parceiro elemental",
      target: null,
      duration: "sustentada",
      resistance: null,
      description:
        "Transforma uma porção de um elemento inerte em um elemental Grande do mesmo elemento. O elemental é um parceiro mestre do tipo destruidor e de mais um tipo permitido pelo elemento; a habilidade do destruidor custa apenas 2 PM. Ele auxilia somente você e não conta no seu limite de parceiros. Ar: assassino, perseguidor ou vigilante, com dano de eletricidade. Água: ajudante, guardião ou médico, com dano de frio. Fogo: atirador, combatente ou fortão, com dano de fogo. Terra: combatente, guardião ou montaria, com dano de impacto.",
      enhancements: [
        {
          cost: "+5 PM",
          description:
            "O elemental passa a Enorme e recebe dois tipos de parceiro indicados para seu elemento.",
        },
        {
          cost: "+5 PM",
          description:
            "Conjura um elemental de cada tipo. Ao lançar a magia, escolha se cada um auxiliará você ou um aliado em alcance. Requer 5º círculo.",
        },
      ],
    },
    "mao-poderosa-de-talude": {
      execution: "padrão",
      range: "médio",
      summary:
        "Cria uma mão gigante de energia que protege o conjurador e pode agarrar, esmagar ou empurrar um oponente.",
      effect: "mão gigante de energia",
      target: null,
      duration: "sustentada",
      resistance: null,
      description:
        "Uma mão flutuante Grande sempre se posiciona entre você e um oponente a sua escolha, fornecendo cobertura leve (+5 na Defesa) contra ele. Nada é capaz de enganar a mão — escuridão, invisibilidade, metamorfose e disfarces mundanos não a impedem de protegê-lo. A mão tem Defesa 20 e PV e resistências iguais aos seus. Com uma ação de movimento, você pode comandá-la para protegê-lo de outro oponente ou realizar uma destas ações: Agarrar, usando seu Misticismo com +10; a mão mantém o oponente agarrado, mas não causa dano. Esmagar um oponente agarrado, causando 2d6+10 pontos de dano de impacto. Empurrar, usando seu Misticismo com +10; a mão acompanha o oponente para empurrá-lo o máximo possível, dentro do alcance da magia.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano de Esmagar em +1d6+5.",
        },
        {
          cost: "+5 PM",
          description:
            "Muda o bônus adicional de Misticismo da mão (Agarrar e Empurrar) para +20. Requer 5º círculo.",
        },
      ],
    },
    "viagem-planar": {
      execution: "completa",
      range: "toque",
      summary: "Transporta o conjurador para outro plano da Criação.",
      target: "você",
      duration: "instantânea",
      resistance: null,
      specialCosts:
        "Bastão de metal precioso em forma de forquilha, no valor de T$ 1.000; o tipo de metal determina o plano de destino.",
      description:
        "Você viaja instantaneamente para outro plano da Criação. Ao chegar, surge a uma distância aleatória entre 10 km e 1.000 km do destino pretendido. O tipo do metal da forquilha usada como componente material determina para qual plano você será enviado.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Muda o alvo para até cinco criaturas voluntárias que você esteja tocando.",
        },
      ],
    },
    "assassino-fantasmagorico": {
      execution: "padrão",
      range: "longo",
      summary:
        "Cria uma aparição baseada no maior medo do alvo, que o persegue e ataca.",
      target: "1 criatura",
      duration: "cena ou até ser descarregada",
      resistance: "Vontade evita, Fortitude parcial",
      description:
        "Usando os medos subconscientes do alvo, você cria uma imagem daquilo que ele mais teme. Apenas a própria vítima pode ver o Assassino Fantasmagórico com nitidez; outras criaturas presentes (incluindo o conjurador) enxergam apenas um espectro sombrio. Quando você lança a magia, o espectro surge adjacente a você e a vítima faz um teste de Vontade. Se ela passar, percebe que o espectro é uma ilusão e a magia é dissipada. Se falhar, acredita na existência do espectro, que então flutua 18m por rodada em direção à vítima, sempre no fim do seu turno. Ele é incorpóreo e imune a magias (exceto magias que dissipam outras). Se o espectro terminar seu turno adjacente à vítima, ela deve fazer um teste de Fortitude. Se passar, sofre 6d6 pontos de dano de trevas (este dano não pode reduzir o alvo a menos de 0 PV e não o deixa sangrando). Se falhar, sofre um colapso, ficando imediatamente com –1 PV e sangrando. O espectro persegue o alvo implacavelmente. Ele desaparece se o alvo ficar inconsciente ou se afastar além de alcance longo dele, ou se for dissipado.",
    },
    marionete: {
      execution: "padrão",
      range: "médio",
      summary: "Assume o controle dos movimentos físicos do alvo.",
      target: "1 criatura",
      duration: "sustentada",
      resistance: "Fortitude evita",
      description:
        "A magia manipula o sistema nervoso do alvo. No lançamento e no início de cada turno dele, o alvo faz Fortitude; se passar, a magia termina. Se falhar, suas ações físicas ficam sob controle do conjurador naquele turno. A vítima continua consciente, pode perceber os arredores e falar com esforço, mas não consegue lançar magias. O conjurador precisa manter linha de efeito; se perdê-la, não pode controlar o alvo, que permanece paralisado até o contato ser restabelecido ou a magia terminar.",
    },
    "muralha-de-ossos": {
      execution: "padrão",
      range: "médio",
      summary:
        "Ergue um muro de ossos que causa dano e pode agarrar criaturas.",
      effect: "muro de ossos",
      target: null,
      duration: "cena",
      resistance: "Reflexos evita ficar preso",
      description:
        "Uma parede de ossos se eleva da terra. Ela tem 15 m de comprimento, 9 m de altura e 1,5 m de espessura, pode assumir qualquer forma, mas sua base deve tocar o solo. Quando surge, criaturas na área ocupada ou adjacentes sofrem 4d8 pontos de dano de corte e fazem Reflexos para evitar ficar presas no emaranhado. Uma criatura presa fica agarrada e pode gastar uma ação padrão para fazer Atletismo e se soltar; se passar, sai da muralha por um dos lados adjacentes, mas, se falhar, sofre 4d8 pontos de dano de corte. É possível destruir o muro para atravessá-lo ou libertar uma criatura agarrada. Cada trecho de 3 m tem Defesa 8, 40 PV e redução de dano 10 contra corte, frio e perfuração. Também é possível escalar a parede; isso exige Atletismo e causa 4d8 pontos de dano de corte para cada 3 m escalados.",
      enhancements: [
        {
          cost: "+3 PM",
          description: "Aumenta o comprimento em +15 m e a altura em +3 m.",
        },
        {
          cost: "+5 PM",
          description:
            "Transforma o muro em uma massa de esqueletos animados. Sempre que uma criatura iniciar seu turno adjacente ou escalando a muralha, deve fazer Reflexos; se falhar, fica agarrada e sofre os efeitos normais de estar agarrada pela magia.",
        },
      ],
    },
    "animar-objetos": {
      execution: "padrão",
      range: "médio",
      summary:
        "Anima objetos mundanos, que passam a atuar como parceiros sob seu controle.",
      target:
        "até 8 objetos Minúsculos ou Pequenos, 4 Médios, 2 Grandes ou 1 Enorme",
      duration: "cena",
      resistance: null,
      description:
        "Dá vida a objetos mundanos, cada um se tornando um parceiro sob seu controle. O tipo de parceiro depende do tamanho e eles não contam no seu limite de parceiros. Com uma ação de movimento, você comanda mentalmente qualquer objeto animado dentro do alcance para auxiliar você ou outra criatura. Objetos animados são construtos com estatísticas definidas pelo tamanho: Minúsculo, Força –3, Destreza 4 e 5 PV, parceiro assassino ou combatente iniciante; Pequeno, Força –2, Destreza 2 e 10 PV, combatente ou guardião iniciante; Médio, Força 0, Destreza 1 e 20 PV, combatente ou guardião veterano; Grande, Força 2, Destreza 0 e 40 PV, fortão, guardião ou montaria (cavalo) veterano; Enorme, Força 4, Destreza –2 e 80 PV, fortão, guardião ou montaria (cavalo) mestre. Os demais atributos são nulos, não possuem Defesa ou testes de resistência e falham automaticamente em testes opostos. Diferentemente de parceiros comuns, podem ser alvos de ações hostis. A magia não afeta itens mágicos nem objetos carregados por outra criatura.",
      enhancements: [
        {
          cost: "+5 PM",
          description:
            "Torna a duração permanente, exige prataria no valor de T$ 1.000 e limita o número de objetos animados a metade do seu nível.",
        },
      ],
    },
    "controlar-a-gravidade": {
      execution: "padrão",
      range: "médio",
      summary: "Controla a gravidade dentro de uma área cúbica.",
      area: "cubo de 12 m de lado",
      target: null,
      duration: "sustentada",
      resistance: null,
      description:
        "Você altera a gravidade na área e pode mudar o efeito como ação padrão enquanto sustenta a magia. Aumentar: no início de seus turnos, cada criatura na área faz Atletismo; se passar, fica fatigada, e se falhar, fica fatigada e caída. Inverter: inverte a gravidade da área, fazendo com que criaturas e objetos “caiam” para cima, atingindo o topo (12 m) em uma rodada. Se um obstáculo, como um teto, impedir o movimento, sofrem 1d6 pontos de dano de impacto para cada 1,5 m de “queda”. Podem então se levantar e caminhar no obstáculo de cabeça para baixo. Se não houver obstáculo, criaturas e objetos ficam flutuando no topo da área afetada, sem poder sair do lugar. Criaturas voadoras podem se movimentar normalmente. Uma criatura adjacente a algo que possa agarrar pode fazer Reflexos para evitar a “queda”; deve permanecer presa durante a duração da magia, ou cairá. Reduzir: criaturas ou objetos livres Médios ou menores flutuam para cima e para baixo conforme sua vontade, com deslocamento de voo 6 m. Criaturas na área recebem +20 em Atletismo para escalar e saltar. Uma criatura levitando fica instável, sofrendo –2 em testes de ataque.",
    },
    desintegrar: {
      execution: "padrão",
      range: "médio",
      summary:
        "Dispara um raio de essência que desintegra criaturas ou objetos reduzidos a 0 PV.",
      target: "1 criatura ou objeto",
      duration: "instantânea",
      resistance: "Fortitude parcial",
      description:
        "Um raio esverdeado causa 10d12 de dano de essência. Se o alvo passar em Fortitude, sofre apenas 2d12. Independentemente do resultado, se seus PV forem reduzidos a 0 ou menos, ele é completamente desintegrado e resta apenas pó.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Aumenta o dano total em +2d12 e o dano mínimo em +1d12.",
        },
      ],
    },
    "forma-eterea": {
      execution: "completa",
      range: "pessoal",
      summary: "Transporta o conjurador e seu equipamento para o Plano Etéreo.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você e todo o equipamento que está com você são transportados para o plano etéreo, que existe paralelamente ao plano material (o mundo físico). Na prática, é como ser transformado em um fantasma (mas você ainda é considerado uma criatura viva). Uma criatura etérea é invisível (pode alternar entre visível e invisível como ação livre), incorpórea e capaz de se mover em qualquer direção, inclusive para cima e para baixo. Ela enxerga o plano material, mas tudo parece cinza e insubstancial, reduzindo o alcance da visão e audição para 18m. Magias de abjuração e essência afetam criaturas etéreas, mas outras magias, não. Da mesma forma, uma criatura etérea não pode atacar nem lançar magias contra criaturas no plano material. Duas criaturas etéreas podem se afetar normalmente. Uma criatura afetada pode se materializar como uma ação de movimento, encerrando a magia. Uma criatura etérea que se materialize em um espaço ocupado é jogada para o espaço não ocupado mais próximo e sofre 1d6 pontos de dano de impacto para cada 1,5m de deslocamento.",
      enhancements: [
        {
          cost: "+5 PM",
          description:
            "Muda o alcance para toque e o alvo para até cinco criaturas voluntárias que estejam de mãos dadas. Depois que a magia é lançada, elas podem soltar as mãos. Requer 5º círculo.",
        },
      ],
    },
    "cupula-de-repulsao": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Cria uma cúpula invisível que impede a aproximação de um tipo de criatura.",
      target: "você",
      duration: "sustentada",
      resistance: "Vontade evita",
      description:
        "Uma cúpula de energia invisível o cerca e impede a aproximação de um tipo de criatura escolhido: animais, espíritos, monstros ou uma raça de humanoides. Criaturas do tipo escolhido que tentem ficar a menos de 3 m de você fazem Vontade; se falharem, não conseguem se aproximar e gastam a ação, podendo tentar novamente na rodada seguinte. Isso impede ataques corpo a corpo, mas não ataques ou efeitos à distância. Se você tentar se aproximar além do limite, rompe a cúpula e a magia termina.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta a distância mínima para 4,5 m.",
        },
        {
          cost: "+5 PM",
          description:
            "Criaturas afetadas também fazem o teste de resistência quando realizam ataques ou efeitos à distância contra você; se falharem, o efeito é desviado pela cúpula. Requer 5º círculo.",
        },
      ],
    },
    premonicao: {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Permite antever acontecimentos e refazer um teste recém realizado.",
      target: "você",
      duration: "cena",
      resistance: null,
      description:
        "Vislumbres do futuro permitem reavaliar suas ações. Uma vez por rodada, você pode rolar novamente um teste que acabou de realizar, mas deve aceitar o novo resultado.",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Muda a execução para reação, o alcance para curto, o alvo para uma criatura e a duração para instantânea. A magia só pode ser usada em uma criatura que acabou de fazer um teste; ela deve aceitar a nova rolagem. Uma criatura involuntária pode fazer Vontade para negar.",
        },
        {
          cost: "+10 PM",
          description: "Muda a duração para um dia.",
        },
      ],
    },
    "guardiao-divino": {
      execution: "padrão",
      range: "curto",
      summary:
        "Invoca um elemental de luz que cura ferimentos e remove condições usando pontos de luz.",
      effect: "elemental de luz Pequeno",
      target: null,
      duration: "cena ou até ser descarregado",
      resistance: null,
      description:
        "Invoca um elemental Pequeno na forma de um orbe de luz. Ele é incorpóreo, imune a dano e ilumina como uma tocha, possuindo 100 pontos de luz. Uma vez por rodada, durante seu turno, pode voar até 18 metros e gastar pontos de luz para curar criaturas em alcance curto: cada ponto restaura 1 PV ou, por 3 pontos, remove uma condição entre abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, ofuscado, pasmo, sangrando, surdo ou vulnerável. A magia termina quando o elemental fica sem pontos de luz.",
      enhancements: [],
    },
    "conceder-milagre": {
      execution: "padrão",
      range: "toque",
      summary:
        "Transfere parte do poder divino do conjurador para permitir que o alvo lance uma magia.",
      target: "1 criatura",
      duration: "permanente até ser descarregada",
      resistance: null,
      description:
        "Escolha uma magia de até 2º círculo que você conheça. O alvo poderá lançá-la uma vez sem pagar seu custo em PM; pode usar aprimoramentos, mas deve pagar os custos adicionais com seus próprios PM. Você sofre uma penalidade de –3 PM até que o alvo lance a magia concedida.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Aumenta para 3º círculo o limite da magia concedida e para –6 PM a penalidade sofrida pelo conjurador.",
        },
      ],
    },
    "circulo-da-restauracao": {
      execution: "padrão",
      range: "curto",
      summary:
        "Cria um círculo luminoso que restaura pontos de vida e mana de criaturas vivas.",
      area: "esfera com 3 m de raio",
      target: null,
      duration: "5 rodadas",
      resistance: null,
      description:
        "Cria um círculo de luz. Toda criatura viva que terminar seu turno dentro dele recupera 3d8+3 PV e 1 PM. Mortos-vivos e criaturas que sofrem dano por luz perdem a mesma quantidade de PV e PM. Uma criatura pode recuperar no máximo 5 PM por dia com esta magia.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta a recuperação de PV em 1d8+1.",
        },
      ],
    },
    "colera-de-azgher": {
      execution: "padrão",
      range: "médio",
      summary: "Cria um fulgor dourado que queima e cega inimigos na área.",
      area: "esfera com 6 m de raio",
      target: null,
      duration: "instantânea",
      resistance: "Reflexos parcial",
      description:
        "Um fulgor dourado e intenso envolve a área. Criaturas sofrem 10d6 pontos de dano de fogo, ou 10d8 se forem mortos-vivos, ficam cegas por 1d4 rodadas e em chamas. Quem passar em Reflexos não fica cego nem em chamas e sofre metade do dano.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano em +2d6, ou +2d8 contra mortos-vivos.",
        },
        {
          cost: "+2 PM",
          description: "Aumenta o raio da área em 6 m.",
        },
        {
          cost: "+5 PM",
          description:
            "A luz purificadora de Azgher dissipa todas as magias de necromancia ativas na área. Requer 5º círculo.",
        },
      ],
    },
    "manto-do-cruzado": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Reveste o conjurador com um manto de energia divina, em versão luminosa ou sombria.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Ao aprender a magia, escolha uma das versões; ela não pode ser alterada. Manto de Luz: um manto dourado e luminoso faz você e seus aliados em alcance curto recuperarem 2d8 PV no início de cada um de seus turnos. Você fica imune a dano de trevas e seus ataques corpo a corpo causam +2d8 pontos de dano de luz. Manto de Trevas: um manto negro faz todos os inimigos em alcance curto sofrerem 4d8 pontos de dano de trevas no início de cada um de seus turnos. Você recupera PV iguais à metade do dano causado pela magia.",
    },
    terremoto: {
      execution: "padrão",
      range: "longo",
      summary:
        "Provoca um tremor que rasga o solo e produz efeitos diferentes conforme o terreno.",
      area: "esfera com 30 m de raio",
      target: null,
      duration: "1 rodada",
      resistance: "veja descrição",
      description:
        "O terremoto dura uma rodada e deixa atordoadas as criaturas sobre o solo (apenas uma vez por cena); barreiras físicas não interrompem a área. Caverna ou subterrâneo: o teto desaba, causando 12d6 pontos de dano de impacto e agarrando criaturas na área; Reflexos reduz o dano à metade e evita a condição. Construção: estruturas sofrem 200 pontos de dano de impacto; criaturas dentro delas sofrem o efeito de desabamento descrito para cavernas. Espaço aberto: fendas se abrem no chão; cada criatura rola um dado e, em resultado ímpar, uma fenda surge sob ela. Reflexos evita a queda; quem cair pode escapar com ação completa e Atletismo antes de as fendas se fecharem no início do seu próximo turno, matando quem estiver dentro. Rio, lago ou pântano: fendas drenam a água e formam lamaçal; criaturas na área fazem Reflexos para não afundar. Penhasco: a encosta racha e provoca desmoronamento ao longo da distância horizontal equivalente à altura da queda; criaturas no caminho sofrem 12d6 pontos de dano de impacto e ficam agarradas, com Reflexos reduzindo o dano e evitando a condição.",
    },
    "ligacao-sombria": {
      execution: "padrão",
      range: "longo",
      summary:
        "Vincula o corpo do conjurador ao de uma criatura, compartilhando dano e condições.",
      target: "1 criatura",
      duration: "1 dia",
      resistance: "Fortitude evita",
      description:
        "Uma marca idêntica surge na pele do conjurador e do alvo, conectando seus corpos. Enquanto a magia durar, sempre que o conjurador sofrer dano ou receber uma condição, o alvo deve fazer um teste de Fortitude; se falhar, sofre a mesma quantidade e tipo de dano ou adquire a mesma condição. A magia termina se o alvo chegar a 0 PV.",
      enhancements: [
        {
          cost: "+5 PM",
          description:
            "Além do normal, o alvo também pode morrer por perda de PV ou se o conjurador morrer. Um teste de Fortitude anula a morte.",
        },
      ],
    },
    "controlar-o-clima": {
      execution: "completa",
      range: "2 km",
      summary:
        "Altera as condições climáticas em uma área extensa ao redor do conjurador.",
      area: "esfera com 2 km de raio",
      target: null,
      duration: "4d12 horas",
      resistance: null,
      description:
        "Você altera o clima da região, podendo produzir condições como chuva, neve, ventos ou névoa. Os efeitos concretos de cada condição seguem as regras de clima do capítulo do mestre.",
      enhancements: [
        {
          cost: "+1 PM (apenas druidas)",
          description:
            "Aumenta o raio da área para 3 km e a duração para 1d4 dias.",
        },
      ],
    },
  },
};
