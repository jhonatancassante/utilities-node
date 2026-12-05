// Magias do 3º círculo: nomes por escola (arcanas e divinas) e detalhes por id.

export const circle3Spells = {
  arcane: [
    [
      "abjuration",
      [
        "Âncora Dimensional",
        "Dificultar Detecção",
        "Globo de Invulnerabilidade",
      ],
    ],
    ["divination", ["Contato Extraplanar", "Lendas e Histórias", "Vidência"]],
    [
      "conjuration",
      ["Convocação Instantânea", "Enxame Rubro de Ichabod", "Teletransporte"],
    ],
    ["enchantment", ["Imobilizar", "Selo de Mana", "Marionete"]],
    [
      "evocation",
      ["Erupção Glacial", "Lança Ígnea de Aleph", "Muralha Elemental"],
    ],
    ["illusion", ["Ilusão Lacerante", "Manto de Sombras", "Miragem"]],
    [
      "necromancy",
      ["Ferver Sangue", "Servo Morto-Vivo", "Tentáculos de Trevas"],
    ],
    [
      "transmutation",
      ["Pele de Pedra", "Telecinesia", "Transformação de Guerra", "Voo"],
    ],
  ],
  divine: [
    ["abjuration", ["Banimento", "Proteção contra Magia"]],
    [
      "divination",
      ["Comunhão com a Natureza", "Lendas e Histórias", "Vidência"],
    ],
    ["conjuration", ["Servo Divino", "Viagem Arbórea"]],
    [
      "enchantment",
      [
        "Despertar Consciência",
        "Heroísmo",
        "Imobilizar",
        "Missão Divina",
        "Selo de Mana",
      ],
    ],
    [
      "evocation",
      ["Coluna de Chamas", "Dispersar as Trevas", "Sopro da Salvação"],
    ],
    ["illusion", ["Manto de Sombras"]],
    ["necromancy", ["Anular a Luz", "Poeira da Podridão", "Servo Morto-Vivo"]],
    [
      "transmutation",
      ["Controlar Água", "Controlar Terra", "Pele de Pedra", "Potência Divina"],
    ],
  ],
  details: {
    "ancora-dimensional": {
      execution: "padrão",
      range: "curto",
      summary:
        "Impede o alvo de realizar movimentos planares, inclusive por teletransporte.",
      target: "1 criatura ou objeto",
      duration: "cena",
      resistance: null,
      description:
        "Um campo de força esmeralda envolve o alvo e impede qualquer movimento planar, incluindo magias de convocação, viagens astrais e deslocamento incorpóreo.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Muda o alcance para médio, cria uma esfera de 3 m de raio e afeta criaturas escolhidas.",
        },
        {
          cost: "+2 PM",
          description:
            "Cria um fio de energia esmeralda que prende o alvo a um ponto fixo no espaço dentro do alcance. O ponto não precisa de apoio ou superfície e pode flutuar. O alvo não pode se afastar mais de 3 m dele, nem fisicamente nem por movimento planar. O fio tem 20 PV e RD 20, mas pode ser dissipado por efeitos que libertem criaturas.",
        },
        {
          cost: "+4 PM",
          description:
            "Como o aprimoramento anterior, mas substitui o fio por uma corrente de energia com 20 PV e RD 40.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda o alvo para uma área cúbica de 9 m e a duração para permanente. Nenhum movimento planar pode ser usado para entrar ou sair da área. Exige uma chave de esmeralda no valor de T$ 2.000.",
          specialCosts: "Chave de esmeralda no valor de T$ 2.000.",
        },
        {
          cost: "+9 PM",
          description:
            "Muda o alcance para médio, a área para uma esfera com 3 m de raio e o alvo para criaturas escolhidas. Cria um fio de energia que prende todos os alvos ao centro da área.",
        },
      ],
    },
    "dificultar-deteccao": {
      execution: "padrão",
      range: "toque",
      summary: "Oculta o alvo de meios mágicos de detecção e localização.",
      target: "1 criatura ou objeto",
      duration: "1 dia",
      resistance: null,
      description:
        "Esta magia oculta a presença do alvo contra qualquer meio mágico de detecção, inclusive detectar magia. Um conjurador que lance uma magia de adivinhação para detectar a presença ou localização do alvo deve fazer um teste de Vontade. Se falhar, a magia não funciona, mas os PM são gastos mesmo assim. Se for lançada sobre uma criatura, Dificultar Detecção protege tanto a criatura quanto seu equipamento.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda o alvo para uma área cúbica de 9 m. Criaturas e objetos dentro dela recebem o efeito enquanto permanecerem na área.",
        },
        {
          cost: "+4 PM",
          description: "Aumenta a duração para uma semana.",
        },
      ],
    },
    "globo-de-invulnerabilidade": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Cria uma esfera mágica que suprime magias de círculo limitado dentro dela.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você cria uma esfera imóvel de energia que protege contra magias de 1º e 2º círculos. O globo tem 3m de raio e acompanha você. Magias de 1º e 2º círculos não afetam criaturas dentro da esfera, e magias lançadas de dentro da esfera não afetam criaturas fora dela. Uma magia que dissipe outras magias só dissipa o globo se for usada diretamente sobre você, não o afetando se usada em área. Efeitos mágicos não são dissipados quando entram na esfera, apenas suprimidos (voltam a funcionar fora do globo, caso sua duração não tenha acabado). O globo é imóvel e não tem efeito sobre criaturas ou objetos. Após lançá-lo, você pode entrar ou sair livremente.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Passa a deter magias de até 3º círculo. Requer 4º círculo.",
        },
        {
          cost: "+9 PM",
          description:
            "Passa a deter magias de até 4º círculo. Requer 5º círculo.",
        },
      ],
    },
    "contato-extraplanar": {
      execution: "completa",
      range: "pessoal",
      summary:
        "Estabelece contato mental com seres de outro plano e fornece dados de auxílio para testes.",
      target: "você",
      duration: "1 dia",
      resistance: null,
      description:
        "Sua mente viaja a outro plano e entra em contato com entidades como gênios e demônios. Você firma um acordo pelo qual a entidade o auxilia em troca de consumir seu mana. Recebe 6d6 dados de auxílio; ao fazer um teste de perícia, pode gastar 1d6 e somar o resultado como bônus, mais dados conforme círculos acima do 3º que possa lançar. Sempre que um dado mostrar 6, a entidade consome 1 PM. A magia termina quando todos os dados forem gastos, você ficar sem PM ou o dia acabar.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta em um a quantidade de dados de auxílio.",
        },
        {
          cost: "+8 PM",
          description:
            "Muda os dados de auxílio para d12. Sempre que um dado mostrar 12, a entidade consome 2 PM. Requer 4º círculo.",
        },
      ],
    },
    "lendas-e-historias": {
      execution: "padrão",
      range: "toque",
      summary: "Revela informações sobre uma criatura, objeto ou local tocado.",
      target: "1 criatura, objeto ou local",
      duration: "sustentada",
      resistance: null,
      description:
        "Você descobre informações sobre a criatura, objeto ou local tocado. O que exatamente você descobre depende do mestre: talvez você não descubra tudo que há para saber, mas ganhe pistas para continuar a investigação. A cada rodada em que mantém a magia, aprende todas as informações sobre o alvo como se tivesse passado em todos os testes de Conhecimento pertinentes; suas habilidades e, se for uma criatura, suas estatísticas de jogo, como raça, classe, nível, atributos, magias, resistências e fraquezas. Se for um item mágico, descobre seu efeito e funcionamento. Também descobre se o alvo está sob influência de alguma magia e todas as informações sobre os efeitos ativos.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda a execução para um dia e o alcance para ilimitado. Exige uma cuba de ouro cheia de água e ingredientes mágicos no valor de T$ 1.000 como componente material. Você ainda precisa ter alguma informação sobre o alvo, como nome, descrição ou localização.",
          specialCosts:
            "Cuba de ouro cheia de água e ingredientes mágicos no valor de T$ 1.000.",
        },
      ],
    },
    videncia: {
      execution: "completa",
      range: "ilimitado",
      summary:
        "Permite observar e ouvir uma criatura distante por meio de uma superfície reflexiva.",
      target: "1 criatura",
      duration: "sustentada",
      resistance: "Vontade anula",
      description:
        "Por meio de uma superfície reflexiva adequada à sua tradição, você vê e ouve uma criatura escolhida e os arredores imediatos dela, mesmo que ela se mova. O alvo pode estar a qualquer distância, mas um teste de Vontade bem-sucedido faz a magia falhar. A resistência recebe os seguintes modificadores: +10 se você não conhece o alvo; +5 se apenas ouviu falar dele; +5 se ele está em outro plano ou mundo; +0 se já o encontrou pessoalmente; –2 se possui uma pintura, escultura ou representação; –5 se o conhece bem; –5 se possui um pertence pessoal ou peça de roupa; –10 se possui uma parte do corpo, como unhas ou cabelos.",
      enhancements: [],
    },
    "convocacao-instantanea": {
      execution: "padrão",
      range: "ilimitado",
      summary:
        "Convoca para a mão um objeto previamente marcado com uma runa pessoal.",
      target:
        "1 objeto de até 2 espaços; com aprimoramentos, até 10 espaços ou um baú Médio",
      duration: "instantânea; com aprimoramento, permanente",
      resistance: null,
      specialCosts:
        "Preparação do objeto com uma runa pessoal do conjurador, ao custo de T$ 5.",
      description:
        "Você invoca para sua mão um objeto de qualquer lugar, desde que ele tenha sido previamente preparado com uma runa pessoal sua, cuja inscrição custa T$ 5. A magia não funciona se o objeto estiver com outra criatura; nesse caso, você descobre onde ele está e quem o carrega, ou a descrição física dessa criatura caso não a conheça.",
      enhancements: [
        {
          cost: "+1 PM",
          description:
            "Até uma hora após lançar a magia, você pode gastar uma ação de movimento para enviar o objeto de volta ao local em que estava antes.",
        },
        {
          cost: "+1 PM",
          description:
            "Muda o alvo para um baú Médio, a duração para permanente e adiciona sacrifício de 1 PM. Em vez do normal, esconde o baú no Éter Entre Mundos, com até 20 espaços de equipamento, fazendo qualquer objeto caber nele independentemente do tamanho. Depois de escondê-lo, você pode convocá-lo para um espaço livre adjacente ou devolvê-lo ao Éter com uma ação padrão.",
          specialCosts:
            "Baú construído com matéria-prima da melhor qualidade (T$ 1.000) e miniatura do baú (T$ 100).",
        },
        {
          cost: "+2 PM",
          description: "Aumenta o número de alvos em +1.",
        },
        {
          cost: "+2 PM",
          description:
            "Muda o alvo para 1 objeto de até 10 espaços. Um objeto grande ou pesado demais para aparecer em suas mãos surge em um espaço adjacente à sua escolha.",
        },
      ],
    },
    "enxame-rubro-de-ichabod": {
      execution: "padrão",
      range: "médio",
      summary:
        "Conjura um enxame de pequenas criaturas da Tormenta que corrói as criaturas em seu espaço.",
      effect: "1 enxame Grande, ocupando um quadrado de 3 m",
      target: null,
      duration: "sustentada",
      resistance: "Reflexos reduz à metade",
      description:
        "Conjura um enxame de pequenas criaturas da Tormenta. Ele pode atravessar espaços ocupados por outras criaturas e não impede que outras entrem em seu espaço. No fim de cada um de seus turnos, causa 4d12 de dano de ácido a qualquer criatura em seu espaço. Você pode gastar uma ação de movimento para deslocá-lo 12 metros.",
      enhancements: [
        {
          cost: "+1 PM",
          description:
            "Além do dano normal, uma criatura que falhar no teste de Reflexos fica agarrada pelo enxame. Ela pode gastar uma ação padrão e fazer Acrobacia ou Atletismo para escapar; se você mover o enxame, a criatura fica livre.",
        },
        {
          cost: "+2 PM",
          description: "Aumenta o dano em 1d12.",
        },
        {
          cost: "+2 PM",
          description: "Muda o tipo de dano para trevas.",
        },
        {
          cost: "+3 PM",
          description:
            "Aumenta o enxame para Enorme, ocupando um quadrado de 6 metros de lado.",
        },
        {
          cost: "+3 PM",
          description:
            "Concede deslocamento de voo de 18 metros e muda o espaço ocupado de quadrado para cubo.",
        },
        {
          cost: "+4 PM",
          description:
            "Inclui parasitas que podem gerar novos enxames. No início de cada turno, role 1d6; com resultado 5 ou 6, surge um novo enxame adjacente a um já existente, à sua escolha. Você pode mover todos os enxames com uma única ação de movimento, mas eles não podem ocupar o mesmo espaço. Requer 4º círculo.",
        },
      ],
    },
    teletransporte: {
      execution: "padrão",
      range: "toque",
      summary:
        "Transporta instantaneamente os alvos para um local conhecido ou descrito, a até 1.000 km.",
      target: "até 5 criaturas voluntárias",
      duration: "instantânea",
      resistance: null,
      description:
        "Você transporta os alvos para um lugar à sua escolha a até 1.000 km. A precisão depende de um teste de Misticismo: CD 20 para um local familiar, CD 30 para um local conhecido e CD 40 para um local que você nunca visitou, mas que foi descrito por alguém que esteve lá. Em caso de falha, os alvos surgem a 1d10 × 10 km do destino, em direção aleatória; se falhar por 5 ou mais, chegam a um lugar semelhante, mas incorreto. Um resultado 1 natural faz a magia falhar e deixa você atordoado por 1d4 rodadas.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta em cinco o número de alvos.",
        },
        {
          cost: "+2 PM",
          description:
            "Em vez do normal, teletransporta os alvos para seu santuário, um local familiar previamente preparado. Não há limite de distância nem necessidade de teste, mas o destino deve estar no mesmo plano. Preparar o santuário exige um ritual de um dia e T$ 1.000; você só pode manter um santuário por vez.",
          specialCosts:
            "Ritual de um dia e T$ 1.000 para preparar o santuário.",
        },
        {
          cost: "+9 PM",
          description:
            "Muda a execução para ação completa e a duração para cena, além de exigir sacrifício de 1 PM. Em vez do normal, cria um círculo de 1,5 m de diâmetro no chão que teletransporta qualquer criatura que pise nele para um lugar conhecido por você, em qualquer mundo, sem teste. O círculo é tênue e praticamente invisível; você pode marcá-lo para evitar ativações acidentais. Requer 5º círculo.",
          specialCosts: "Sacrifício de 1 PM.",
        },
      ],
    },
    imobilizar: {
      execution: "padrão",
      range: "curto",
      summary: "Paralisa o alvo; se ele resistir parcialmente, fica lento.",
      target: "1 humanoide ou animal",
      duration: "cena",
      resistance: "Vontade parcial",
      description:
        "O alvo fica paralisado. Se passar no teste de resistência, em vez disso fica lento. A cada rodada, pode gastar uma ação completa para tentar novamente o teste de Vontade e encerrar o efeito.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Muda o alvo para um espírito.",
        },
        {
          cost: "+2 PM",
          description: "Aumenta em um o número de alvos.",
        },
        {
          cost: "+3 PM",
          description: "Muda o alvo para uma criatura. Requer 4º círculo.",
        },
      ],
    },
    "selo-de-mana": {
      execution: "padrão",
      range: "toque",
      summary: "Marca o alvo com um selo que interfere em ações que gastam PM.",
      target: "1 criatura",
      duration: "cena",
      resistance: "Vontade parcial",
      description:
        "Um selo mágico aparece na pele do alvo e perturba seu fluxo de mana. Sempre que ele realiza uma ação que gaste PM, deve fazer Vontade; se passar, a ação ocorre normalmente. Se falhar, a ação não produz efeito, mas os PM ainda são gastos.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda o alcance para curto e o alvo para criaturas escolhidas dentro do alcance. Requer 4º círculo.",
        },
      ],
    },
    marionete: {
      execution: "padrão",
      range: "médio",
      summary: "Assume o controle dos movimentos físicos do alvo.",
      target: "1 criatura",
      duration: "sustentada",
      resistance: "Fortitude anula",
      description:
        "A magia manipula o sistema nervoso do alvo. No lançamento e no início de cada turno dele, o alvo faz Fortitude; se passar, a magia termina. Se falhar, suas ações físicas ficam sob controle do conjurador naquele turno. A vítima continua consciente, pode perceber os arredores e falar com esforço, mas não consegue lançar magias. O conjurador precisa manter linha de efeito; se perdê-la, não pode controlar o alvo, que permanece paralisado até o contato ser restabelecido ou a magia terminar.",
    },
    "erupcao-glacial": {
      execution: "padrão",
      range: "médio",
      summary:
        "Estacas de gelo irrompem do chão, causando dano e derrubando criaturas.",
      area: "quadrado de 6 m de lado",
      target: null,
      duration: "instantânea; as estacas permanecem pela cena",
      resistance: "Reflexos parcial",
      description:
        "Estacas de gelo irrompem do chão. Criaturas na área sofrem 4d6 de dano de corte e 4d6 de dano de frio, além de ficarem caídas. Quem passar em Reflexos evita o dano de corte e a queda. As estacas permanecem até o fim da cena, tornando a área terreno difícil e fornecendo cobertura leve às criaturas dentro dela ou atrás dela. As estacas são destruídas se sofrerem qualquer quantidade de dano por fogo mágico.",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Aumenta em 2d6 o dano de frio e em 2d6 o dano de corte.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda a área para cilindro com 6 metros de raio e 6 metros de altura e a duração para sustentada. Em vez do efeito normal, cria uma tempestade de granizo que causa 3d6 de dano de impacto e 3d6 de dano de frio a todas as criaturas na área, sem teste de resistência. A tempestade fornece camuflagem leve e deixa o piso escorregadio, que conta como terreno difícil e exige testes de Acrobacia para manter o equilíbrio. Requer 4º círculo.",
        },
      ],
    },
    "lanca-ignea-de-aleph": {
      execution: "padrão",
      range: "médio",
      summary:
        "Dispara um projétil de magma que causa dano de fogo e perfuração e incendeia o alvo.",
      target: "1 criatura",
      duration: "instantânea; chamas persistem",
      resistance: "Reflexos parcial",
      description:
        "Dispara um projétil de magma contra o alvo, causando 4d6 de dano de fogo e 4d6 de dano de perfuração e deixando-o em chamas. As chamas causam 2d6 de dano por rodada, em vez do dano normal de fogo. Se passar em Reflexos, o alvo sofre metade do dano e não fica em chamas. Respingos de rocha incandescente atingem as criaturas adjacentes ao alvo; cada uma deve fazer Reflexos ou também fica em chamas.",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Aumenta em 2d6 o dano inicial e em 1d6 o dano causado pelas chamas.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda a duração para cena ou até ser descarregada. Em vez do efeito normal, cria quatro dardos de lava que flutuam ao seu lado. Uma vez por rodada, como ação livre, você pode disparar um dardo contra uma criatura, causando o efeito normal da magia. Requer 4º círculo.",
        },
      ],
    },
    "muralha-elemental": {
      execution: "padrão",
      range: "médio",
      summary:
        "Ergue uma muralha elemental que pode formar um muro extenso ou uma cúpula.",
      effect: "muralha de energia",
      target: null,
      duration: "cena",
      resistance: "veja descrição",
      description:
        "Você ergue uma muralha de fogo ou gelo, com até 30 m de comprimento e 3 m de altura (ou o contrário), ou em forma de cúpula com 3 m de raio. A versão de fogo cria uma cortina de chamas. Um dos lados da muralha, à sua escolha, emite ondas de calor que causam 2d6 pontos de dano de fogo a criaturas a até 6 m quando você lança a magia e no início de seus turnos. Atravessar a muralha causa 8d6 pontos de dano de fogo. Caso seja criada em uma área onde existem criaturas, elas sofrem dano como se estivessem atravessando a muralha, mas podem fazer um teste de Reflexos para reduzir o dano à metade. A criatura escolhe para qual lado quer escapar; se escapar para o lado quente, sofre mais 2d6 pontos de dano. A versão de gelo cria uma parede grossa de gelo denso, com 15 cm de espessura. Na forma de cúpula, pode prender uma ou mais criaturas, mas elas têm direito a um teste de Reflexos para escapar antes que a cúpula se forme. Cada trecho de 3 m da muralha tem Defesa 8, 40 PV e RD 5. Um trecho que atinja 0 PV é rompido. Qualquer efeito de fogo causa dano dobrado à muralha. Uma criatura que atravesse um trecho rompido sofre 4d6 pontos de dano de frio.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano por atravessar a muralha em +2d6.",
        },
        {
          cost: "+2 PM",
          description:
            "Aumenta o comprimento em +15 m e a altura em +3 m, até 60 m de comprimento e 9 m de altura.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda a duração para sustentada e adiciona a escola Essência. A muralha fica invisível e indestrutível, imune a dano e a magias, e não pode ser atravessada nem por criaturas incorpóreas. Efeitos de teletransporte podem atravessá-la; magias e efeitos de dano não a vencem, mas magias lançadas diretamente sobre criaturas ou áreas do outro lado ainda podem ser usadas. Requer 4º círculo.",
        },
      ],
    },
    "ilusao-lacerante": {
      execution: "padrão",
      range: "médio",
      summary:
        "Cria uma ilusão de perigo mortal que causa dano psíquico não letal a quem acredita nela.",
      area: "cubo de 9 m",
      target: null,
      duration: "sustentada",
      resistance: "Vontade anula",
      description:
        "Cria uma ilusão de algum perigo mortal. Ao conjurar, criaturas na área fazem Vontade; quem falhar acredita que a ilusão é real e sofre 3d6 de dano psíquico não letal. No início de cada turno, uma criatura que permaneça na área repete o teste e sofre o dano novamente se falhar. Apenas criaturas que falharem veem a ilusão e racionalizam seus efeitos, mesmo que pareçam se repetir.",
      enhancements: [
        {
          cost: "+3 PM",
          description: "Aumenta o dano em 2d6.",
        },
        {
          cost: "+4 PM",
          description:
            "Aumenta a área para um cubo de 90 metros. Requer 4º círculo.",
        },
      ],
    },
    "manto-de-sombras": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Transforma o conjurador em uma forma fantasmagórica incorpórea.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você fica coberto por um manto de energia sombria e se torna incorpóreo, incluindo seu equipamento. Só pode ser afetado por armas e habilidades mágicas ou por criaturas incorpóreas. Pode atravessar objetos sólidos, mas não manipulá-los, e não pode atacar criaturas normais, embora ainda possa lançar magias contra elas. A luz direta o torna vulnerável: quando exposto a uma fonte de luz, sofre 1 ponto de dano por rodada. Você pode gastar uma ação de movimento e 1 PM para entrar em uma sombra do seu tamanho ou maior e se teleportar para outra sombra do mesmo tamanho ou maior em alcance médio.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda o alcance para toque e o alvo para uma criatura. Requer 4º círculo.",
        },
      ],
    },
    miragem: {
      execution: "padrão",
      range: "longo",
      summary:
        "Faz uma região parecer outro terreno, incluindo sons, cheiros e estruturas.",
      area: "cubo de até 90 m de lado",
      target: null,
      duration: "1 dia",
      resistance: "Vontade desacredita",
      description:
        "Você altera a aparência de um terreno para que pareça outro, incluindo sons e cheiros. Pode disfarçar características naturais, criar armadilhas ilusórias e alterar, incluir ou ocultar estruturas dentro da área. A magia não altera a aparência das criaturas, embora elas possam se esconder nas estruturas ilusórias.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Além do normal, permite alterar a aparência de criaturas escolhidas na área, como se estivessem sob Disfarce Ilusório.",
        },
        {
          cost: "+9 PM",
          description:
            "Muda a duração para permanente e adiciona componente material: pó de diamante no valor de T$ 1.000. Requer 4º círculo.",
          specialCosts: "Pó de diamante no valor de T$ 1.000.",
        },
      ],
    },
    "ferver-sangue": {
      execution: "padrão",
      range: "curto",
      summary:
        "Aquece o sangue do alvo até a ebulição, causando dano de fogo recorrente e náusea.",
      target: "1 criatura",
      duration: "sustentada",
      resistance: "Fortitude parcial",
      description:
        "O sangue do alvo entra em ebulição. Quando a magia é lançada e no início de cada turno do alvo, ele sofre 4d8 de dano de fogo e fica enjoado por uma rodada. Fortitude reduz o dano à metade e evita a condição. Dois sucessos consecutivos em Fortitude encerram a magia. Se o dano reduzir o alvo a 0 PV, seu corpo explode, causando 6d6 de dano de fogo às criaturas a até 3 m; Reflexos reduz esse dano à metade. A magia não afeta criaturas sem sangue, como construtos e mortos-vivos.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano em +1d8.",
        },
        {
          cost: "+9 PM",
          description:
            "Muda o alvo para criaturas escolhidas. Requer 5º círculo.",
        },
      ],
    },
    "servo-morto-vivo": {
      execution: "completa",
      range: "toque",
      summary: "Reanima um cadáver como esqueleto ou zumbi obediente.",
      target: "1 cadáver de humanoide, animal ou monstro",
      duration: "instantânea",
      resistance: null,
      specialCosts: "Ônix negro no valor de T$ 100.",
      description:
        "Transforma o cadáver tocado em um esqueleto ou zumbi, conforme o estado de conservação do corpo. O morto-vivo obedece a todos os seus comandos, mesmo que sejam suicidas. Se o acompanhar, funciona como parceiro iniciante de um tipo escolhido entre ajudante, atirador, combatente, fortão, guardião ou montaria. Uma vez por rodada, quando sofre dano, você pode gastar uma reação para sacrificar o servo morto-vivo e evitar esse dano. O servo é destruído no processo e não pode ser reanimado.",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Muda o componente material para pó de ônix negro no valor de T$ 500. Em vez de esqueleto ou zumbi, cria um carniçal, que funciona como parceiro veterano escolhido entre ajudante, atirador, combatente, fortão ou guardião.",
        },
        {
          cost: "+3 PM",
          description:
            "Em vez de esqueleto ou zumbi, cria uma sombra. Ela funciona como parceiro veterano, escolhido entre assassino, combatente ou perseguidor; o restante da magia permanece igual.",
        },
        {
          cost: "+7 PM",
          description:
            "Muda o componente material para ferramentas de embalsamar no valor de T$ 1.000. Em vez de esqueleto ou zumbi, cria uma múmia, que funciona como parceiro mestre escolhido entre ajudante, destruidor, guardião ou médico. Requer 4º círculo.",
          specialCosts: "Ferramentas de embalsamar no valor de T$ 1.000.",
        },
      ],
    },
    "tentaculos-de-trevas": {
      execution: "padrão",
      range: "médio",
      summary:
        "Tentáculos de trevas agarram criaturas na área e esmagam as que já estiverem agarradas.",
      area: "esfera com 6 m de raio",
      target: null,
      duration: "cena",
      resistance: null,
      description:
        "Um círculo sombrio se abre no chão e libera tentáculos de trevas viscosas. Ao lançar a magia e no início de cada turno, você faz testes de agarrar usando Misticismo contra cada criatura na área. Se vencer, a criatura fica agarrada; se já estiver agarrada, sofre 4d6 de dano de trevas. A área é terreno difícil e os tentáculos são imunes a dano.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o raio da área em 3 m.",
        },
        {
          cost: "+2 PM",
          description: "Aumenta em +2d6 o dano causado pelos tentáculos.",
        },
      ],
    },
    "pele-de-pedra": {
      execution: "padrão",
      range: "pessoal",
      summary: "Reveste a pele do alvo com pedra e concede redução de dano.",
      target: "você",
      duration: "cena",
      resistance: null,
      description:
        "Sua pele ganha aspecto e dureza de rocha, concedendo redução de dano 5.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Muda o alcance para toque e o alvo para uma criatura.",
        },
        {
          cost: "+4 PM",
          description: "Muda a duração para um dia.",
        },
        {
          cost: "+4 PM",
          description:
            "Sua pele ganha aspecto e dureza de aço e a redução de dano aumenta para 10. Requer 4º círculo.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda o alcance para toque, o alvo para uma criatura, a duração para 1d4 rodadas e adiciona Fortitude anula. Em vez do efeito normal, transforma o alvo e seu equipamento em uma estátua inerte e sem consciência, com os mesmos PV da criatura e RD 8. Se for quebrada, a criatura morre. Requer 4º círculo.",
        },
        {
          cost: "+9 PM",
          description:
            "Como o aprimoramento de estátua, mas a duração passa a permanente. Requer 5º círculo.",
        },
      ],
    },
    telecinesia: {
      execution: "padrão",
      range: "médio",
      summary: "Move e arremessa criaturas e objetos com a mente.",
      target: "veja texto",
      duration: "sustentada ou instantânea (veja texto)",
      resistance: "veja texto",
      description:
        "Você move objetos ou criaturas se concentrando. Ao lançar a magia, escolha uma das opções a seguir. Força Contínua: você move uma criatura Média ou menor, ou objeto de até 10 espaços, a até 6m por rodada. Uma criatura pode anular o efeito sobre ela, ou sobre um objeto que possua, passando num teste de Vontade. O alvo pode ser movido em qualquer direção dentro do alcance. Ele cai no chão se sair do alcance ou a magia terminar. Duração: sustentada. Empurrão Violento: nesta versão a energia mágica é expelida de uma única vez e arremessa até 10 objetos (no máximo 10 espaços). Os objetos devem estar a até 3m uns dos outros e podem ser arremessados até o alcance da magia. Objetos arremessados podem atingir criaturas em seu caminho, causando de 1 ponto de dano de impacto por espaço (objetos macios, sem pontas ou sem fio) até 1d6 pontos de dano por espaço (objetos duros, pontudos ou afiados). Criaturas atingidas têm direito a um teste de Reflexos para reduzir o dano à metade. Criaturas Médias ou menores podem ser arremessadas, mas têm direito a um teste de Vontade para evitar o efeito (em si mesmas ou em objetos que estejam segurando). Uma criatura arremessada contra uma superfície sólida sofre 1d6 pontos de dano de impacto para cada 3m que “voou” no deslocamento (incluindo outras criaturas; nesse caso, ambas sofrem o dano). Duração: instantânea.",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Aumenta o tamanho máximo da criatura em uma categoria (para Grande, Enorme e Colossal) ou dobra a quantidade de espaços do objeto.",
        },
      ],
    },
    "transformacao-de-guerra": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Transforma o conjurador em uma máquina de combate, fortalecendo defesa, ataques e resistência.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você recebe +6 na Defesa, nos testes de ataque e nas rolagens de dano corpo a corpo, além de 30 PV temporários. Torna-se proficiente em todas as armas, mas não pode lançar magias enquanto a transformação durar.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Aumenta em +1 os bônus na Defesa, nos testes de ataque e nas rolagens de dano corpo a corpo, e concede mais 10 PV temporários.",
        },
        {
          cost: "+2 PM",
          description:
            "Adiciona uma barra de adamante no valor de T$ 100 como componente material. Você ganha aparência metálica, RD 10, imunidade a atordoamento e a efeitos de cansaço, encantamento, metabolismo, trevas e veneno, além de não precisar respirar.",
          specialCosts:
            "Componente material: barra de adamante no valor de T$ 100.",
        },
      ],
    },
    voo: {
      execution: "padrão",
      range: "pessoal",
      summary: "Concede ao alvo deslocamento de voo.",
      target: "você",
      duration: "cena",
      resistance: null,
      description:
        "Você recebe deslocamento de voo de 12 metros. Voar é tão simples quanto andar: você pode atacar e lançar magias normalmente enquanto voa. Quando a magia termina, você desce lentamente até o chão, como se estivesse sob efeito de Queda Suave.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Muda o alcance para toque e o alvo para uma criatura.",
        },
        {
          cost: "+4 PM",
          description: "Muda a duração para um dia. Requer 4º círculo.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda o alcance para curto e o alvo para até dez criaturas. Requer 4º círculo.",
        },
      ],
    },
    banimento: {
      execution: "1d3+1 rodadas",
      range: "curto",
      summary:
        "Expulsa uma criatura não nativa de Arton ou rompe a ligação de um morto-vivo com energias negativas.",
      target: "1 criatura",
      duration: "instantânea",
      resistance: "Vontade parcial",
      description:
        "Expulsa uma criatura que não seja nativa de Arton. Um alvo originário de outro mundo é enviado a um local aleatório de seu mundo de origem; um morto-vivo tem sua ligação com energias negativas rompida e é reduzido a 0 PV. Se passar na resistência, em vez disso fica enjoado por 1d4 rodadas. Itens que se oponham ao alvo podem aumentar a CD em +2 cada, conforme avaliação do mestre.",
      enhancements: [
        {
          cost: "+0 PM",
          description:
            "Remove a resistência. Em vez do efeito normal, devolve automaticamente uma criatura conjurada, como por uma magia de convocação, ao plano de origem.",
        },
      ],
    },
    "protecao-contra-magia": {
      execution: "padrão",
      range: "toque",
      summary: "Protege uma criatura contra efeitos mágicos nocivos.",
      target: "1 criatura",
      duration: "cena",
      resistance: null,
      description: "O alvo recebe +5 em testes de resistência contra magias.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Aumenta o bônus nos testes de resistência para +10. Requer 4º círculo.",
        },
        {
          cost: "+4 PM",
          description:
            "Em vez do bônus normal, torna o alvo imune a uma escola de magia escolhida. Requer 4º círculo.",
        },
        {
          cost: "+9 PM",
          description:
            "Em vez do bônus normal, torna o alvo imune a duas escolas de magia escolhidas. Requer 5º círculo.",
        },
      ],
    },
    "comunhao-com-a-natureza": {
      execution: "completa",
      range: "pessoal",
      summary:
        "Conecta o conjurador à natureza local e concede dados de auxílio para testes de perícia.",
      target: "você",
      duration: "1 dia",
      resistance: null,
      description:
        "Após uma breve união com a natureza local, você obtém informações e intuições sobre a região em que está, em uma distância equivalente a um dia de viagem. Recebe 6d4 dados de auxílio. Enquanto a magia durar, ao realizar testes de perícia em áreas naturais, pode gastar 2d4 desses dados — mais 2d4 por círculo de magia acima do 3º que puder lançar — e somar o resultado ao teste. A magia termina se você ficar sem dados.",
      enhancements: [
        {
          cost: "+1 PM",
          description:
            "Muda a execução para 1 minuto e a duração para instantânea. Em vez do normal, permite descobrir 1d4+1 informações sobre terreno, animais, vegetais, minerais, cursos d’água e presença de criaturas antinaturais em uma região natural.",
        },
        {
          cost: "+3 PM",
          description: "Aumenta em dois o número de dados de auxílio.",
        },
        {
          cost: "+4 PM",
          description: "Muda o tipo dos dados de auxílio para d6.",
        },
        {
          cost: "+8 PM",
          description: "Muda o tipo dos dados de auxílio para d8.",
        },
      ],
    },
    "servo-divino": {
      execution: "padrão",
      range: "curto",
      summary:
        "Invoca um espírito enviado pela divindade para cumprir uma tarefa.",
      effect: "criatura conjurada",
      target: null,
      duration: "cena ou até ser descarregada",
      resistance: null,
      specialCosts:
        "Pagamento de T$ 100 ao espírito; a forma de pagamento é definida pelo mestre.",
      description:
        "Você pede à sua divindade que envie um espírito para ajudá-lo. Ele realiza uma tarefa à sua escolha que possa ser cumprida em até uma hora, desde algo simples, como usar suas asas para levá-lo ao topo de uma montanha, até algo complexo, como escoltar camponeses até um castelo. A magia é descarregada quando a criatura cumpre a tarefa, retornando ao seu plano natal. O tipo de criatura é escolhido pelo mestre, de acordo com as necessidades da tarefa.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda a duração para um dia ou até ser descarregada. O espírito realiza uma tarefa que exija até um dia; o pagamento aumenta para T$ 500.",
          specialCosts: "Pagamento de T$ 500 ao espírito.",
        },
        {
          cost: "+9 PM",
          description:
            "Muda a duração para uma semana ou até ser descarregada. O espírito realiza uma tarefa que exija até uma semana; o pagamento aumenta para T$ 1.000.",
          specialCosts: "Pagamento de T$ 1.000 ao espírito.",
        },
      ],
    },
    "viagem-arborea": {
      execution: "completa",
      range: "pessoal",
      summary: "Permite entrar em uma árvore e sair de outra a até 1 km.",
      target: "você",
      duration: "cena",
      resistance: null,
      description:
        "Como parte da execução, você entra em uma árvore adjacente maior do que você. Pode permanecer dentro dela, percebendo os arredores normalmente, mas sem realizar ações. Como ação de movimento, pode sair pela árvore em que entrou ou por qualquer outra árvore a até 1 km. Se a árvore em que estiver for destruída, a magia termina, você sofre 10d6 pontos de dano de impacto e sai em um espaço livre adjacente.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Muda o alcance para toque, o alvo para até cinco criaturas e a duração para instantânea. Os alvos entram em uma planta de tamanho Médio ou maior e saem por outra planta do mesmo tamanho a até 100 km, indicada por direção e distância aproximada.",
        },
      ],
    },
    "despertar-consciencia": {
      execution: "completa",
      range: "toque",
      summary:
        "Desperta a consciência de um animal ou planta, tornando-o um parceiro racional.",
      target: "1 animal ou planta",
      duration: "1 dia",
      resistance: null,
      description:
        "O alvo torna-se um parceiro veterano de um tipo escolhido entre ajudante, combatente, fortão, guardião, médico, perseguidor ou vigilante. Se a magia for usada em um parceiro que você já possua, o nível de poder de um de seus tipos aumenta um passo, uma única vez por parceiro. Se ele já for mestre, recebe também os benefícios de outro tipo de parceiro iniciante da lista. O alvo se torna uma criatura racional (Inteligência 8), capaz de compreender frases e instruções complexas, e pode falar todos os idiomas que você conhece.",
      enhancements: [
        {
          cost: "+4 PM",
          description:
            "Muda o alvo para uma escultura mundana inanimada. Além do normal, ela recebe as características de um construto.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda a duração para permanente e adiciona uma penalidade de –3 PM.",
        },
      ],
    },
    heroismo: {
      execution: "padrão",
      range: "toque",
      summary:
        "Imbui o alvo de coragem, proteção contra medo e poder de combate.",
      target: "1 criatura",
      duration: "cena",
      resistance: null,
      description:
        "Imbui o alvo com coragem e valentia. Ele fica imune a medo, recebe 40 PV temporários e +4 nos testes de ataque e nas rolagens de dano contra o inimigo de maior ND na cena.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Aumenta para +6 o bônus nos testes de ataque e nas rolagens de dano.",
        },
      ],
    },
    "missao-divina": {
      execution: "padrão",
      range: "curto",
      summary:
        "Impõe ao alvo uma tarefa que ele deve cumprir ou sofrer penalidades.",
      target: "1 criatura",
      duration: "1 semana ou até ser descarregada",
      resistance: "Vontade anula",
      description:
        "Você obriga o alvo a cumprir uma tarefa escolhida. A missão dura uma semana ou até ser concluída, o que ocorrer primeiro. O alvo pode recusar-se a cumpri-la, mas, ao fim de cada dia em que não se esforçar para avançar, deve fazer Vontade; se falhar, sofre penalidade cumulativa de –2 em todos os testes e rolagens. A magia não pode impor uma ação suicida nem uma missão impossível.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Muda o alcance para toque, a duração para permanente e adiciona penalidade de –1 PM. Em vez do efeito normal, inscreve uma marca semelhante a uma tatuagem no alvo e escolhe uma ação que a ativa, normalmente cometer um crime ou violar as Obrigações e Restrições de sua divindade. Cada ativação impõe ao alvo penalidade cumulativa de –2 em todos os testes.",
        },
        {
          cost: "+4 PM",
          description: "Aumenta a duração para um ano ou até ser descarregada.",
        },
      ],
    },
    "coluna-de-chamas": {
      execution: "padrão",
      range: "longo",
      summary: "Um pilar de fogo sagrado causa dano de fogo e luz na área.",
      area: "cilindro com 3 m de raio e 30 m de altura",
      target: null,
      duration: "instantânea",
      resistance: "Reflexos reduz à metade",
      description:
        "Um pilar de fogo sagrado desce dos céus e causa 6d6 de dano de fogo e 6d6 de dano de luz às criaturas e objetos livres na área.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Aumenta em 1d6 o dano de fogo.",
        },
        {
          cost: "+1 PM",
          description: "Aumenta em 1d6 o dano de luz.",
        },
      ],
    },
    "dispersar-as-trevas": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Emite um brilho divino que dissipa magias, protege aliados e cega inimigos.",
      area: "esfera com 6 m de raio",
      target: null,
      duration: "veja descrição",
      resistance: null,
      description:
        "Um brilho intenso, multicolorido ou da cor associada à sua divindade, dissipa magias ativas de 3º círculo ou menor na área se você passar em um teste de Religião contra a CD de cada magia. Seus aliados recebem +4 em testes de resistência e redução de dano de trevas 10 até o fim da cena. Inimigos ficam cegos por 1d4 rodadas, efeito que só pode ocorrer uma vez por cena. O efeito de dissipação tem duração instantânea. Dispersar as Trevas anula Anular a Luz.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Aumenta em +1 o bônus nos testes de resistência concedido aos aliados.",
        },
        {
          cost: "+4 PM",
          description:
            "Muda o alcance para curto, a área para alvo de uma criatura e a duração para cena. O alvo fica imune a efeitos de trevas.",
        },
        {
          cost: "+4 PM",
          description:
            "Aumenta para 4º círculo o limite das magias que podem ser dissipadas. Requer 4º círculo.",
        },
        {
          cost: "+9 PM",
          description:
            "Aumenta para 5º círculo o limite das magias que podem ser dissipadas. Requer 5º círculo.",
        },
      ],
    },
    "sopro-da-salvacao": {
      execution: "padrão",
      range: "curto",
      summary:
        "Um cone de energia positiva cura aliados e remove condições prejudiciais.",
      area: "cone",
      target: null,
      duration: "instantânea",
      resistance: null,
      description:
        "Você enche os pulmões de luz e energia positiva e sopra um cone de poeira reluzente. A magia afeta apenas seus aliados na área, curando 2d8+4 PV e removendo de cada alvo uma condição entre abalado, atordoado, apavorado, alquebrado, cego, confuso, debilitado, enjoado, ensurdecido, exausto, fascinado, fatigado, fraco, frustrado, lento, paralisado, pasmo ou surdo.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta a cura em 1d8+2.",
        },
        {
          cost: "+4 PM",
          description:
            "Além do normal, se um aliado estiver com PV negativos, seus PV são levados a 0 antes de receber a cura.",
        },
        {
          cost: "+4 PM",
          description:
            "Remove todas as condições listadas, em vez de apenas uma.",
        },
      ],
    },
    "anular-a-luz": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Emana uma onda de escuridão que dissipa magias e protege aliados, enquanto debilita inimigos.",
      area: "esfera com 6 m de raio",
      target: null,
      duration: "ver descrição",
      resistance: null,
      description:
        "Uma onda de escuridão dissipa magias de até 3º círculo na área, desde que você vença um teste de Religião contra a CD de cada magia. Seus aliados recebem +4 na Defesa até o fim da cena, enquanto inimigos ficam enjoados por 1d4 rodadas; cada criatura só pode sofrer esse efeito uma vez por cena. Anular a Luz também anula Dispersar as Trevas, encerrando esse efeito instantaneamente.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta em +1 o bônus de Defesa concedido aos aliados.",
        },
        {
          cost: "+4 PM",
          description:
            "Permite dissipar magias de até 4º círculo. Requer 4º círculo.",
        },
        {
          cost: "+9 PM",
          description:
            "Permite dissipar magias de até 5º círculo. Requer 5º círculo.",
        },
      ],
    },
    "poeira-da-podridao": {
      execution: "padrão",
      range: "médio",
      summary:
        "Cria uma nuvem de energia negativa que apodrece criaturas e impede sua recuperação.",
      area: "nuvem com 6 m de raio",
      target: null,
      duration: "cena",
      resistance: "Fortitude reduz o dano à metade",
      description:
        "Uma nuvem de poeira carregada de energia negativa apodrece lentamente as criaturas. Ao lançar a magia e no início de seus turnos, criaturas na área sofrem 2d8+8 pontos de dano de trevas; Fortitude reduz o dano à metade. Criaturas que falharem na resistência não podem recuperar pontos de vida por uma rodada.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta o dano em +1d8+4.",
        },
      ],
    },
    "controlar-agua": {
      execution: "padrão",
      range: "longo",
      summary:
        "Controla os movimentos e comportamentos da água em uma grande área.",
      area: "esfera com 30 m de raio",
      target: null,
      duration: "cena",
      resistance: "veja descrição",
      description:
        "Ao lançar a magia, escolha um efeito. Congelar: congela toda a água mundana na área; criaturas nadando ficam imóveis e precisam gastar uma ação padrão e passar em Atletismo ou Acrobacia para escapar. Derreter: transforma gelo mundano em água e encerra a magia, podendo criar terreno difícil. Enchente: eleva em até 4,5 m o nível da água mundana; pode mudar o alvo para uma embarcação, que recebe +3 m de deslocamento. Evaporar: evapora instantaneamente toda água e gelo mundanos na área e encerra a magia; elementais da água, plantas monstruosas e criaturas imunes a frio sofrem 10d8 de dano de fogo, e outras criaturas vivas sofrem metade, com Fortitude reduzindo à metade. Partir: reduz em até 4,5 m o nível de toda água mundana; em águas rasas abre caminho seco, e em águas profundas cria um redemoinho que pode prender barcos, enquanto elementais da água ficam lentos.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta em +2d8 o dano causado pelo efeito Evaporar.",
        },
      ],
    },
    "controlar-terra": {
      execution: "padrão",
      range: "longo",
      summary:
        "Manipula a densidade e a forma de terra, pedra, lama, argila ou areia.",
      area: "9 cubos de 1,5 m de lado",
      target: null,
      duration: "instantânea",
      resistance: "veja descrição",
      description:
        "Ao lançar a magia, escolha um efeito. Amolecer: se afetar teto, coluna ou suporte, provoca desabamento que causa 10d6 pontos de dano de impacto às criaturas na área, com Reflexos reduzindo à metade; se afetar um piso de terra ou pedra, cria terreno difícil de areia ou argila. Modelar: usa pedra ou argila para criar objetos simples de tamanho Enorme ou menor, sem mecanismos ou partes móveis; pode criar uma passagem ou paredes que fornecem cobertura total, com RD 8 e 50 PV por trecho de 3 m. Solidificar: transforma lama ou areia em terra ou pedra; criaturas com os pés na superfície ficam agarradas e podem se libertar com ação padrão e Acrobacia ou Atletismo.",
      enhancements: [
        {
          cost: "+1 PM",
          description: "Aumenta em +2 o número de cubos de 1,5 m.",
        },
        {
          cost: "+1 PM",
          description:
            "Muda o alcance para pessoal, o alvo para você e a duração para um dia. Você e seu equipamento se fundem a uma superfície ou objeto adjacente de pedra, terra, argila ou areia que possa acomodá-lo. Pode retornar a um espaço adjacente como ação livre, encerrando a magia. Enquanto fundido, não pode falar nem realizar ações físicas, mas percebe os arredores. Pequenos danos não o afetam. Se o objeto ou trecho for destruído, a magia termina, você surge em espaço livre adjacente e sofre 10d6 pontos de dano de impacto.",
        },
      ],
    },
    "potencia-divina": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Aumenta o tamanho e a força do conjurador e concede redução de dano.",
      target: "você",
      duration: "sustentada",
      resistance: null,
      description:
        "Você canaliza o poder de sua divindade, aumenta uma categoria de tamanho (seu equipamento muda de acordo), recebe +4 em Força e redução de dano 10. Enquanto estiver sob o efeito, não pode lançar magias.",
      enhancements: [
        {
          cost: "+2 PM",
          description: "Aumenta em +1 o bônus de Força.",
        },
        {
          cost: "+5 PM",
          description: "Aumenta em 5 a redução de dano.",
        },
        {
          cost: "+2 PM",
          description:
            "Muda o alcance para toque e o alvo para uma criatura. A magia falha se você e o alvo não forem devotos da mesma divindade.",
        },
      ],
    },
  },
};
