const arcaneSpells = [
  [
    1,
    "abjuration",
    ["Alarme", "Armadura Arcana", "Resistência a Energia", "Tranca Arcana"],
  ],
  [
    1,
    "divination",
    ["Aviso", "Compreensão", "Concentração de Combate", "Visão Mística"],
  ],
  [
    1,
    "conjuration",
    ["Área Escorregadia", "Conjurar Monstro", "Névoa", "Teia"],
  ],
  [1, "enchantment", ["Adaga Mental", "Enfeitiçar", "Hipnotismo", "Sono"]],
  [
    1,
    "evocation",
    ["Explosão de Chamas", "Luz", "Seta Infalível de Talude", "Toque Chocante"],
  ],
  [
    1,
    "illusion",
    [
      "Criar Ilusão",
      "Disfarce Ilusório",
      "Imagem Espelhada",
      "Leque Cromático",
    ],
  ],
  [
    1,
    "necromancy",
    [
      "Amedrontar",
      "Escuridão",
      "Raio do Enfraquecimento",
      "Vitalidade Fantasma",
    ],
  ],
  [
    1,
    "transmutation",
    ["Arma Mágica", "Primor Atlético", "Queda Suave", "Transmutar Objetos"],
  ],
  [
    2,
    "abjuration",
    ["Campo de Força", "Dissipar Magia", "Refúgio", "Runa de Proteção"],
  ],
  [2, "divination", ["Ligação Telepática", "Localização", "Mapear"]],
  [
    2,
    "conjuration",
    [
      "Amarras Etéreas",
      "Montaria Arcana",
      "Salto Dimensional",
      "Servos Invisíveis",
    ],
  ],
  [
    2,
    "enchantment",
    ["Desespero Esmagador", "Marca da Obediência", "Sussurros Insanos"],
  ],
  [
    2,
    "evocation",
    ["Bola de Fogo", "Flecha Ácida", "Relâmpago", "Sopro das Uivantes"],
  ],
  [
    2,
    "illusion",
    [
      "Aparência Perfeita",
      "Camuflagem Ilusória",
      "Esculpir Sons",
      "Invisibilidade",
    ],
  ],
  [
    2,
    "necromancy",
    ["Conjurar Mortos-Vivos", "Crânio Voador de Vladislav", "Toque Vampírico"],
  ],
  [2, "transmutation", ["Alterar Tamanho", "Metamorfose", "Velocidade"]],
  [
    3,
    "abjuration",
    ["Âncora Dimensional", "Dificultar Detecção", "Globo de Invulnerabilidade"],
  ],
  [3, "divination", ["Contato Extraplanar", "Lendas e Histórias", "Vidência"]],
  [
    3,
    "conjuration",
    ["Convocação Instantânea", "Enxame Rubro de Ichabod", "Teletransporte"],
  ],
  [3, "enchantment", ["Imobilizar", "Selo de Mana", "Marionete"]],
  [
    3,
    "evocation",
    ["Erupção Glacial", "Lança Ígnea de Aleph", "Muralha Elemental"],
  ],
  [3, "illusion", ["Ilusão Lacerante", "Manto de Sombras", "Miragem"]],
  [
    3,
    "necromancy",
    ["Ferver Sangue", "Servo Morto-Vivo", "Tentáculos de Trevas"],
  ],
  [
    3,
    "transmutation",
    ["Pele de Pedra", "Telecinesia", "Transformação de Guerra", "Voo"],
  ],
  [4, "abjuration", ["Campo Antimagia", "Libertação"]],
  [4, "divination", ["Sonho", "Visão da Verdade"]],
  [4, "enchantment", ["Alterar Memória"]],
  [
    4,
    "evocation",
    [
      "Raio Polar",
      "Relâmpago Flamejante de Reynard",
      "Talho Invisível de Edauros",
    ],
  ],
  [4, "illusion", ["Duplicata Ilusória", "Explosão Caleidoscópica"]],
  [
    4,
    "conjuration",
    ["Conjurar Elemental", "Mão Poderosa de Talude", "Viagem Planar"],
  ],
  [4, "necromancy", ["Assassino Fantasmagórico", "Muralha de Ossos"]],
  [
    4,
    "transmutation",
    ["Animar Objetos", "Controlar a Gravidade", "Desintegrar", "Forma Etérea"],
  ],
  [5, "abjuration", ["Aprisionamento", "Engenho de Mana", "Invulnerabilidade"]],
  [5, "divination", ["Alterar Destino", "Projetar Consciência"]],
  [5, "conjuration", ["Buraco Negro", "Chuva de Meteoros", "Semiplano"]],
  [5, "enchantment", ["Legião", "Palavra Primordial", "Possessão"]],
  [
    5,
    "evocation",
    ["Barragem Elemental de Vectorius", "Deflagração de Mana", "Mata-Dragão"],
  ],
  [5, "illusion", ["Réquiem", "Sombra Assassina"]],
  [5, "necromancy", ["Roubar a Alma", "Toque da Morte"]],
  [5, "transmutation", ["Controlar o Tempo", "Desejo"]],
];

const divineSpells = [
  [
    1,
    "abjuration",
    [
      "Escudo da Fé",
      "Proteção Divina",
      "Resistência a Energia",
      "Santuário",
      "Suporte Ambiental",
    ],
  ],
  [
    1,
    "divination",
    ["Aviso", "Compreensão", "Detectar Ameaças", "Orientação", "Visão Mística"],
  ],
  [
    1,
    "conjuration",
    ["Arma Espiritual", "Caminhos da Natureza", "Criar Elementos", "Névoa"],
  ],
  [1, "enchantment", ["Acalmar Animal", "Bênção", "Comando", "Tranquilidade"]],
  [1, "evocation", ["Consagrar", "Curar Ferimentos", "Despedaçar", "Luz"]],
  [
    1,
    "necromancy",
    ["Escuridão", "Infligir Ferimentos", "Perdição", "Profanar"],
  ],
  [
    1,
    "transmutation",
    [
      "Abençoar Alimentos",
      "Arma Mágica",
      "Armamento da Natureza",
      "Controlar Plantas",
    ],
  ],
  [
    2,
    "abjuration",
    [
      "Círculo da Justiça",
      "Dissipar Magia",
      "Runa de Proteção",
      "Vestimenta da Fé",
    ],
  ],
  [
    2,
    "divination",
    [
      "Augúrio",
      "Condição",
      "Globo da Verdade de Gwen",
      "Mente Divina",
      "Voz Divina",
    ],
  ],
  [2, "conjuration", ["Enxame de Pestes", "Soco de Arsenal"]],
  [2, "enchantment", ["Aliado Animal", "Marca da Obediência", "Oração"]],
  [
    2,
    "evocation",
    ["Controlar Fogo", "Purificação", "Raio Solar", "Tempestade Divina"],
  ],
  [2, "illusion", ["Silêncio"]],
  [
    2,
    "necromancy",
    ["Conjurar Mortos-Vivos", "Miasma Mefítico", "Rogar Maldição"],
  ],
  [2, "transmutation", ["Controlar Madeira", "Físico Divino"]],
  [3, "abjuration", ["Banimento", "Proteção contra Magia"]],
  [
    3,
    "divination",
    ["Comunhão com a Natureza", "Lendas e Histórias", "Vidência"],
  ],
  [3, "conjuration", ["Servo Divino", "Viagem Arbórea"]],
  [
    3,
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
    3,
    "evocation",
    ["Coluna de Chamas", "Dispersar as Trevas", "Sopro da Salvação"],
  ],
  [3, "illusion", ["Manto de Sombras"]],
  [3, "necromancy", ["Anular a Luz", "Poeira da Podridão", "Servo Morto-Vivo"]],
  [
    3,
    "transmutation",
    ["Controlar Água", "Controlar Terra", "Pele de Pedra", "Potência Divina"],
  ],
  [4, "abjuration", ["Cúpula de Repulsão", "Libertação"]],
  [4, "divination", ["Premonição", "Visão da Verdade"]],
  [4, "conjuration", ["Guardião Divino", "Viagem Planar"]],
  [4, "enchantment", ["Conceder Milagre"]],
  [
    4,
    "evocation",
    [
      "Círculo da Restauração",
      "Cólera de Azgher",
      "Manto do Cruzado",
      "Terremoto",
    ],
  ],
  [4, "necromancy", ["Ligação Sombria"]],
  [4, "transmutation", ["Controlar o Clima"]],
  [5, "abjuration", ["Aura Divina", "Invulnerabilidade", "Lágrimas de Wynna"]],
  [5, "divination", ["Projetar Consciência"]],
  [5, "conjuration", ["Buraco Negro", "Intervenção Divina"]],
  [5, "enchantment", ["Palavra Primordial"]],
  [5, "evocation", ["Fúria do Panteão", "Segunda Chance"]],
  [5, "necromancy", ["Reanimação Impura", "Roubar a Alma", "Toque da Morte"]],
];

const spellDetailsById = {
  "abencoar-alimentos": {
    execution: "padrão",
    range: "curto",
    summary:
      "Purifica e abençoa uma porção de alimento ou bebida; se consumida durante a duração, concede 5 PV temporários ou 1 PM temporário.",
    target: "alimento para 1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Purifica uma porção de comida ou bebida, tornando-a segura mesmo se estiver suja, estragada ou envenenada. Se consumida antes do fim da cena, concede 5 PV temporários ou 1 PM temporário, além de outros benefícios que já fornecesse. O bônus alimentar dura um dia e cada personagem só pode recebê-lo uma vez por dia. Truque: apenas remove os efeitos nocivos de alimento estragado ou envenenado, sem conceder bônus.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Apenas remove os efeitos nocivos de alimento estragado ou envenenado, sem conceder bônus.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+1 PM",
        description:
          "Torna a duração permanente, muda o alvo para um frasco com água e exige pó de prata no valor de T$ 5; em vez de purificar alimento, cria água benta.",
        specialCosts: "Pó de prata no valor de T$ 5.",
      },
    ],
  },
  "acalmar-animal": {
    execution: "padrão",
    range: "curto",
    summary: "Torna um animal prestativo em relação ao conjurador.",
    target: "1 animal",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "O animal passa a considerar você de forma prestativa, embora não fique sob seu controle. Você recebe +10 em Adestramento e Diplomacia contra ele. Um animal hostil ou envolvido em combate recebe +5 no teste de resistência. Se você ou seus aliados agirem hostilmente contra ele, a magia termina e sua atitude retorna ao estado anterior ou piora, conforme o mestre. Se for bem tratado, pode continuar prestativo depois do fim da magia.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o alcance para médio.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para um monstro ou espírito com Inteligência –5 ou –4.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para um monstro ou espírito. Requer 3º círculo.",
      },
    ],
  },
  "adaga-mental": {
    execution: "padrão",
    range: "curto",
    summary:
      "Projeta uma adaga imaterial contra a mente, causando dano psíquico e podendo atordoar.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Vontade parcial",
    description:
      "Uma adaga imaterial atinge a mente do alvo, causando 2d6 de dano psíquico e deixando-o atordoado por uma rodada. Se passar no teste de resistência, o alvo sofre metade do dano e evita a condição. Uma mesma criatura só pode ser atordoada por esta magia uma vez por cena.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Permite conjurar sem gestos ou palavras (o que permite lançar esta magia de armadura) e torna a adaga invisível; se o alvo falhar na resistência, não percebe que foi alvo de uma magia.",
      },
      {
        cost: "+2 PM",
        description:
          "A duração passa a um dia. Enquanto durar e desde que estejam no mesmo mundo, você conhece a direção e a localização do alvo.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em 1d6.",
      },
    ],
  },
  alarme: {
    execution: "padrão",
    range: "curto",
    summary:
      "Cria uma barreira invisível que detecta criaturas que toquem ou entrem na área protegida e emite um aviso.",
    area: "esfera com 9 m de raio",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "Cria uma barreira protetora invisível que detecta qualquer criatura que toque ou entre na área. Ao conjurar, você escolhe quais criaturas podem entrar sem ativar o efeito e define se o aviso será telepático ou sonoro. O aviso telepático alerta apenas você, inclusive acordando-o, desde que esteja a até 1 km da área. O aviso sonoro alerta criaturas em alcance longo.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para pessoal; a área passa a se originar de você.",
      },
      {
        cost: "+5 PM",
        description:
          "Você também percebe efeitos de adivinhação usados dentro da área ou que atravessem sua área. Pode fazer um teste oposto de Misticismo contra quem usou o efeito; se vencer, tem um vislumbre do rosto e uma noção aproximada da localização dessa pessoa.",
      },
      {
        cost: "+9 PM",
        description:
          "A duração passa a um dia ou até ser descarregada, e a resistência passa a Vontade anula. Quando um intruso entra, você pode descarregar a magia; se ele falhar, fica paralisado por 1d4 rodadas. Você e as criaturas escolhidas recebem +10 em Sobrevivência para rastreá-lo pelas 24 horas seguintes.",
      },
    ],
  },
  "aliado-animal": {
    execution: "padrão",
    range: "curto",
    summary:
      "Cria um vínculo mental com um animal prestativo, que atua como parceiro.",
    target: "1 animal prestativo",
    duration: "1 dia",
    resistance: null,
    description:
      "Cria um vínculo mental com um animal prestativo, que obedece às suas ordens mesmo quando isso o coloca em perigo. Ele funciona como parceiro veterano de um tipo escolhido entre ajudante, combatente, fortão, guardião, montaria ou perseguidor.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para um animal Minúsculo e a duração para uma semana. Em vez do normal, o animal se desloca no melhor de suas capacidades até um local designado por você para entregar um item ou mensagem. Ao chegar, fica esperando até o fim da magia; apenas uma ou mais criaturas escolhidas por você podem se aproximar e pegar o que ele estiver carregando.",
      },
      {
        cost: "+7 PM",
        description: "O parceiro passa a ser mestre. Requer 3º círculo.",
      },
      {
        cost: "+12 PM",
        description:
          "Muda o alvo para dois animais prestativos. Cada um funciona como parceiro de tipo diferente; ambos podem ajudar, respeitando o limite de parceiros do personagem. Requer 4º círculo.",
      },
    ],
  },
  "alterar-destino": {
    execution: "reação",
    range: "pessoal",
    summary:
      "Permite refazer um teste de resistência próprio ou forçar um inimigo a repetir um ataque contra você.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Sua mente antevê diferentes desdobramentos de um acontecimento. Você pode rolar novamente um teste de resistência com bônus de +10 ou fazer um inimigo rolar novamente um ataque contra você com penalidade de –10.",
  },
  "alterar-memoria": {
    execution: "padrão",
    range: "toque",
    summary: "Altera ou apaga lembranças recentes do alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Vontade anula",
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
  "alterar-tamanho": {
    execution: "padrão",
    range: "curto",
    summary:
      "Aumenta ou reduz o tamanho de um objeto mundano em até três categorias e pode alterar sua consistência física.",
    target: "1 objeto",
    duration: "1 dia",
    resistance:
      "Vontade anula se o objeto pertencer a uma criatura involuntária",
    description:
      "Aumenta ou diminui em até três categorias o tamanho de um objeto mundano. Também pode mudar sua consistência, tornando-o rígido como pedra ou flexível como seda, sem alterar seus PV ou redução de dano. Se lançar a magia em um objeto pertencente a uma criatura involuntária, ela pode fazer um teste de Vontade para anulá-la.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para toque e o alvo para uma criatura. Em vez do efeito normal, aumenta o tamanho do alvo em uma categoria, ajusta seu equipamento e concede +2 em Força; uma criatura involuntária pode fazer Fortitude para negar.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para toque e o alvo para uma criatura. Em vez do efeito normal, reduz seu tamanho em uma categoria, ajusta seu equipamento e concede +2 em Destreza; uma criatura involuntária pode fazer Fortitude para negar. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alcance para toque, o alvo para uma criatura, a duração para permanente e a resistência para Fortitude anula. Se falhar, o alvo e seu equipamento tornam-se Minúsculos; sua Força passa a –5 e seus deslocamentos são reduzidos a 3 m. Requer 4º círculo.",
      },
    ],
  },
  "amarras-etereas": {
    execution: "padrão",
    range: "médio",
    summary: "Cria três laços de energia que agarram e prendem o alvo.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Reflexos anula",
    description:
      "Três laços de energia se prendem ao alvo, deixando-o agarrado. A vítima pode gastar uma ação padrão e fazer Atletismo para tentar destruir um laço, além de um laço adicional para cada 5 pontos pelos quais superar a CD. Cada laço também pode ser atacado: Defesa 10, 10 PV, RD 5 e imunidade a dano mágico. Se todos forem destruídos, a magia termina. Os laços afetam criaturas incorpóreas.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em um o número de laços que prendem um alvo escolhido; o bônus máximo é limitado pelo maior círculo de magia que você pode lançar.",
      },
      {
        cost: "+3 PM",
        description:
          "Cada laço é destruído por um único ataque bem-sucedido, mas sua destruição causa 1d8+1 de dano de essência à criatura presa. Requer 3º círculo.",
      },
    ],
  },
  amedrontar: {
    execution: "padrão",
    range: "curto",
    summary: "Envolve o alvo em energia sombria e provoca medo.",
    target: "1 animal ou humanoide",
    duration: "cena",
    resistance: "Vontade parcial",
    description:
      "Energias sombrias assustam o alvo. Se falhar na resistência, fica apavorado por uma rodada e depois abalado; se passar, fica abalado por 1d4 rodadas.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Alvos que falharem ficam apavorados por 1d4+1 rodadas, em vez de uma rodada.",
      },
      {
        cost: "+2 PM",
        description: "Muda o alvo para uma criatura.",
      },
      {
        cost: "+5 PM",
        description:
          "Afeta todos os alvos válidos à sua escolha dentro do alcance.",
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
  "aparencia-perfeita": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Aprimora a aparência, a voz e o porte do conjurador, elevando seu Carisma.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Concede a você rosto idealizado, porte físico garboso, voz melodiosa e olhar sedutor. Se seu Carisma for 5 ou maior, ele aumenta em +2; caso contrário, passa a ser 5, contando como um bônus. Você também recebe +5 em Diplomacia e Enganação. Quando a magia termina, observadores percebem a mudança e tendem a suspeitar de você; quem o viu sob o efeito também sente que algo está errado ao vê-lo em condições normais. Quando a cena acabar, você pode gastar novamente os PM da magia como ação livre para mantê-la ativa; isso não fornece PV ou PM adicionais.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alcance para toque e o alvo para 1 humanoide.",
      },
    ],
  },
  aprisionamento: {
    execution: "completa",
    range: "curto",
    summary:
      "Prende uma criatura em uma prisão mágica escolhida pelo conjurador.",
    target: "1 criatura",
    duration: "permanente",
    resistance: "Vontade anula",
    specialCosts:
      "Componentes materiais de T$ 1.000, conforme a forma escolhida: corrente fina de mitral (Acorrentamento); pedra preciosa, como diamante ou rubi (Contenção Mínima); representação em miniatura da prisão feita de jade (Prisão Dimensional); pequeno orbe de adamante (Sepultamento); fruta preparada com ervas soníferas raras (Sono Eterno).",
    description:
      "Cria uma prisão mágica para uma criatura. Se falhar na resistência, o alvo sofre o efeito da magia; se passar, fica imune a ela por uma semana. Enquanto estiver preso, não precisa respirar ou se alimentar, não envelhece e não pode ser localizado ou percebido por magias de adivinhação. Escolha uma forma de prisão: Acorrentamento prende o alvo por correntes firmemente enraizadas no chão, deixando-o paralisado e incapaz de se mover ou ser movido; Contenção Mínima reduz o alvo a 2 cm e o prende em uma pedra preciosa ou objeto semelhante, através do qual apenas a luz passa — nem teletransporte ou viagem planar atravessam, e a pedra não pode ser quebrada enquanto o alvo estiver dentro; Prisão Dimensional transporta o alvo para um semiplano protegido contra teletransporte e viagens planares, que pode ser um labirinto, gaiola, torre ou outra estrutura pequena e confinada; Sepultamento enterra o alvo nas profundezas da terra dentro de uma esfera mágica que nada pode destruir ou atravessar; Sono Eterno faz o alvo adormecer sem poder ser acordado. Ao lançar a magia, especifique uma condição possível que encerrará o efeito e libertará o alvo. Ela pode se basear no nome, identidade ou divindade padroeira da criatura, ou em ações e qualidades observáveis, mas nunca em estatísticas intangíveis, como nível, classe ou pontos de vida; o mestre decide se a condição é válida.",
    enhancements: [],
  },
  "area-escorregadia": {
    execution: "padrão",
    range: "curto",
    summary:
      "Reveste uma superfície ou objeto com uma substância gordurosa e escorregadia.",
    area: "quadrado de 3 m",
    target: "1 objeto",
    duration: "cena",
    resistance: "Reflexos (veja descrição)",
    description:
      "Recobre uma superfície com uma camada escorregadia. Criaturas na área devem passar em Reflexos para não cair; nas rodadas seguintes, quem tentar atravessá-la precisa fazer Acrobacia contra CD 10 para manter o equilíbrio. Também pode afetar um objeto: uma criatura que o segure deve passar em Reflexos sempre que o usar ou deixá-lo cair.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta a área em um quadrado de 1,5 m.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta para 15 a CD dos testes de Acrobacia.",
      },
      {
        cost: "+5 PM",
        description: "Aumenta para 20 a CD dos testes de Acrobacia.",
      },
    ],
  },
  "arma-espiritual": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Invoca a arma preferida da divindade, que flutua ao lado do conjurador e contra-ataca.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Invoca a arma preferida de sua divindade, caso ela possua uma, que flutua ao seu lado. Uma vez por rodada, quando você sofre um ataque corpo a corpo, pode usar uma reação para a arma causar automaticamente 2d6 de dano do tipo correspondente contra o atacante. A magia termina se você morrer.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do efeito normal, a arma protege você e concede +1 na Defesa.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em +1 o bônus de Defesa concedido pela arma.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a duração para sustentada. Uma vez por rodada, você pode gastar uma ação livre para fazer a arma acertar automaticamente um alvo adjacente; depois de atacar, ela não pode contra-atacar até seu próximo turno. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o tipo de dano da arma para essência. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em 1d6 o dano causado pela arma; o bônus máximo é limitado pelo círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+5 PM",
        description:
          "Invoca duas armas, permitindo contra-atacar — ou atacar, se usar o aprimoramento de duração sustentada — duas vezes por rodada. Requer 3º círculo.",
      },
    ],
  },
  "armamento-da-natureza": {
    execution: "padrão",
    range: "toque",
    summary:
      "Aprimora uma arma mundana primitiva, arma natural ou ataque desarmado.",
    target: "1 arma",
    duration: "cena",
    resistance: null,
    description:
      "Fortalece uma arma mundana primitiva sem custo em tibares, uma arma natural ou um ataque desarmado. O dano aumenta em um passo e o ataque é considerado mágico. Ao lançar a magia, você pode escolher se o dano será de corte, impacto ou perfuração.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Concede +1 nos testes de ataque com a arma.",
      },
      {
        cost: "+2 PM",
        description: "Muda a execução para ação de movimento.",
      },
      {
        cost: "+3 PM",
        description: "Aumenta em +1 o bônus nos testes de ataque.",
      },
      {
        cost: "+5 PM",
        description: "Aumenta o dano da arma em mais um passo.",
      },
    ],
  },
  "arma-magica": {
    execution: "padrão",
    range: "toque",
    summary:
      "Encanta uma arma empunhada, tornando-a mágica e aprimorando ataque e dano.",
    target: "1 arma empunhada",
    duration: "cena",
    resistance: null,
    description:
      "A arma é considerada mágica e recebe +1 nos testes de ataque e nas rolagens de dano, bônus que conta como um encanto. Se você a empunhar, pode usar seu atributo-chave de magia no lugar do atributo original nos testes de ataque; esse benefício não se acumula com efeitos que também somem esse atributo.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1 o bônus de ataque e dano, até o limite permitido pelo círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+2 PM",
        description:
          "A arma causa 1d6 de dano adicional de ácido, eletricidade, fogo ou frio, escolhido ao lançar a magia. Este aprimoramento só pode ser aplicado uma vez.",
      },
      {
        cost: "+3 PM",
        description:
          "Aumenta para 2d6 o dano adicional concedido pelo aprimoramento elemental anterior.",
      },
    ],
  },
  "armadura-arcana": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria uma película protetora invisível e tangível que aumenta a Defesa.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Cria uma película protetora invisível, mas tangível, que concede +5 na Defesa. Esse bônus se acumula com outras magias, mas não com o bônus fornecido por armaduras.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a execução para reação. Quando sofre um ataque, cria um escudo mágico que concede +5 na Defesa contra aquele ataque, cumulativo com o efeito básico e com armaduras.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em +1 o bônus na Defesa.",
      },
      {
        cost: "+2 PM",
        description: "Muda a duração para um dia.",
      },
    ],
  },
  augurio: {
    execution: "completa",
    range: "pessoal",
    summary:
      "Prevê se uma ação futura trará resultados favoráveis, desfavoráveis ou neutros.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Indica se uma ação que você pretende realizar em até uma hora terá resultados bons ou ruins. O mestre rola 1d6 em segredo: resultados de 2 a 6 fazem a magia funcionar e fornecem uma resposta adequada — favorável, desfavorável, ambas ou nenhuma. Com resultado 1, a magia falha e responde que não haverá resultado relevante; não é possível saber se houve falha ou se a resposta realmente era neutra. Repetir a magia sobre o mesmo assunto sempre produz o primeiro resultado.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda a execução para um minuto e permite consultar uma divindade sobre um evento que ocorrerá em até um dia. A resposta pode ser uma frase, profecia ou enigma, geralmente oferecendo pistas. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda a execução para dez minutos e a duração para um minuto. Você pode fazer uma pergunta por rodada, que deve ser respondida com sim, não ou não sei; os deuses não são oniscientes. Requer 4º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "A chance de falha passa a ocorrer apenas com resultado 1 em 1d12.",
      },
      {
        cost: "+12 PM",
        description:
          "A chance de falha passa a ocorrer apenas com resultado 1 em 1d20.",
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
  "barragem-elemental-de-vectorius": {
    execution: "padrão",
    range: "longo",
    summary:
      "Cria quatro esferas elementais que explodem em pontos escolhidos, causando dano e condições.",
    effect: "4 esferas elementais",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos parcial",
    description:
      "Cria quatro esferas — ácido, eletricidade, fogo e frio — que voam até pontos escolhidos e explodem em áreas de 12 metros de raio, causando 6d6 de dano do respectivo tipo. Você pode mirar cada esfera em uma criatura ou ponto diferente. Cada criatura atingida por mais de uma esfera faz um teste separado para cada explosão. Quem falhar também sofre o efeito correspondente: ácido deixa vulnerável até o fim da cena; eletricidade atordoa por uma rodada, uma vez por cena; fogo deixa em chamas; frio deixa lento até o fim da cena.",
    enhancements: [
      {
        cost: "+5 PM",
        description: "Aumenta em 2d6 o dano de cada esfera.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o tipo de dano de todas as esferas para essência, mantendo os efeitos adicionais como se o tipo original não tivesse mudado.",
      },
    ],
  },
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
  "campo-de-forca": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria uma película protetora que concede pontos de vida temporários.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Cria uma película protetora sobre você e concede 30 PV temporários.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a execução para reação e a duração para instantânea. Em vez do efeito normal, concede RD 30 contra o próximo dano sofrido.",
      },
      {
        cost: "+3 PM",
        description:
          "Aumenta os PV temporários ou a redução de dano para 50. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Aumenta os PV temporários ou a redução de dano para 70. Requer 4º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alcance para curto, o alvo para outra criatura ou objeto solto Enorme ou menor e a duração para sustentada. Cria uma esfera imóvel que impede a passagem de criaturas, objetos e efeitos que causem dano, embora permita respirar. Criaturas na área podem fazer Reflexos para evitar ficar presas; você pode se concentrar para manter o efeito. Requer 4º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Como o aprimoramento anterior, mas o conteúdo da esfera fica praticamente sem peso. Uma vez por rodada, você pode gastar uma ação livre para mover a esfera e seu conteúdo 9 metros em uma direção. Requer 4º círculo.",
      },
    ],
  },
  "caminhos-da-natureza": {
    execution: "padrão",
    range: "curto",
    summary:
      "Espíritos naturais facilitam o deslocamento e a travessia de terrenos naturais.",
    target: "criaturas escolhidas",
    duration: "1 dia",
    resistance: null,
    description:
      "Espíritos da natureza abrem caminho para as criaturas escolhidas, que recebem +3 metros de deslocamento e ignoram penalidades causadas por terreno difícil natural. Truque: muda o alcance para pessoal e o alvo para você; em vez do efeito normal, concede +5 em Sobrevivência para se orientar.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alcance para pessoal e o alvo para você; em vez do efeito normal, concede +5 em Sobrevivência para se orientar.",
      },
      {
        cost: "+1 PM",
        description:
          "Aumenta em +10 a CD para rastrear os alvos em terreno natural.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em +3 metros o bônus de deslocamento.",
      },
    ],
  },
  "camuflagem-ilusoria": {
    execution: "padrão",
    range: "toque",
    summary: "Distorce a imagem do alvo e concede camuflagem.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "A imagem do alvo fica enevoada, como se fosse vista através de um líquido, concedendo os benefícios de camuflagem leve.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda a duração para sustentada e distorce ainda mais a imagem, aumentando para 50% a chance de falha da camuflagem leve.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas. Requer 4º círculo.",
      },
    ],
  },
  "circulo-da-justica": {
    execution: "completa",
    range: "curto",
    summary:
      "Cria uma área que dificulta ações furtivas e impede mentiras deliberadas.",
    area: "esfera com 9 m de raio",
    target: null,
    duration: "1 dia",
    resistance: "Vontade parcial",
    description:
      "Criaturas na área sofrem –10 em Acrobacia, Enganação, Furtividade e Ladinagem e não podem mentir deliberadamente, embora possam ser evasivas ou omitir informações. Quem passar na resistência sofre apenas –5 nas perícias e ainda pode mentir.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a execução para padrão, o alcance para pessoal, o alvo para você, a duração para cena e remove a resistência. Em vez do efeito normal, torna visíveis criaturas e objetos invisíveis em alcance curto; o efeito de invisibilidade não é dissipado e retorna se o alvo sair do alcance.",
      },
      {
        cost: "+3 PM",
        description:
          "Aumenta a penalidade nas perícias para –20 para quem falhar e –10 para quem passar. Requer 4º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda a duração para permanente e exige uma balança de prata no valor de T$ 5.000 como componente material.",
        specialCosts: "Balança de prata no valor de T$ 5.000.",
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
  comando: {
    execution: "padrão",
    range: "curto",
    summary:
      "Dá uma ordem irresistível que o alvo deve obedecer em seu próximo turno.",
    target: "1 humanoide",
    duration: "1 rodada",
    resistance: "Vontade anula",
    description:
      "Você dá uma ordem irresistível que o alvo deve ser capaz de ouvir, mas não precisa compreender. Se falhar na resistência, deve obedecer no próprio turno da melhor forma possível. Escolha uma opção: Fuja, afastando-se de você e usando suas ações para isso; Largue, soltando os itens que segura e sem poder pegá-los até o início do próximo turno; Pare, ficando pasmo por uma rodada, uma vez por cena; Senta, sentando-se como ação livre e sem poder se levantar até o início do próximo turno; ou Venha, aproximando-se de você e usando suas ações para isso.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alvo para 1 criatura.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em um a quantidade de alvos.",
      },
    ],
  },
  "concentracao-de-combate": {
    execution: "livre",
    range: "pessoal",
    summary:
      "Aprimora sua percepção de combate, permitindo escolher o melhor entre dois resultados de ataque.",
    target: "você",
    duration: "1 rodada",
    resistance: null,
    description:
      "Você antecipa os movimentos dos inimigos e identifica brechas em sua defesa. Quando faz um teste de ataque, rola dois dados e usa o melhor resultado.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda a execução para padrão e a duração para cena. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Além do normal, inimigos que atacarem você rolam dois dados e usam o pior resultado. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda a execução para padrão, o alcance para curto, o alvo para criaturas escolhidas e a duração para cena. Requer 4º círculo.",
      },
      {
        cost: "+14 PM",
        description:
          "Muda a execução para padrão e a duração para um dia. Você recebe um sexto sentido que o alerta de perigos, fica imune às condições surpreendido e desprevenido e recebe +10 na Defesa e em Reflexos. Requer 5º círculo.",
      },
    ],
  },
  condicao: {
    execution: "padrão",
    range: "curto",
    summary:
      "Permite acompanhar a posição e o estado físico e mágico dos alvos.",
    target: "até 5 criaturas",
    duration: "cena",
    resistance: null,
    description:
      "Durante a duração, você conhece a posição e o estado dos alvos, incluindo PV atuais, condições e efeitos mágicos ativos. Depois de conjurada, a distância não importa; a magia deixa de detectar um alvo apenas se ele morrer ou for para outro plano.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+1 PM",
        description: "Muda a duração para um dia.",
      },
    ],
  },
  compreensao: {
    execution: "padrão",
    range: "toque",
    summary:
      "Permite compreender idiomas escritos e se comunicar com criaturas sem idioma em comum.",
    target: "1 criatura ou texto",
    duration: "cena",
    resistance: "Vontade anula (veja descrição)",
    description:
      "Concede compreensão sobrenatural. Ao tocar um texto, você entende suas palavras mesmo sem conhecer o idioma. Ao tocar uma criatura inteligente, consegue se comunicar com ela mesmo sem compartilhar um idioma. Ao tocar uma criatura não inteligente, como um animal, percebe seus sentimentos. Você também pode gastar uma ação de movimento para ouvir os pensamentos de uma criatura tocada (você “ouve” o que o alvo está pensando), mas um alvo involuntário tem direito a um teste de Vontade para proteger seus pensamentos e evitar este efeito.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alcance para curto.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas. Você compreende todas as criaturas afetadas, mas só consegue ouvir os pensamentos de uma por vez.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alvo para uma criatura. Em vez do efeito normal, permite vasculhar os pensamentos dela para extrair informações; o alvo pode fazer Vontade para anular. O mestre decide se a criatura sabe ou não a informação procurada. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para pessoal e o alvo para você. Em vez do efeito normal, permite falar, entender e escrever qualquer idioma. Requer 3º círculo.",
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
  consagrar: {
    execution: "padrão",
    range: "longo",
    summary:
      "Preenche a área com energia positiva e maximiza a cura fornecida por efeitos de luz.",
    area: "esfera com 9 m de raio",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "Preenche a área com energia positiva. Dentro dela, os pontos de vida recuperados por efeitos de luz são maximizados. O efeito também maximiza o dano de luz causado a mortos-vivos. A magia não pode ser lançada em uma área que contenha um símbolo visível dedicado a outra divindade. Consagrar anula Profanar.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, mortos-vivos na área sofrem –2 na Defesa.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em –1 a penalidade na Defesa dos mortos-vivos. A penalidade máxima é limitada pelo círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda a execução para 1 hora e a duração para permanente. Requer 4º círculo.",
        specialCosts: "Incenso e óleos no valor de T$ 1.000.",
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
  "conjurar-monstro": {
    execution: "completa",
    range: "curto",
    summary:
      "Conjura uma criatura de energia que obedece a comandos e ataca seus inimigos.",
    effect: "1 criatura conjurada",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Conjura um monstro Pequeno feito de energia. Você escolhe sua aparência e se os ataques causam dano de corte, impacto ou perfuração. Ele surge em um espaço desocupado no alcance, age no início de seus turnos a partir da rodada seguinte e só pode existir um monstro desta magia por vez. Tem deslocamento 9 metros e pode realizar uma ação de movimento por rodada. Com uma ação padrão, você pode ordenar que se mova o dobro do deslocamento, ataque uma criatura adjacente causando 2d4+2 de dano do tipo escolhido ou sirva como ponto de origem para uma magia sua com execução padrão ou menor, pagando normalmente seus PM. O monstro tem Força 2, Destreza 3, os demais atributos nulos, Defesa igual à sua, 20 PV, usa seu valor de Reflexos e é imune a efeitos que exijam Fortitude ou Vontade. Não age sem ordens e desaparece se for destruído ou quando a magia terminar.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "O monstro recebe deslocamento de escalada ou natação igual ao seu deslocamento terrestre.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta em 3 metros o deslocamento do monstro.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o tipo de dano dos ataques do monstro para ácido, fogo, frio ou eletricidade.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta os PV do monstro em 10 para cada categoria de tamanho a partir de Pequeno.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o tamanho para Médio. Ele passa a ter Força 4, Destreza 3, 45 PV, deslocamento 12 metros e ataque de 2d6+6.",
      },
      {
        cost: "+2 PM",
        description:
          "Concede redução de dano 5 contra dois tipos de dano escolhidos.",
      },
      {
        cost: "+4 PM",
        description:
          "Concede a ordem Arma de Sopro: ao gastar 1 PM para ordená-la, o monstro causa o dobro do dano de seu ataque em um cone de 6 metros; Reflexos reduz à metade.",
      },
      {
        cost: "+5 PM",
        description:
          "Aumenta o tamanho para Grande. Ele passa a ter Força 7, Destreza 2, 75 PV, deslocamento 12 metros e ataque de 4d6+10 com alcance de 3 metros. Requer 2º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Concede deslocamento de voo igual ao dobro do deslocamento terrestre.",
      },
      {
        cost: "+9 PM",
        description: "Concede imunidade a dois tipos de dano escolhidos.",
      },
      {
        cost: "+9 PM",
        description:
          "Aumenta o tamanho para Enorme. Ele passa a ter Força 11, Destreza 1, 110 PV, deslocamento 15 metros e ataque de 4d8+15 com alcance de 4,5 metros. Requer 4º círculo.",
      },
      {
        cost: "+14 PM",
        description:
          "Aumenta o tamanho para Colossal. Ele passa a ter Força 15, Destreza 0, 180 PV, deslocamento 15 metros e ataque de 4d12+20 com alcance de 9 metros. Requer 5º círculo.",
      },
    ],
  },
  "conjurar-mortos-vivos": {
    execution: "completa",
    range: "curto",
    summary:
      "Ergue seis esqueletos capangas feitos de energia negativa para lutar sob seu comando.",
    effect: "6 mortos-vivos",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Você conjura seis esqueletos capangas de tamanho Médio feitos de energia negativa em espaços desocupados dentro do alcance. Você pode gastar uma ação de movimento para fazer os mortos-vivos andarem (eles têm deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (1d6+2 pontos de dano de trevas cada). Os esqueletos têm For 2, Des 2, Defesa 18 e todos os outros atributos nulos; eles têm 1 PV e falham automaticamente em qualquer teste de resistência ou oposto, mas são imunes a atordoamento, cansaço, dano não letal, doença, encantamento, frio, ilusão, paralisia, sono e veneno. Eles desaparecem quando são reduzidos a 0 PV ou no fim da cena. Os mortos-vivos não agem sem receber uma ordem. Usos criativos para capangas fora de combate ficam a critério do mestre.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em um o número de mortos-vivos conjurados.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez de esqueletos, conjura carniçais. Eles mantêm as características gerais dos esqueletos, mas têm Força 3, Destreza 3, Defesa 27 e causam 1d8+3 de dano de trevas, além de perda de 1d8 PV por veneno. Uma criatura atingida deve passar em Fortitude ou fica paralisada por uma rodada; quem passar fica imune à paralisia dos carniçais por um dia. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Em vez de esqueletos, conjura sombras. Elas mantêm as características gerais dos esqueletos, mas têm Destreza 4, Defesa 35, são incorpóreas e causam 2d10 de dano de trevas. Criaturas vivas atingidas devem passar em Fortitude ou perdem 1d4 PM. As sombras perdem a incorporeidade quando expostas à luz do sol. Requer 4º círculo.",
      },
    ],
  },
  "criar-ilusao": {
    execution: "padrão",
    range: "médio",
    summary: "Cria uma ilusão visual ou sonora simples em uma área.",
    effect: "ilusão de até 4 cubos de 1,5 m",
    target: null,
    duration: "cena",
    resistance: "Vontade desacredita",
    description:
      "Cria uma ilusão visual, como uma criatura ou parede, ou sonora, como um grito ou uivo. A ilusão contém apenas imagens e sons simples, com volume equivalente a uma voz normal por cubo de 1,5 metro. Não cria cheiros, texturas, temperaturas ou sons complexos. Criaturas e objetos atravessam a ilusão sem sofrer dano, embora ela possa esconder armadilhas ou inimigos. A magia termina se você sair do alcance.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a duração para sustentada. A cada rodada, você pode gastar uma ação livre para mover a imagem ou alterar levemente o som, dentro dos limites do efeito. Ao parar de sustentar a magia, a imagem ou o som persiste por mais uma rodada.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta em um cubo de 1,5 metro a área da ilusão.",
      },
      {
        cost: "+1 PM",
        description: "Permite criar imagens e sons combinados.",
      },
      {
        cost: "+1 PM",
        description:
          "Permite criar sons complexos com volume equivalente ao de até cinco pessoas por cubo de 1,5 metro; você pode alterar o volume e a direção aparente do som com uma ação livre.",
      },
      {
        cost: "+2 PM",
        description:
          "Permite criar odores e sensações térmicas, percebidos a uma distância igual ao dobro do tamanho máximo do efeito.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para longo e o efeito para uma esfera com 30 m de raio. Em vez do normal, cria um som muito alto, equivalente ao de uma multidão; criaturas na área lançam magias como em condição ruim e a CD de Percepção para ouvir aumenta em +10. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Permite criar sensações táteis. Criaturas que não saibam que a ilusão é falsa precisam passar em Vontade para atravessá-la; objetos ainda passam normalmente. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda a duração para sustentada e permite modificar livremente a ilusão com uma ação livre, sem acrescentar novos aprimoramentos depois da conjuração. Requer 3º círculo.",
      },
    ],
  },
  "curar-ferimentos": {
    execution: "padrão",
    range: "toque",
    summary: "Canaliza luz para restaurar pontos de vida.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: null,
    description:
      "Você canaliza luz e recupera 2d8+2 PV da criatura tocada. Esta magia anula Infligir Ferimentos.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alvo para um morto-vivo. Em vez de curar, causa 1d8 de dano de luz; Vontade reduz à metade.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta a cura em 1d8+1.",
      },
      {
        cost: "+2 PM",
        description: "Também remove uma condição de cansaço do alvo.",
      },
      {
        cost: "+2 PM",
        description: "Muda o alcance para curto.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas.",
      },
    ],
  },
  escuridao: {
    execution: "padrão",
    range: "curto",
    summary: "Faz um objeto emanar sombras que obscurecem uma área.",
    area: "esfera com 6 m de raio",
    target: "1 objeto",
    duration: "cena",
    resistance:
      "Vontade anula se o objeto estiver com uma criatura involuntária",
    description:
      "O objeto emana sombras em uma área de 6 metros de raio. Criaturas dentro dela recebem camuflagem leve por escuridão leve. Nenhuma fonte de luz natural ilumina essas sombras. Guardar o objeto interrompe a escuridão; ela retorna quando o objeto é revelado. Se lançar a magia num objeto de uma criatura involuntária, ela tem direito a um teste de Vontade para anulá-la. Escuridão anula Luz.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta em 1,5 metro o raio da área.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o efeito para escuridão total, bloqueando a visão dentro da área e através dela.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alvo para uma criatura e a resistência para Fortitude parcial. Você lança a magia nos olhos do alvo, que fica cego pela cena; se passar na resistência, fica cego por uma rodada. Requer 2º círculo.",
      },
      {
        cost: "+3 PM",
        description: "Muda a duração para um dia.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para pessoal e o alvo para você. Em vez do normal, você é envolto por sombras, recebe +10 em Furtividade e camuflagem leve. Requer 2º círculo.",
      },
    ],
  },
  "explosao-de-chamas": {
    execution: "padrão",
    range: "pessoal",
    summary: "Um leque de chamas causa dano de fogo às criaturas na área.",
    area: "cone de 6 m",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "Um leque de chamas irrompe de suas mãos, causando 2d6 de dano de fogo às criaturas na área.",
    enhancements: [
      {
        cost: "Troque",
        description:
          "Muda o alcance para curto, a área para alvo de um objeto e a resistência para Reflexos anula. Cria uma pequena explosão sem dano, capaz de acender vela, tocha ou fogueira, ou incendiar um objeto inflamável com RD 0; uma criatura que esteja com o objeto pode fazer o teste de resistência para evitar o efeito.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta o dano em 1d6.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda a resistência para Reflexos parcial. Quem passar sofre metade do dano; quem falhar também fica em chamas.",
      },
    ],
  },
  luz: {
    execution: "padrão",
    range: "curto",
    summary: "Faz um objeto emitir luz sem produzir calor.",
    area: "esfera com 6 m de raio",
    target: "1 objeto",
    duration: "cena",
    resistance:
      "Vontade anula se o objeto estiver com uma criatura involuntária",
    description:
      "O objeto emite luz em uma área de 6 metros de raio, sem produzir calor. Guardar o objeto interrompe a luz; ela retorna quando o objeto é revelado. Luz anula Escuridão.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta em 3 metros o raio da área iluminada.",
      },
      {
        cost: "+2 PM",
        description: "Muda a duração para um dia.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a duração para permanente e exige pó de rubi no valor de T$ 50 como componente material. Não pode ser usado em conjunto com outros aprimoramentos. Requer 2º círculo.",
        specialCosts: "Pó de rubi no valor de T$ 50.",
      },
      {
        cost: "+0 PM (Apenas Arcanos)",
        description:
          "Muda o alvo para uma criatura. Você lança a magia nos olhos do alvo, que fica ofuscado pela cena. Não afeta criaturas cegas.",
      },
      {
        cost: "+2 PM (Apenas Arcanos)",
        description:
          "Muda o alcance para longo e o efeito para quatro pequenos globos flutuantes de luz pura. Você pode posicioná-los em qualquer ponto dentro do alcance e movê-los com uma ação livre uma vez por rodada. Cada globo ilumina como uma tocha, sem produzir calor. Uma criatura no espaço de um globo fica ofuscada e tem sua silhueta visível mesmo sob escuridão ou invisibilidade. Requer 2º círculo.",
      },
      {
        cost: "+2 PM (Apenas Divinos)",
        description:
          "A luz torna-se cálida como a do sol. Criaturas vulneráveis à luz solar sofrem seus efeitos como se estivessem expostas ao sol. Aliados na área estabilizam automaticamente e ficam imunes a sangramento; inimigos ficam ofuscados. Requer 2º círculo.",
      },
      {
        cost: "+5 PM (Apenas Divinos)",
        description:
          "Muda o alcance para toque e o alvo para uma criatura. Em vez do normal, envolve o alvo em um halo de luz, concedendo +10 em Diplomacia e redução de dano de trevas 10. Requer 2º círculo.",
      },
    ],
  },
  "protecao-divina": {
    execution: "padrão",
    range: "toque",
    summary:
      "Cria uma barreira mística que melhora os testes de resistência do alvo.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Cria uma barreira mística invisível que concede +2 nos testes de resistência do alvo.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em +1 o bônus concedido.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a execução para reação, o alcance para curto e a duração para uma rodada. Em vez do normal, concede +5 no próximo teste de resistência do alvo, cumulativo com o efeito básico.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alvo para uma esfera de 3 metros de raio. Todos os aliados dentro dela recebem o bônus. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Torna o alvo imune a condições mentais e de medo. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Também dissipa magias e efeitos prejudiciais de encantamento, necromancia e transmutação que estejam afetando o alvo. Requer 3º círculo.",
      },
    ],
  },
  "queda-suave": {
    execution: "reação",
    range: "curto",
    summary: "Reduz a velocidade de queda do alvo para evitar dano.",
    target: "1 criatura ou objeto com até 200 kg",
    duration: "até chegar ao solo ou cena, o que ocorrer primeiro",
    resistance: null,
    description:
      "O alvo cai lentamente, a 18 metros por rodada, o suficiente para não sofrer dano de queda. A execução como reação permite conjurar a magia rapidamente para salvar você ou um aliado de uma queda inesperada. Se lançada sobre um projétil, como uma flecha ou rocha, faz com que ele cause metade do dano normal. A magia só funciona com criaturas e objetos em queda livre; não reduz a força de golpes ou investidas.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alvo para um objeto com até 5 kg. Em vez do efeito normal, permite gastar uma ação de movimento para levitar o objeto até 4,5 metros em qualquer direção.",
      },
      {
        cost: "+2 PM",
        description: "Muda o alvo para até dez criaturas ou objetos adequados.",
      },
    ],
  },
  enfeiticar: {
    execution: "padrão",
    range: "curto",
    summary: "Encanta o alvo, tornando-o prestativo em relação ao conjurador.",
    target: "1 humanoide",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "O alvo fica enfeitiçado. Um alvo hostil ou envolvido em combate recebe +5 no teste de resistência. Se você ou seus aliados realizarem qualquer ação hostil contra ele, a magia termina e sua atitude retorna ao estado anterior, ou piora conforme o mestre.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Em vez do efeito normal, sugere uma ação que o alvo deve realizar. A sugestão precisa parecer aceitável; ordens claramente perigosas ou absurdas encerram a magia. Quando o alvo executa a ação, o efeito termina.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para um espírito ou monstro. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description: "Afeta todos os alvos dentro do alcance.",
      },
    ],
  },
  "dissipar-magia": {
    execution: "padrão",
    range: "médio",
    summary:
      "Encerra efeitos mágicos ativos ou suprime temporariamente um item mágico.",
    area: "esfera com 3 m de raio",
    target: "1 criatura ou 1 objeto mágico",
    duration: "instantânea",
    resistance: "Vontade anula contra item mágico",
    description:
      "Encerra os efeitos de magias ativas como se suas durações tivessem terminado; efeitos instantâneos, como dano já causado por Bola de Fogo ou Relâmpago, não podem ser dissipados. Ao afetar uma criatura ou área, faça um teste de Misticismo: você dissipa as magias cuja CD seja igual ou inferior ao resultado. Contra um item mágico, transforma-o em mundano por 1d6 rodadas; Vontade anula. Dissipar Magia não dissipa outras habilidades mágicas, apenas magias.",
    enhancements: [
      {
        cost: "+12 PM",
        description:
          "Muda a área para uma esfera com 9 metros de raio e cria um efeito de disjunção: todas as magias na área são automaticamente dissipadas e todos os itens mágicos, exceto os que você carrega, tornam-se mundanos por uma cena. Cada item pode fazer Vontade para evitar o efeito. Requer 5º círculo.",
      },
    ],
  },
  hipnotismo: {
    execution: "padrão",
    range: "curto",
    summary: "Fascina o alvo com palavras e movimentos ritmados.",
    target: "1 animal ou humanoide",
    duration: "1d4 rodadas",
    resistance: "Vontade anula",
    description:
      "Suas palavras e movimentos ritmados deixam o alvo fascinado. A magia só afeta criaturas capazes de percebê-lo. Se usada em combate, o alvo recebe +5 no teste de resistência; se passar, fica imune a este efeito por um dia.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda a duração para uma rodada. Em vez de fascinado, o alvo fica pasmo; uma mesma criatura só pode ser afetada por este truque uma vez por cena.",
      },
      {
        cost: "+1 PM",
        description:
          "Alvos que passem na resistência não percebem que foram vítimas de uma magia.",
      },
      {
        cost: "+2 PM",
        description: "Muda o alvo para animais ou humanoides escolhidos.",
      },
      {
        cost: "+2 PM",
        description: "Muda a duração para sustentada.",
      },
      {
        cost: "+2 PM",
        description:
          "Também afeta espíritos e monstros na área. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Também afeta construtos, espíritos, monstros e mortos-vivos na área. Requer 3º círculo.",
      },
    ],
  },
  "imagem-espelhada": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria duplicatas ilusórias que confundem inimigos e aumentam a Defesa.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Três cópias ilusórias suas surgem ao redor e imitam suas ações, dificultando que um inimigo saiba quem atacar. Você recebe +6 na Defesa. Cada ataque que erra contra você destrói uma cópia e reduz o bônus em 2. O atacante precisa ver as cópias para ser confundido; se você estiver invisível ou ele fechar os olhos, não recebe o bônus, embora ainda sofra as penalidades normais por não enxergar.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em um o número de cópias e em +2 o bônus na Defesa.",
      },
      {
        cost: "+2 PM",
        description:
          "Quando uma cópia é destruída, emite um clarão que deixa ofuscada por uma rodada a criatura que a destruiu. Requer 2º círculo.",
      },
    ],
  },
  "escudo-da-fe": {
    execution: "reação",
    range: "curto",
    summary:
      "Um escudo místico bloqueia momentaneamente um golpe e aumenta a Defesa do alvo.",
    target: "1 criatura",
    duration: "1 turno",
    resistance: null,
    description:
      "Um escudo místico se manifesta para bloquear um golpe e concede +2 na Defesa do alvo.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a execução para padrão, o alcance para toque e a duração para cena.",
      },
      {
        cost: "+1 PM",
        description:
          "Também concede camuflagem leve contra ataques à distância.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta em +1 o bônus na Defesa.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a execução para padrão, o alcance para toque e a duração para cena. Cria uma ligação entre você e o alvo: ele sofre metade do dano de ataques e efeitos, e a outra metade é transferida a você. Se o alvo sair de alcance curto, a magia termina. Requer 2º círculo.",
      },
      {
        cost: "+3 PM",
        description: "Muda a duração para um dia. Requer 2º círculo.",
      },
    ],
  },
  "fisico-divino": {
    execution: "padrão",
    range: "toque",
    summary:
      "Fortalece o corpo do alvo, aumentando um ou mais atributos físicos.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Fortalece o corpo do alvo, concedendo +2 em Força, Destreza ou Constituição, à sua escolha. Esse aumento não concede PV ou PM adicionais.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez do efeito normal, o alvo recebe +4 nos três atributos físicos. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Em vez do efeito normal, o alvo recebe +8 no atributo escolhido. Requer 4º círculo.",
      },
      {
        cost: "+12 PM",
        description:
          "Em vez do efeito normal, o alvo recebe +8 nos três atributos físicos. Requer 5º círculo.",
      },
    ],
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
        description: "Aumenta em 2d6 o dano de frio e em 2d6 o dano de corte.",
      },
      {
        cost: "+4 PM",
        description:
          "Muda a área para cilindro com 6 metros de raio e 6 metros de altura e a duração para sustentada. Em vez do efeito normal, cria uma tempestade de granizo que causa 3d6 de dano de impacto e 3d6 de dano de frio a todas as criaturas na área, sem teste de resistência. A tempestade fornece camuflagem leve e deixa o piso escorregadio, que conta como terreno difícil e exige testes de Acrobacia para manter o equilíbrio. Requer 4º círculo.",
      },
    ],
  },
  "enxame-de-pestes": {
    execution: "completa",
    range: "médio",
    summary:
      "Conjura um enxame de pequenas criaturas que causa dano às criaturas em seu espaço.",
    effect: "1 enxame Médio, ocupando um quadrado de 1,5 m",
    target: null,
    duration: "sustentada",
    resistance: "Fortitude reduz à metade",
    description:
      "Conjura um enxame de criaturas à sua escolha, como besouros, gafanhotos, ratos, morcegos ou serpentes. O enxame pode atravessar espaços ocupados por outras criaturas e não impede que elas entrem em seu espaço. No fim de cada um de seus turnos, causa 2d12 de dano de corte a qualquer criatura em seu espaço. Você pode gastar uma ação de movimento para deslocá-lo 12 metros.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano em 1d12.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda a resistência para Reflexos reduz à metade e o enxame para criaturas maiores, como gatos, guaxinins, compsognatos ou kobolds. Ele causa 3d12 de dano do tipo corte, impacto ou perfuração, à sua escolha.",
      },
      {
        cost: "+5 PM",
        description:
          "Aumenta em um o número de enxames. Eles não podem ocupar o mesmo espaço. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda a resistência para Reflexos reduz à metade e o enxame para criaturas elementais. Ele causa 5d12 de dano de ácido, eletricidade, fogo ou frio, à sua escolha. Requer 4º círculo.",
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
  "esculpir-sons": {
    execution: "padrão",
    range: "médio",
    summary:
      "Altera os sons emitidos pelo alvo, podendo omiti-los ou modificar suas características.",
    target: "1 criatura ou objeto",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "Altera os sons emitidos pelo alvo. A magia não cria sons novos, mas pode omiti-los, como silenciar uma carroça, ou transformá-los, como mudar uma voz para soar como o canto de um pássaro. Você não pode criar sons que não conhece nem fazer uma criatura falar em um idioma que desconhece. Depois de escolhida, a alteração não pode ser modificada. Se a voz de um conjurador for alterada drasticamente, ele não poderá lançar magias.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em um o número de alvos. Todas as criaturas e objetos devem ser afetados da mesma forma.",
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
  "infligir-ferimentos": {
    execution: "padrão",
    range: "toque",
    summary:
      "Canaliza energia negativa para causar dano de trevas ou curar mortos-vivos.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude reduz à metade",
    description:
      "Canaliza energia negativa contra o alvo, causando 2d8+2 de dano de trevas. Se o alvo for um morto-vivo, em vez disso recupera 2d8+2 PV. Infligir Ferimentos anula Curar Ferimentos.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do efeito normal, deixa o alvo fraco pela cena; passar na resistência evita a condição.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em 1d8+1.",
      },
      {
        cost: "+2 PM",
        description:
          "Remove a resistência. Como parte da execução, você pode fazer um ataque corpo a corpo contra o alvo; se acertar, causa o dano do ataque e o efeito da magia.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas.",
      },
    ],
  },
  "globo-da-verdade-de-gwen": {
    execution: "padrão",
    range: "curto",
    summary:
      "Cria um globo intangível que exibe uma cena vista anteriormente por uma criatura.",
    effect: "1 globo",
    target: null,
    duration: "cena",
    resistance: "Vontade anula quando a memória é de outra criatura",
    description:
      "Cria um globo flutuante e intangível de 50 cm de diâmetro. Ele mostra uma cena vista até uma semana antes por você ou por uma criatura que você toque ao conjurar a magia, permitindo que outras pessoas a vejam. Se a memória for de outra criatura, ela pode fazer Vontade para anular.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "O globo pode mostrar uma cena vista até um mês antes.",
      },
      {
        cost: "+2 PM",
        description: "O globo pode mostrar uma cena vista até um ano antes.",
      },
      {
        cost: "+2 PM",
        description:
          "Ao conjurar, você pode tocar um cadáver; o globo mostra a última cena vista por essa criatura.",
      },
      {
        cost: "+4 PM",
        description:
          "Muda o alcance para longo e cria dez globos, todos exibindo a mesma cena.",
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
  invisibilidade: {
    execution: "livre",
    range: "pessoal",
    summary: "Torna o alvo invisível, dificultando sua localização e ataques.",
    target: "você",
    duration: "1 rodada",
    resistance: null,
    description:
      "O alvo e seu equipamento ficam invisíveis, recebendo camuflagem total e +10 em Furtividade contra testes baseados em ouvir. Criaturas que não possam percebê-lo ficam desprevenidas contra seus ataques. A magia termina se o alvo realizar uma ação hostil contra uma criatura; ações contra objetos livres não a encerram. Objetos soltos pelo alvo ficam visíveis, enquanto objetos apanhados por ele também se tornam invisíveis. Partes de itens que ultrapassem seu alcance corpo a corpo natural permanecem visíveis, e uma fonte de luz nunca fica invisível.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a execução para padrão, o alcance para toque e o alvo para uma criatura ou objeto Grande ou menor.",
      },
      {
        cost: "+3 PM",
        description: "Muda a duração para cena. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda a duração para sustentada e cria uma esfera de invisibilidade: o alvo e criaturas a até 3 metros dele ficam invisíveis. A esfera acompanha o alvo; criaturas ainda ficam visíveis quando realizam ações hostis, e qualquer coisa que saia dela torna-se visível. Não pode ser combinado com outros aprimoramentos. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda a execução para padrão, o alcance para toque e o alvo para uma criatura. A magia não termina se o alvo realizar uma ação hostil. Requer 4º círculo.",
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
  "ligacao-telepatica": {
    execution: "padrão",
    range: "toque",
    summary:
      "Cria um elo mental que permite comunicação telepática entre os alvos.",
    target: "2 criaturas voluntárias com Inteligência 3 ou maior",
    duration: "1 dia",
    resistance: null,
    description:
      "Cria um elo mental entre duas criaturas voluntárias com Inteligência 3 ou maior; você pode ser uma delas. As criaturas podem se comunicar independentemente do idioma ou da distância, mas não se estiverem em mundos diferentes.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para uma criatura. Em vez do efeito normal, cria um elo que permite a você ver e ouvir pelos sentidos da criatura, desde que gaste uma ação de movimento. Uma criatura involuntária pode fazer um teste de Vontade para suprimir a magia por uma hora. Requer 3º círculo.",
      },
    ],
  },
  perdicao: {
    execution: "padrão",
    range: "curto",
    summary: "Amaldiçoa os alvos, reduzindo sua precisão e o dano causado.",
    target: "criaturas escolhidas",
    duration: "cena",
    resistance: null,
    description:
      "Amaldiçoa os alvos, que sofrem –1 nos testes de ataque e nas rolagens de dano. Perdição anula Bênção.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em –1 as penalidades nos testes de ataque e nas rolagens de dano. A penalidade máxima é limitada pelo círculo máximo de magia que você pode lançar.",
      },
    ],
  },
  "primor-atletico": {
    execution: "padrão",
    range: "toque",
    summary:
      "Aprimora os limites físicos do alvo, aumentando deslocamento e capacidade atlética.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Modifica os limites físicos do alvo, que recebe +9 metros de deslocamento e +10 em Atletismo.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, concede +20 em testes de Atletismo para saltar, totalizando +30.",
      },
      {
        cost: "+1 PM",
        description:
          "Além do normal, permite escalar paredes e tetos sem testes de Atletismo. Para isso, o alvo precisa estar com as mãos livres, mas pode usar uma única mão se ficar parado no lugar. O alvo não fica desprevenido enquanto escala.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda a execução para movimento, o alcance para pessoal, o alvo para você e a duração para instantânea. Você salta até uma criatura em alcance curto e pousa adjacente a ela. Se fizer um ataque corpo a corpo contra ela neste turno, recebe os benefícios e penalidades de uma investida e causa um dado extra de dano com a arma.",
      },
      {
        cost: "+3 PM",
        description:
          "Além do normal, ao fazer testes de perícias baseadas em Força, Destreza ou Constituição, o alvo rola dois dados e escolhe o melhor. Não afeta testes de ataque ou resistência. Requer 2º círculo.",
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
        cost: "+5 PM",
        description: "Muda a duração para um dia.",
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
  nevoa: {
    execution: "padrão",
    range: "curto",
    summary: "Cria uma nuvem espessa que obscurece a visão.",
    effect: "nuvem com 6 m de raio e 6 m de altura",
    target: null,
    duration: "cena",
    resistance: null,
    description:
      "Uma névoa espessa surge em um ponto escolhido e obscurece a visão. Criaturas a até 1,5 metro têm camuflagem leve; a partir de 3 metros, têm camuflagem total. Um vento forte dispersa a névoa em quatro rodadas e um vendaval em uma rodada. A magia não funciona sob a água.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A magia também funciona sob a água, criando uma nuvem de tinta.",
      },
      {
        cost: "+2 PM",
        description:
          "Você pode escolher criaturas no alcance ao conjurar; elas enxergam através da névoa. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "A nuvem tem um cheiro horrível. No início de seus turnos, criaturas dentro dela e criaturas com faro em alcance curto devem fazer Fortitude; se falharem, ficam enjoadas por uma rodada.",
      },
      {
        cost: "+2 PM",
        description:
          "A nuvem fica esverdeada e cáustica. No início de seus turnos, criaturas dentro dela sofrem 2d4 de dano de ácido.",
      },
      {
        cost: "+3 PM",
        description: "Aumenta em 2d4 o dano de ácido da nuvem cáustica.",
      },
      {
        cost: "+5 PM",
        description:
          "A nuvem fica espessa, quase sólida. Criaturas dentro dela têm deslocamento reduzido para 3 metros e sofrem –2 nos testes de ataque e nas rolagens de dano.",
      },
    ],
  },
  sono: {
    execution: "padrão",
    range: "curto",
    summary: "Um cansaço místico faz o alvo adormecer ou ficar exausto.",
    target: "1 humanoide",
    duration: "cena",
    resistance: "Vontade parcial",
    description:
      "Um cansaço místico recai sobre o alvo. Se falhar na resistência, fica inconsciente e caído; se estiver em combate ou outra situação perigosa, em vez disso fica exausto por uma rodada e depois fatigado. Se passar, fica fatigado por 1d4 rodadas.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Alvos que falharem na resistência ficam exaustos por 1d4+1 rodadas, em vez de apenas uma rodada.",
      },
      {
        cost: "+2 PM",
        description: "Muda o alvo para uma criatura.",
      },
      {
        cost: "+5 PM",
        description:
          "Afeta todos os alvos válidos à sua escolha dentro do alcance.",
      },
    ],
  },
  "vitalidade-fantasma": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Suga energia vital do ambiente e concede pontos de vida temporários.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Você suga energia vital da terra e recebe 2d8 PV temporários. Esses pontos de vida temporários desaparecem ao final da cena.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1d8 os PV temporários recebidos. Caso a magia cause dano, em vez disso, aumenta o dano causado em +1d8.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para área: esfera com 6 m de raio centrada em você e a resistência para Fortitude reduz à metade. Em vez do normal, você suga energia das criaturas vivas na área, causando 1d8 pontos de dano de trevas e recebendo PV temporários iguais ao dano total causado. Os PV temporários desaparecem ao final da cena. Requer 2º círculo.",
      },
    ],
  },
  "leque-cromatico": {
    execution: "padrão",
    range: "pessoal",
    summary: "Um cone de luzes brilhantes atordoa e ofusca criaturas na área.",
    area: "cone de 4,5 m",
    target: null,
    duration: "instantânea; ofuscamento pela cena",
    resistance: "Vontade parcial",
    description:
      "Um cone de luzes brilhantes surge de suas mãos, deixando os animais e humanoides na área atordoados por 1 rodada e ofuscados pela cena. Caso passem na resistência, não ficam atordoados e não podem mais ser atordoados por esta magia até o fim da cena. Esta magia não afeta criaturas cegas.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Além do normal, as criaturas afetadas ficam vulneráveis pela cena.",
      },
      {
        cost: "+2 PM",
        description:
          "Também afeta espíritos e monstros na área. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Também afeta construtos, espíritos, monstros e mortos-vivos na área. Requer 3º círculo.",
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
  "manto-de-sombras": {
    execution: "padrão",
    range: "pessoal",
    summary: "Transforma o conjurador em uma forma fantasmagórica incorpórea.",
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
  purificacao: {
    execution: "padrão",
    range: "toque",
    summary: "Remove uma condição prejudicial do alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: null,
    description:
      "Purifica a criatura tocada, removendo uma condição entre abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo ou surdo.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Também recupera todos os PV perdidos por veneno.",
      },
      {
        cost: "+2 PM",
        description: "Em vez de uma, remove todas as condições listadas.",
      },
      {
        cost: "+3 PM",
        description:
          "Também permite que o alvo solte qualquer item amaldiçoado que esteja segurando, mas não remove a maldição do item.",
      },
    ],
  },
  "raio-do-enfraquecimento": {
    execution: "padrão",
    range: "curto",
    summary:
      "Um raio púrpura drena as forças do alvo, deixando-o fatigado ou vulnerável.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Fortitude parcial",
    description:
      "Você dispara um raio púrpura que drena as forças do alvo. Se falhar na resistência, fica fatigado; se passar, fica vulnerável. Como efeitos mágicos não se acumulam, lançar esta magia duas vezes contra o mesmo alvo não o deixa exausto.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alcance para toque e a resistência para Fortitude anula. Em vez do normal, sua mão emana um brilho púrpura e, ao tocar o alvo, ele fica fatigado.",
      },
      {
        cost: "+2 PM",
        description:
          "Se falhar na resistência, o alvo fica exausto; se passar, fica fatigado. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Como o aprimoramento anterior, mas muda o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
    ],
  },
  orientacao: {
    execution: "padrão",
    range: "curto",
    summary:
      "Guia o alvo, permitindo que escolha o melhor entre dois resultados em um teste de perícia.",
    target: "1 criatura",
    duration: "1 rodada",
    resistance: null,
    description:
      "No próximo teste de perícia, o alvo rola dois dados e usa o melhor resultado.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda a duração para cena. Em vez do efeito normal, escolha um atributo; sempre que o alvo fizer um teste de perícia baseado nele, rola dois dados e usa o melhor. Não se aplica a testes de ataque ou resistência. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Como o aprimoramento anterior, mas escolha entre os três atributos físicos ou os três atributos mentais. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
    ],
  },
  "raio-solar": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Uma rajada de energia positiva percorre uma linha, causando dano de luz e ofuscando criaturas.",
    area: "linha de 30 m",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade e evita ofuscamento",
    description:
      "Você canaliza uma poderosa rajada de energia positiva que ilumina o campo de batalha. Criaturas na linha sofrem 4d8 de dano de luz (ou 4d12 se forem mortos-vivos) e ficam ofuscadas por uma rodada. Se passarem em Reflexos, sofrem metade do dano e não ficam ofuscadas.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda a duração para cena e remove a resistência. Em vez do normal, cria um facho de luz que ilumina a área; uma vez por rodada, você pode mudar sua direção como ação livre.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o dano ou a cura em 1d8, ou em 1d12 contra mortos-vivos.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez do normal, criaturas vivas escolhidas na área recuperam 4d8 PV; as demais sofrem o dano normal.",
      },
      {
        cost: "+3 PM",
        description:
          "Criaturas que falharem na resistência ficam cegas por 1d4 rodadas.",
      },
    ],
  },
  relampago: {
    execution: "padrão",
    range: "médio",
    summary:
      "Dispara um raio elétrico em linha reta, causando dano de eletricidade.",
    area: "linha de 30 m",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "Você dispara um poderoso raio que causa 6d6 de dano de eletricidade em todas as criaturas e objetos livres na área.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano em 2d6.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda a área para alvo (criaturas escolhidas). Em vez do normal, você dispara vários relâmpagos, um para cada alvo, causando 6d6 de dano de eletricidade. Requer 3º círculo.",
      },
    ],
  },
  "mente-divina": {
    execution: "padrão",
    range: "toque",
    summary:
      "Fortalece a mente do alvo, aumentando um ou mais atributos mentais.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Fortalece a mente do alvo, que recebe +2 em Inteligência, Sabedoria ou Carisma, à sua escolha. Esse aumento não concede PV, PM ou perícias adicionais.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez do normal, o alvo recebe +4 nos três atributos mentais. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Em vez do normal, o alvo recebe +8 no atributo escolhido. Requer 4º círculo.",
      },
      {
        cost: "+12 PM",
        description:
          "Em vez do normal, o alvo recebe +8 nos três atributos mentais. Requer 5º círculo.",
      },
    ],
  },
  "suporte-ambiental": {
    execution: "padrão",
    range: "toque",
    summary:
      "Protege o alvo contra condições ambientais extremas e permite respirar em ambientes incompatíveis.",
    target: "1 criatura",
    duration: "1 dia",
    resistance: null,
    description:
      "Facilita a sobrevivência em ambientes hostis. O alvo fica imune aos efeitos de calor e frio extremos, pode respirar na água se normalmente respira ar (ou vice-versa) e não sufoca em fumaça densa.",
    enhancements: [
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas.",
      },
    ],
  },
  "voz-divina": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Permite conversar com criaturas de qualquer raça ou tipo, mesmo sem idioma em comum.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Você pode conversar com criaturas de qualquer raça e tipo — animais, construtos, espíritos, humanoides, monstros ou mortos-vivos. Pode fazer perguntas e entende as respostas mesmo sem idioma em comum ou se a criatura não for capaz de falar, respeitando os limites de sua Inteligência. A atitude da criatura não muda, mas você pode usar Diplomacia para tentar alterá-la.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Você concede vida temporária a um cadáver, suficiente para que responda a perguntas. O conhecimento é limitado ao que a criatura tinha em vida e as respostas são curtas e enigmáticas. Um corpo só pode ser alvo uma vez e a magia não funciona se a cabeça tiver sido destruída.",
      },
      {
        cost: "+1 PM",
        description:
          "Você também pode conversar com plantas, inclusive monstruosas, e rochas. Elas têm percepção limitada dos arredores e normalmente fornecem respostas simples.",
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
  refugio: {
    execution: "completa",
    range: "curto",
    summary:
      "Cria um domo imóvel que protege contra condições ambientais e permite descanso.",
    effect: "domo com 6 m de raio",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "Cria um domo imóvel, quase opaco por fora e transparente por dentro. Ele protege contra calor, frio e forças pequenas, como neve e vento comuns, mas não contra efeitos capazes de causar dano, como flechas ou Bola de Fogo. Por ser quase opaco, criaturas dentro dele têm camuflagem total contra ataques vindos de fora. Criaturas podem entrar e sair livremente. Descansar dentro do domo permite recuperação normal de PV e PM.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Envolve os limites do domo com fumaça escura e espessa. Criaturas de fora não conseguem enxergar nem ouvir o que acontece dentro; criaturas de dentro enxergam e ouvem normalmente o exterior. A fumaça também bloqueia magias de adivinhação.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez do domo, cria uma cabana que comporta até dez criaturas Médias. Descansar nela concede recuperação confortável, recuperando PV e PM iguais ao dobro do nível. Para todos os efeitos, é uma cabana normal, com paredes de madeira, telhado, uma porta, duas janelas e mobília (camas, uma mesa com bancos e uma lareira). A porta e as janelas têm 15 PV, RD 5 e são protegidas por um efeito idêntico à magia Tranca Arcana. As paredes têm 200 PV e RD 5.",
      },
      {
        cost: "+3 PM",
        description:
          "Em vez do normal, cria um espaço extradimensional semelhante a uma caverna vazia e escura, capaz de abrigar até dez criaturas Médias. A entrada deve ser desenhada em um objeto fixo, como uma pedra ou árvore. Efeitos do mundo real não afetam o espaço e vice-versa; criaturas dentro dele podem observar o mundo real por uma abertura de 1 m centrada na entrada. Quando a magia termina, tudo que estiver dentro surge na área vazia mais próxima da entrada. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Em vez do normal, cria uma mansão extradimensional que comporta até cem criaturas Médias, com quartos luxuosos, comida, bebida e dez servos fantasmagóricos como na magia Servos Invisíveis. Descansar nela concede recuperação luxuosa, recuperando PV e PM iguais ao triplo do nível. A mansão tem uma única entrada, uma porta de luz que você pode tornar visível ou invisível como ação livre; apenas criaturas escolhidas por você podem passar. Requer 4º círculo.",
      },
    ],
  },
  santuario: {
    execution: "padrão",
    range: "toque",
    summary:
      "Protege o alvo contra ações hostis, impedindo que criaturas o ataquem livremente.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "Qualquer criatura que tente fazer uma ação hostil contra o alvo deve passar em Vontade. Se falhar, perde a ação e não pode tentar novamente enquanto a magia durar. Santuário não protege contra efeitos de área. O próprio alvo também não pode realizar ações hostis, incluindo forçar outras criaturas a atacá-lo, ou a magia é dissipada; pode, porém, usar habilidades e magias de cura e suporte.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Escolha um tipo entre animal, construto ou morto-vivo. Criaturas não inteligentes do tipo escolhido não percebem o alvo.",
      },
      {
        cost: "+9 PM",
        description:
          "Também protege o alvo contra efeitos de área. Uma criatura que tente atacar uma área que inclua o alvo deve fazer Vontade; se falhar, perde a ação e só pode tentar novamente se o alvo sair da área.",
      },
    ],
  },
  bencao: {
    execution: "padrão",
    range: "curto",
    summary: "Abençoa aliados, aumentando seus ataques e danos.",
    target: "aliados",
    duration: "cena",
    resistance: null,
    description:
      "Abençoa seus aliados, que recebem +1 nos testes de ataque e nas rolagens de dano. Bênção anula Perdição.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para um cadáver e a duração para uma semana. O cadáver não se decompõe nem pode ser transformado em morto-vivo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1 os bônus nos testes de ataque e nas rolagens de dano. O bônus máximo é limitado pelo círculo máximo de magia que você pode lançar.",
      },
    ],
  },
  aviso: {
    execution: "movimento",
    range: "longo",
    summary:
      "Envia um aviso telepático ao alvo, com alerta, mensagem ou indicação de localização.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: null,
    description:
      "Envia um aviso telepático a uma criatura, mesmo que você não possa vê-la ou não tenha linha de efeito. Escolha um modo: Alerta, que concede +5 no próximo teste de Iniciativa e nos testes de Percepção até o fim da próxima cena; Mensagem, que transmite uma mensagem sua de até 25 palavras, desde que vocês compartilhem um idioma; ou Localização, que informa ao alvo onde você está naquele momento, sem atualizar a posição se você se mover.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o alcance em um fator de 10.",
      },
      {
        cost: "+1 PM",
        description:
          "Se escolher Mensagem, o alvo pode enviar uma resposta de até 25 palavras até o fim do próximo turno dele.",
      },
      {
        cost: "+2 PM",
        description:
          "Se escolher Localização, muda a duração para cena e o alvo continua sabendo onde você está mesmo que se mova.",
      },
      {
        cost: "+3 PM",
        description: "Aumenta em um o número de alvos.",
      },
    ],
  },
  "bola-de-fogo": {
    execution: "padrão",
    range: "médio",
    summary:
      "Uma esfera incandescente explode, causando dano de fogo em uma área.",
    area: "esfera com 6 m de raio",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "Cria uma poderosa explosão que causa 6d6 de dano de fogo a todas as criaturas e objetos livres na área.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano em 2d6.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a área para uma esfera flamejante de 1,5 metro de diâmetro e a duração para cena. Em vez do normal, cria uma esfera que causa 3d6 de dano a qualquer criatura no mesmo espaço. Você pode gastar uma ação de movimento para fazê-la voar 9 metros em qualquer direção. Ela é imune a dano, mas pode ser apagada com água. Uma criatura só pode sofrer dano da esfera uma vez por rodada.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda a duração para um dia ou até ser descarregada. Em vez do normal, cria uma pequena pedra flamejante que pode ser arremessada em alcance curto e detonada como reação, causando o dano da magia em uma esfera com 6 metros de raio.",
      },
    ],
  },
  "flecha-acida": {
    execution: "padrão",
    range: "médio",
    summary:
      "Dispara um projétil corrosivo que causa dano de ácido e pode corroer equipamentos.",
    target: "1 criatura ou objeto",
    duration: "instantânea; muco corrosivo persiste",
    resistance: "Reflexos parcial",
    description:
      "Dispara um projétil que causa 4d6 de dano de ácido. Se falhar em Reflexos, o alvo fica coberto por muco corrosivo e sofre mais 2d6 de dano de ácido no início dos dois próximos turnos. Contra um objeto que não esteja em posse de uma criatura, a magia causa dano dobrado e ignora a redução de dano do objeto.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, se o alvo coberto pelo muco estiver usando armadura ou escudo, o item é corroído e perde permanentemente 1 ponto do bônus na Defesa. O item pode ser consertado com Ofício.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em 1 o ponto de redução do bônus na Defesa do item corroído.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em 1d6 o dano inicial e o dano causado por rodada.",
      },
    ],
  },
  tranquilidade: {
    execution: "padrão",
    range: "curto",
    summary: "Emana serenidade, acalmando o alvo e impedindo ações agressivas.",
    target: "1 animal ou humanoide",
    duration: "cena",
    resistance: "Vontade parcial",
    description:
      "Você emana ondas de serenidade. Se falhar na resistência, o alvo tem sua atitude alterada para indiferente e não pode atacar nem realizar ações agressivas. Se passar, sofre –2 nos testes de ataque. Qualquer ação hostil contra o alvo ou seus aliados dissipa a magia e faz o alvo retornar à atitude anterior, ou pior, conforme o mestre.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Muda o alvo para uma criatura.",
      },
      {
        cost: "+1 PM",
        description: "Aumenta em um o número de alvos.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para médio e o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
    ],
  },
  "vestimenta-da-fe": {
    execution: "padrão",
    range: "toque",
    summary:
      "Fortalece uma armadura, escudo ou vestuário, aumentando a Defesa.",
    target: "1 armadura, escudo ou vestuário",
    duration: "1 dia",
    resistance: null,
    description:
      "Fortalece o item tocado. Uma armadura ou escudo recebe +2 no bônus de Defesa; um vestuário passa a fornecer +2 na Defesa, sem se acumular com o bônus de uma armadura. Os efeitos desta magia contam como bônus de encanto.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "O objeto também concede o mesmo bônus nos testes de resistência. Requer 3º círculo.",
      },
      {
        cost: "+4 PM",
        description: "Aumenta em +1 o bônus concedido.",
      },
      {
        cost: "+7 PM",
        description:
          "O objeto também concede redução de dano 5. Requer 4º círculo.",
      },
    ],
  },
  "detectar-ameacas": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Detecta criaturas hostis e armadilhas que entram na área e alerta sobre sua origem e posição.",
    area: "esfera com 18 m de raio",
    target: null,
    duration: "cena ou até ser descarregada",
    resistance: null,
    description:
      "Você recebe uma intuição aguçada sobre perigos que podem estar à sua volta. Quando uma criatura hostil ou armadilha entra na área do efeito, você tem uma sensação de perigo e faz um teste de Percepção com a CD determinada pelo mestre de acordo com a situação. Se passar, sabe a origem (uma criatura ou armadilha), direção e distância do perigo. Se falhar, sabe apenas que o perigo existe.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Também revela a raça ou espécie e o poder da criatura detectada, indicado pela intensidade de sua aura: tênue para criaturas de 1º a 6º nível ou ND, moderada de 7º a 12º, poderosa de 13º a 20º e avassaladora acima do 20º.",
      },
      {
        cost: "+2 PM",
        description:
          "Além do normal, você não fica surpreso, nem desprevenido contra perigos detectados com sucesso e recebe +5 em testes de resistência contra armadilhas. Requer 2º círculo.",
      },
    ],
  },
  "visao-mistica": {
    execution: "padrão",
    range: "pessoal",
    summary: "Permite enxergar e identificar auras mágicas.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Seus olhos brilham com uma luz azul e passam a enxergar auras mágicas. Você detecta todas as auras mágicas em alcance médio e recebe informações sobre elas sem gastar ações. Além disso, pode gastar uma ação de movimento para descobrir se uma criatura que possa perceber em alcance médio é capaz de lançar magias e qual é a aura gerada pelas magias de círculo mais alto que ela pode lançar.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Concede visão no escuro.",
      },
      {
        cost: "+2 PM",
        description: "Muda a duração para um dia.",
      },
      {
        cost: "+2 PM",
        description:
          "Também permite enxergar objetos e criaturas invisíveis, que aparecem como formas translúcidas.",
      },
    ],
  },
  velocidade: {
    execution: "padrão",
    range: "curto",
    summary:
      "Acelera o alvo, permitindo realizar uma ação adicional por turno.",
    target: "1 criatura",
    duration: "sustentada",
    resistance: null,
    description:
      "O alvo pode realizar uma ação padrão ou de movimento adicional por turno. Essa ação adicional não pode ser usada para lançar magias ou ativar engenhocas.",
    enhancements: [
      {
        cost: "+0 PM",
        description:
          "Muda a duração para cena. A ação adicional só pode ser de movimento. Uma criatura só pode receber uma ação adicional por turno por meio desta magia.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alvo para criaturas escolhidas no alcance. Requer 4º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda o alcance para pessoal e o alvo para você. Além do corpo, sua mente é acelerada e a ação adicional pode ser usada para lançar magias e ativar engenhocas. Requer 4º círculo.",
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
  "runa-de-protecao": {
    execution: "1 hora",
    range: "toque",
    summary:
      "Inscreve uma runa que explode quando uma criatura entra na área protegida.",
    area: "esfera com 6 m de raio",
    target: "1 passagem ou objeto",
    duration: "permanente até ser descarregada",
    resistance: "varia conforme o efeito",
    specialCosts:
      "Pó de diamante no valor de T$ 200, usado para desenhar a runa.",
    description:
      "Você escreve uma runa pessoal em uma superfície fixa, como parede ou chão, protegendo uma área de 6 metros de raio. Quando uma criatura entra na área, a runa explode e causa 6d6 de dano a todos os alvos a até 6 metros. A criatura que ativou a runa não tem direito a teste de resistência; as demais podem fazer Reflexos para reduzir o dano à metade. Ao conjurar, escolha ácido, eletricidade, fogo, frio, luz ou trevas e determine condições específicas para ativar a runa, como a presença de goblins ou mortos-vivos. Você também pode definir uma palavra mágica que impeça sua ativação. Uma criatura pode encontrar a runa com um teste de Investigação e desarmá-la com um teste de Ladinagem (CD da magia).",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o dano em +2d6.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para pessoal e o alvo para você. Em vez do normal, escolha uma magia de 1º círculo que conheça e possa lançar, com execução de uma ação padrão ou menor. Você inscreve a runa em seu corpo e define uma condição de ativação; quando ela ocorrer, pode ativar a runa e lançar a magia escolhida como reação.",
      },
      {
        cost: "+3 PM",
        description:
          "Como o aprimoramento anterior, mas permite escolher magias de 2º círculo. Requer 3º círculo.",
      },
    ],
  },
  mapear: {
    execution: "padrão",
    range: "toque",
    summary:
      "Desenha um mapa da região em uma superfície plana ou revela a rota mais direta para entrar ou sair de um lugar.",
    target: "1 superfície ou objeto plano; com aprimoramento, 1 criatura",
    duration: "cena; com aprimoramento, 1 hora",
    resistance: null,
    description:
      "Uma fagulha percorre a superfície afetada, queimando-a enquanto desenha um mapa da região onde você está. A área representada tem até 10 km de lado. Se conhecer o lugar, o mapa será completo; caso contrário, mostrará um esboço geral, um ponto de referência e um local de interesse, definidos pelo mestre. Se você estiver em uma construção, o mapa mostra o andar em que se encontra. ",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para 1 criatura e a duração para 1 hora. A criatura tocada descobre o caminho mais direto para entrar ou sair de um lugar. A magia não revela a localização de criaturas ou objetos. Se o caminho exigir mais de uma hora, o conhecimento se perde.",
      },
    ],
  },
  silencio: {
    execution: "padrão",
    range: "médio",
    summary: "Cria uma área onde nenhum som é produzido ou pode ser ouvido.",
    area: "esfera com 6 m de raio",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Um silêncio sepulcral recai sobre a área e nenhum som é produzido nela. Todas as criaturas dentro dela ficam surdas. Como lançar magias exige palavras mágicas, normalmente nenhuma magia pode ser lançada dentro da área.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a área para alvo de um objeto. Em vez do normal, o objeto emana uma área de silêncio com 3 metros de raio. Se o objeto estiver com uma criatura involuntária, ela pode fazer Vontade para anular.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a duração para cena. Em vez do normal, nenhum som pode deixar a área, mas criaturas dentro dela podem falar, ouvir e lançar magias com palavras mágicas normalmente.",
      },
    ],
  },
  "servos-invisiveis": {
    execution: "padrão",
    range: "longo",
    summary:
      "Conjura servos invisíveis que realizam tarefas simples sob suas ordens.",
    effect: "até 3 servos invisíveis",
    target: null,
    duration: "cena",
    resistance: null,
    description:
      "Cria até três servos invisíveis e silenciosos, capazes de realizar tarefas simples, como apanhar lenha, colher frutos, varrer o chão ou alimentar um cavalo. Podem manter arrumada uma mansão ou pequena torre e preparar um acampamento. Também podem ajudar em tarefas mais complexas, como pesquisas ou preparação de poções, mas isso consome sua energia mágica. Você pode sacrificar um servo para receber +2 em um teste de perícia (exceto ataque ou resistência); esse bônus não é cumulativo. Os servos não são criaturas reais, não podem lutar nem resistir a dano ou efeitos e falham automaticamente em testes de resistência e opostos.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em um o número de servos conjurados.",
      },
      {
        cost: "+3 PM",
        description:
          "Você pode comandar os servos a realizar uma única tarefa em seu lugar. Em termos de jogo, eles passam automaticamente em um teste de perícia com CD máxima igual ao seu nível, +2 para cada servo conjurado. O tempo necessário para realizar a tarefa é o tempo normal de uso da perícia. Requer 3º círculo.",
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
  teia: {
    execution: "padrão",
    range: "curto",
    summary:
      "Cria camadas de fibras pegajosas que enredam criaturas e dificultam o deslocamento.",
    area: "cubo com 6 m de lado",
    target: null,
    duration: "cena",
    resistance: "Reflexos anula",
    description:
      "Cria várias camadas de fibras entrelaçadas e pegajosas na área. Criaturas que falharem na resistência ficam enredadas e podem se libertar com uma ação padrão e um teste de Acrobacia ou Atletismo. A área ocupada é terreno difícil. A teia é inflamável: ataques que causem dano de fogo destroem as partes atingidas, libertando as criaturas enredadas, mas deixando-as em chamas.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, criaturas que falharem na resistência também ficam imóveis.",
      },
      {
        cost: "+2 PM",
        description:
          "No início de seus turnos, a magia afeta novamente qualquer criatura na área, exigindo um novo teste de Reflexos. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta a área em um cubo de 1,5 m.",
      },
    ],
  },
  "tranca-arcana": {
    execution: "padrão",
    range: "toque",
    summary:
      "Tranca magicamente uma porta ou objeto que possa ser aberto ou fechado.",
    target: "1 objeto Grande ou menor",
    duration: "permanente",
    resistance: null,
    specialCosts: "Chave de bronze no valor de T$ 25.",
    description:
      "Tranca magicamente uma porta ou outro objeto que possa ser aberto ou fechado, como baú ou caixa, aumentando em +10 a CD dos testes de Força ou Ladinagem para abri-lo. Você pode abrir livremente sua própria tranca.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alcance para curto. Em vez do normal, permite abrir ou fechar um objeto Grande ou menor, como porta ou baú, mas não afeta objetos trancados.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para curto e a duração para instantânea. Em vez do normal, abre portas, baús e janelas trancados, presos, barrados ou protegidos por Tranca Arcana à sua escolha; também afrouxa grilhões e solta correntes.",
      },
      {
        cost: "+5 PM",
        description: "Aumenta em +5 a CD para abrir o objeto.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para um objeto de qualquer tamanho, podendo afetar até os portões de um castelo. Requer 3º círculo.",
      },
    ],
  },
  "seta-infalivel-de-talude": {
    execution: "padrão",
    range: "médio",
    summary:
      "Dispara duas setas de energia que atingem automaticamente os alvos escolhidos.",
    target: "criaturas escolhidas",
    duration: "instantânea",
    resistance: null,
    description:
      "Duas setas de energia atingem automaticamente os alvos escolhidos, causando 1d4+1 pontos de dano de essência cada. As setas podem ser divididas entre criaturas diferentes ou concentradas em um único alvo. Um bônus adicional no dano de magias é aplicado a apenas uma das setas.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Substitui as setas por lanças de energia que surgem no alto e caem sobre os alvos, causando 1d8+1 pontos de dano de essência cada. Requer 2º círculo.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta para três o número de setas ou lanças.",
      },
      {
        cost: "+4 PM",
        description:
          "Aumenta para cinco o número de setas ou lanças. Requer 2º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Aumenta para dez o número de setas ou lanças. Requer 4º círculo.",
      },
    ],
  },
  "marca-da-obediencia": {
    execution: "padrão",
    range: "toque",
    summary: "Grava uma marca mística no alvo e o obriga a cumprir uma ordem.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "Ao tocar o alvo, você grava uma marca mística em seu corpo e profere uma ordem. O alvo pode receber instruções como não atacar você ou seus aliados, seguir você ou não sair de determinado local. Ele precisa gastar suas ações para cumprir a ordem, mas não pode ser obrigado a realizar ações suicidas nem tarefas impossíveis. A cada rodada, pode fazer um teste de Vontade; se passar, a magia termina.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Muda a duração para um dia. Se o alvo não estiver em combate, pode fazer o teste de Vontade apenas uma vez por hora. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Sempre que o alvo fizer o teste de Vontade e falhar, a marca causa 3d6 pontos de dano psíquico. Requer 3º círculo.",
      },
    ],
  },
  metamorfose: {
    execution: "padrão",
    range: "pessoal",
    summary: "Transforma sua aparência, forma e equipamento em outra criatura.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Você assume a aparência e a forma de qualquer criatura existente ou imaginada, incluindo seu equipamento, e recebe +20 em Enganação para disfarces. Características que não sejam expressamente alteradas permanecem iguais. Em forma humanoide, pode ajustar o tipo de dano de suas armas e assumir uma categoria de tamanho acima ou abaixo da sua, aplicando os modificadores pertinentes. Em outras formas, pode escolher uma Forma Selvagem de druida; nessa condição, não pode atacar com armas, falar ou lançar magias, mas recebe as armas naturais e os benefícios da forma escolhida.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "A forma escolhida recebe uma habilidade sensorial entre faro, visão na penumbra e visão no escuro.",
      },
      {
        cost: "+3 PM",
        description:
          "A forma escolhida recebe percepção às cegas. Requer 3º círculo.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para toque, o alvo para uma criatura e adiciona resistência Vontade anula.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para médio, o alvo para uma criatura e a resistência para Vontade anula (alcance curto). Em vez do efeito normal, transforma o alvo em uma criatura ou objeto inofensivo. Ele não pode atacar, falar ou lançar magias, seu deslocamento passa a 3 m e sua Defesa a 10; as demais características não mudam. No início de cada turno, pode fazer um teste de Vontade para voltar à forma normal. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Se assumir uma forma não humanoide, permite escolher uma Forma Selvagem Aprimorada. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Se assumir uma forma não humanoide, permite escolher uma Forma Selvagem Superior. Requer 4º círculo.",
      },
      {
        cost: "+12 PM",
        description:
          "No início de cada turno, permite mudar novamente de forma como ação livre, fazendo novas escolhas. Requer 5º círculo.",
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
  "toque-chocante": {
    execution: "padrão",
    range: "toque",
    summary: "Arcos elétricos envolvem sua mão e causam dano de eletricidade.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude reduz à metade",
    description:
      "Sua mão é envolvida por arcos elétricos que causam 2d8+2 pontos de dano de eletricidade. Se o alvo usa armadura de metal ou carrega uma quantidade significativa de metal, a critério do mestre, sofre –5 no teste de resistência.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o dano em +1d8+1.",
      },
      {
        cost: "+2 PM",
        description:
          "Remove a resistência. Como parte da execução, você faz um ataque corpo a corpo contra o alvo; se acertar, causa o dano do ataque e da magia.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para pessoal e o alvo para uma esfera com 6 m de raio. Em vez de tocar o alvo, você dispara raios pelas pontas dos dedos que afetam todas as criaturas na área.",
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
  "toque-vampirico": {
    execution: "padrão",
    range: "toque",
    summary:
      "Um toque de energia sombria causa dano de trevas e restaura seus pontos de vida.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude reduz à metade",
    description:
      "Sua mão brilha com energia sombria, causando 6d6 pontos de dano de trevas. Você recupera pontos de vida iguais à metade do dano causado, caso cause dano.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Remove a resistência. Como parte da execução, você faz um ataque corpo a corpo contra o alvo; se acertar, causa o dano do ataque e da magia e recupera PV iguais à metade do dano causado pela magia.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +2d6.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para pessoal, o alvo para você e a duração para cena. Uma vez por rodada, você pode gastar uma ação padrão para tocar uma criatura e causar 3d6 pontos de dano, recuperando PV iguais à metade do dano causado. Requer 3º círculo.",
      },
    ],
  },
  "soco-de-arsenal": {
    execution: "padrão",
    range: "médio",
    summary: "Um golpe gestual causa dano de impacto e empurra o alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "O conjurador simula um soco e projeta a força do golpe contra uma criatura, causando 4d6 pontos de dano de impacto mais seu modificador de Força e empurrando o alvo 3 m. Uma resistência bem-sucedida reduz o dano à metade e impede o deslocamento.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para pessoal, o alvo para você, a duração para cena e remove a resistência. Em vez do efeito normal, seus ataques corpo a corpo podem atingir adversários a distância, aumentando seu alcance natural em 3 m.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +1d6.",
      },
      {
        cost: "+4 PM",
        description: "Aumenta o empurrão em 3 m.",
      },
      {
        cost: "+5 PM",
        description: "Muda o tipo de dano para essência.",
      },
    ],
  },
  "sombra-assassina": {
    execution: "padrão",
    range: "curto",
    summary:
      "Cria uma duplicata sombria do alvo que repete suas ações hostis contra ele.",
    target: "1 criatura",
    duration: "cena",
    resistance: "Vontade parcial",
    description:
      "A sombra do alvo ganha forma e passa a acompanhá-lo. Sempre que ele realiza uma ação hostil, a duplicata repete a mesma ação contra ele, usando as estatísticas e rolagens do próprio alvo. A sombra pode ser atacada e desaparece ao chegar a 0 PV. Se o alvo resistir, ela ainda reproduz a ação hostil daquela rodada, mas desaparece em seguida.",
    enhancements: [
      {
        cost: "+10 PM",
        description: "Muda o alvo para criaturas escolhidas na área.",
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
    ],
  },
  "sopro-das-uivantes": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Libera um cone de ar congelante que causa dano de frio e pode derrubar e empurrar criaturas.",
    area: "cone de 9 m",
    target: null,
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "Um sopro de ar gélido causa 4d6 pontos de dano de frio às criaturas na área. Criaturas Médias ou menores que falharem na resistência ficam caídas e são empurradas 6 m para longe do conjurador. Se o deslocamento for interrompido por uma parede ou outro obstáculo sólido, a criatura para e sofre +2d6 pontos de dano de impacto.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano de frio em +2d6.",
      },
    ],
  },
  "sussurros-insanos": {
    execution: "padrão",
    range: "curto",
    summary: "Confunde a mente do alvo com palavras desconexas.",
    target: "1 humanoide",
    duration: "cena",
    resistance: "Vontade anula",
    description:
      "O conjurador murmura palavras sem sentido que perturbam a mente do alvo, deixando-o confuso durante a duração da magia.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o número de alvos em +1.",
      },
      {
        cost: "+3 PM",
        description: "Muda o alvo para uma criatura.",
      },
      {
        cost: "+12 PM",
        description:
          "Muda o alvo para criaturas escolhidas. Requer 5º círculo.",
      },
    ],
  },
  "disfarce-ilusorio": {
    execution: "padrão",
    range: "pessoal",
    summary: "Altera a aparência do conjurador e de seu equipamento.",
    target: "você",
    duration: "cena",
    resistance: "Vontade desacredita",
    description:
      "A aparência do conjurador e de tudo que veste ou carrega é alterada, incluindo altura, peso, tom de pele, cor do cabelo e timbre de voz. A magia concede +10 em Enganação para disfarces, mas não concede habilidades de outra raça nem modifica o funcionamento real do equipamento disfarçado.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alcance para toque, o alvo para 1 criatura e a duração para uma semana. Em vez do normal, permite uma pequena alteração inofensiva e persistente na aparência do alvo, como deixar seu nariz vermelho ou fazer nascer uma flor em sua cabeça.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 objeto. Você pode, por exemplo, transformar pedaços de ferro em moedas de ouro. Você recebe +10 em testes de Enganação para falsificação.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto e o alvo para 1 criatura. Uma criatura involuntária pode anular o efeito com um teste de Vontade.",
      },
      {
        cost: "+2 PM",
        description:
          "A ilusão inclui odores e sensações. Isso muda o bônus em testes de Enganação para disfarce para +20.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas. Cada criatura pode ter uma aparência diferente. Criaturas involuntárias podem anular o efeito com um teste de Vontade. Requer 2º círculo.",
      },
    ],
  },
  localizacao: {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Indica a direção e a distância da criatura ou objeto escolhido dentro da área.",
    area: "esfera com 90 m de raio",
    target: null,
    duration: "cena",
    resistance: null,
    description:
      "Permite procurar uma criatura ou objeto, usando uma descrição ampla — como alguém de determinada raça ou algo feito de metal — ou específica, como uma pessoa ou objeto conhecido. A magia indica a direção e a distância do alvo mais próximo que corresponda à descrição, e você pode se movimentar para continuar procurando. Para buscar algo muito específico, precisa ter uma imagem precisa do objeto; se a imagem não corresponder à realidade, a magia falha, mas os PM são gastos. Uma fina camada de chumbo pode bloquear a magia.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda a área para alvo você. Em vez do normal, você sabe onde fica o norte e recebe +5 em testes de Sobrevivência para se orientar.",
      },
      {
        cost: "+5 PM",
        description:
          "Aumenta a área em um fator de 10: 90 m passam a 900 m, 900 m passam a 9 km e assim por diante.",
      },
    ],
  },
  "montaria-arcana": {
    execution: "padrão",
    range: "curto",
    summary: "Conjura um parceiro cavalo ou pônei de guerra veterano.",
    effect: "criatura conjurada",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "Convoca uma montaria mágica que atua como parceiro cavalo ou pônei de guerra veterano. Ela pode atravessar terreno difícil sem sofrer redução de deslocamento. O conjurador pode usar Misticismo no lugar de Cavalgar para todos os efeitos desta montaria, incluindo ser considerado treinado se for treinado em Misticismo.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Animais em alcance curto da montaria devem resistir; os que falharem ficam apavorados por 1d4 rodadas e depois abalados pela cena, enquanto os que resistirem ficam abalados pela cena.",
      },
      {
        cost: "+3 PM",
        description:
          "A duração torna-se permanente, mas a montaria passa a impor uma penalidade de –3 PM.",
      },
      {
        cost: "+3 PM",
        description:
          "Aumenta o tamanho da montaria em uma categoria e sua capacidade de transporte: pode levar duas criaturas se Enorme ou seis se Colossal. Apenas uma criatura a controla; as demais são transportadas.",
      },
      {
        cost: "+3 PM",
        description: "O parceiro passa a ser mestre. Requer 3º círculo.",
      },
    ],
  },
  "salto-dimensional": {
    execution: "padrão",
    range: "curto",
    summary: "Teletransporta o conjurador para outro ponto dentro do alcance.",
    target: "você",
    duration: "instantânea",
    resistance: null,
    description:
      "Transporta o conjurador para um local escolhido dentro do alcance. Não é necessário enxergar o destino nem ter linha de efeito até ele; basta imaginá-lo. Se o espaço escolhido estiver ocupado, o conjurador reaparece no espaço desocupado mais próximo. Uma vez transportadas, criaturas não podem agir até a rodada seguinte.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o alcance para médio.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alvo para você e uma criatura voluntária tocada. Este aprimoramento pode ser escolhido novamente para incluir mais criaturas, desde que todas sejam tocadas.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda a execução para reação. Em vez do normal, o conjurador salta para um espaço adjacente (1,5 m), recebendo +5 na Defesa e em testes de Reflexos contra um ataque ou efeito que esteja prestes a atingi-lo.",
      },
      {
        cost: "+3 PM",
        description: "Aumenta o alcance para longo.",
      },
    ],
  },
  "transmutar-objetos": {
    execution: "padrão",
    range: "toque",
    summary: "Transforma matéria-prima mundana em um objeto temporário.",
    target: "matéria-prima, como madeira, rochas ou ossos",
    duration: "cena",
    resistance: null,
    description:
      "Molda matéria-prima mundana para criar um objeto Pequeno ou menor, com preço máximo de T$ 25. O objeto retorna à matéria-prima ao fim da cena ou se for tocado por chumbo. Não permite criar consumíveis, itens alquímicos ou objetos de mecanismos complexos, como bestas e armas de fogo. A magia também anula Despedaçar.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alvo para um objeto mundano Minúsculo ou quantidade equivalente de material e a duração para instantânea. Em vez de criar um objeto, permite fazer pequenas alterações físicas, limpar, sujar, aquecer, esfriar, temperar ou reparar danos menores, recuperando 1 PV do objeto. Cada objeto só pode ser afetado por esse truque uma vez por dia.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para toque, o alvo para um construto e a duração para instantânea. Em vez do normal, cura 2d8 PV do alvo; você pode gastar 2 PM adicionais para aumentar a cura em +1d8.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o limite de tamanho do objeto em uma categoria.",
      },
      {
        cost: "+3 PM",
        description:
          "Aumenta o preço máximo do objeto criado em um fator de dez. Cada aumento adicional de fator dez custa mais 3 PM.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para um objeto mundano e a duração para instantânea. Em vez do normal, cura todos os PV do alvo, restaurando-o por completo. O efeito continua sujeito aos limites de tamanho e preço da magia original e não funciona se o objeto tiver sido completamente destruído. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Como o aprimoramento anterior, mas também afeta itens mágicos.",
      },
    ],
  },
  "resistencia-a-energia": {
    execution: "padrão",
    range: "toque",
    summary: "Concede redução de dano contra um tipo de energia escolhido.",
    target: "1 criatura",
    duration: "cena",
    resistance: null,
    description:
      "Ao lançar a magia, escolha ácido, eletricidade, fogo, frio, luz ou trevas. O alvo recebe redução de dano 10 contra o tipo escolhido.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta em 5 a redução de dano contra o tipo escolhido.",
      },
      {
        cost: "+2 PM",
        description: "Muda a duração para um dia. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para curto e o alvo para criaturas escolhidas. Requer 3º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o efeito para redução de dano contra todos os tipos de energia listados na magia. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda o efeito para imunidade a um tipo de energia listado na magia. Requer 4º círculo.",
      },
    ],
  },
  "ligacao-sombria": {
    execution: "padrão",
    range: "longo",
    summary:
      "Vincula o corpo do conjurador ao de uma criatura, compartilhando dano e condições.",
    target: "1 criatura",
    duration: "1 dia",
    resistance: "Fortitude anula",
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
  "cranio-voador-de-vladislav": {
    execution: "padrão",
    range: "médio",
    summary:
      "Dispara um crânio de energia negativa que causa dano de trevas e amedronta criaturas próximas.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "Um crânio envolto em energia negativa atinge o alvo, causando 4d8+4 de dano de trevas. O impacto produz um som horrendo: o alvo fica abalado e inimigos a até 3 m também podem ficar abalados; criaturas já abaladas ficam apavoradas por 1d4 rodadas. Passar em Fortitude reduz o dano à metade e evita a condição; as demais criaturas na área também têm direito ao teste de resistência para evitar a condição.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +1d8+1.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o número de alvos em +1.",
      },
    ],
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
  "desespero-esmagador": {
    execution: "padrão",
    range: "pessoal",
    summary: "Emite uma onda de tristeza que enfraquece e frustra humanoides.",
    area: "cone de 6 m",
    target: null,
    duration: "instantânea",
    resistance: "Vontade parcial",
    description:
      "Humanoides na área são acometidos por grande tristeza e ficam fracos e frustrados até o fim da cena (ou por uma rodada, se passarem no teste de resistência).",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o dano em +10.",
      },
      {
        cost: "+5 PM",
        description: "Afeta apenas criaturas escolhidas por você.",
      },
      {
        cost: "+2 PM",
        description:
          "Em vez do normal, as condições impostas são debilitado e ensurdecido.",
      },
      {
        cost: "+3 PM",
        description: "Em vez do normal, afeta qualquer tipo de criatura.",
      },
      {
        cost: "+3 PM",
        description:
          "Além do normal, criaturas que falharem na resistência ficam aos prantos (pasmas) por uma rodada. Uma mesma criatura só pode sofrer esse efeito uma vez por cena. Requer 3º círculo.",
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
        specialCosts: "Ritual de um dia e T$ 1.000 para preparar o santuário.",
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
    execution: "completa",
    range: "médio",
    summary:
      "Permite disparar bolas de fogo, relâmpagos ou uma descarga de energia mista.",
    effect: "bolas de fogo e relâmpagos",
    target: null,
    duration: "sustentada",
    resistance: "Reflexos reduz à metade",
    description:
      "Esta é uma magia poderosa, desenvolvida pelo metódico e impassível arquimago Reynard. Você invoca as energias elementais do fogo e do relâmpago, fazendo com que uma de suas mãos fique em chamas e a outra eletrificada. Pela duração da magia, pode usar uma ação de movimento para disparar uma bola de fogo que causa 6d6 pontos de dano de fogo numa esfera de 6 m de raio ou um relâmpago que causa 6d6 pontos de dano de eletricidade numa linha. Também pode, como uma ação padrão, usar as duas mãos num ataque de energia mista, causando 12d12 pontos de dano, metade de fogo e metade de eletricidade, numa esfera de 6 m de raio. Você precisa estar com as duas mãos livres para invocar o efeito misto; isso consome toda a energia da magia e a encerra imediatamente. Por se tratar de um ritual complexo, o tempo de execução não pode ser reduzido de nenhuma maneira.",
    enhancements: [
      {
        cost: "+3 PM",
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
      "Você dispara uma lâmina de ar em alta velocidade. Criaturas na área sofrem 8d8 pontos de dano de corte e ficam sangrando. Quem passar em Fortitude sofre metade do dano e evita a condição.",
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
  "assassino-fantasmagorico": {
    execution: "padrão",
    range: "longo",
    summary:
      "Cria uma aparição baseada no maior medo do alvo, que o persegue e ataca.",
    target: "1 criatura",
    duration: "cena ou até ser descarregada",
    resistance: "Vontade anula; Fortitude parcial",
    description:
      "Usando os medos subconscientes do alvo, você cria uma imagem daquilo que ele mais teme. Apenas a própria vítima pode ver o Assassino Fantasmagórico com nitidez; outras criaturas presentes (incluindo o conjurador) enxergam apenas um espectro sombrio. Quando você lança a magia, o espectro surge adjacente a você e a vítima faz um teste de Vontade. Se ela passar, percebe que o espectro é uma ilusão e a magia é dissipada. Se falhar, acredita na existência do espectro, que então flutua 18m por rodada em direção à vítima, sempre no fim do seu turno. Ele é incorpóreo e imune a magias (exceto magias que dissipam outras). Se o espectro terminar seu turno adjacente à vítima, ela deve fazer um teste de Fortitude. Se passar, sofre 6d6 pontos de dano de trevas (este dano não pode reduzir o alvo a menos de 0 PV e não o deixa sangrando). Se falhar, sofre um colapso, ficando imediatamente com –1 PV e sangrando. O espectro persegue o alvo implacavelmente. Ele desaparece se o alvo ficar inconsciente ou se afastar além de alcance longo dele, ou se for dissipado.",
  },
  "muralha-de-ossos": {
    execution: "padrão",
    range: "médio",
    summary: "Ergue um muro de ossos que causa dano e pode agarrar criaturas.",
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
        description: "Aumenta o dano total em +2d12 e o dano mínimo em +1d12.",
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
  "engenho-de-mana": {
    execution: "padrão",
    range: "médio",
    summary:
      "Cria um disco de energia que anula magias e absorve os PM usados para lançá-las.",
    effect: "disco de energia com 1,5 m de diâmetro",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Você cria um disco imóvel e imune a dano. Ele realiza automaticamente uma contramágica contra qualquer magia lançada em alcance médio, exceto as suas, usando seu teste de Misticismo. Se vencer, anula a magia e absorve os PM gastos, acumulando PM temporários. Enquanto estiver ao alcance do disco, você pode gastar os PM acumulados para lançar magias.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "O disco passa a flutuar atrás de você, mantendo-se sempre adjacente.",
      },
      {
        cost: "+4 PM",
        description: "Aumenta a duração para um dia.",
      },
    ],
  },
  legiao: {
    execution: "padrão",
    range: "médio",
    summary:
      "Domina a mente de um grupo de criaturas, que obedece aos comandos do conjurador.",
    target: "até 10 criaturas na área",
    duration: "sustentada",
    resistance: "Vontade parcial",
    description:
      "Você domina a mente dos alvos, que obedecem cegamente a seus comandos, exceto ordens claramente suicidas. No fim de cada turno, cada alvo pode fazer Vontade para se libertar. Quem passar fica abalado por uma rodada enquanto recupera a consciência.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta em +1 o número de alvos.",
      },
    ],
  },
  "palavra-primordial": {
    execution: "padrão",
    range: "curto",
    summary:
      "Pronuncia uma palavra primordial que atordoa, cega ou mata o alvo.",
    target: "1 criatura com menos níveis que você",
    duration: "instantânea ou veja descrição",
    resistance: "Vontade parcial; Matar também permite Fortitude",
    description:
      "Você pronuncia uma palavra do idioma primordial da Criação e escolhe um efeito. Atordoar: o alvo fica atordoado por 2d4 rodadas. Se passar no teste de resistência, fica desprevenido por 1d4 rodadas e não pode mais ser atordoado por esta magia até o final da cena. Cegar: o alvo fica cego; se passar, fica ofuscado por 1d4 rodadas. Matar: o alvo morre; se tiver mais da metade dos PV, também pode fazer Fortitude. Se passar em qualquer resistência, em vez de morrer perde 10d8 PV e fica sangrando.",
  },
  "buraco-negro": {
    execution: "completa",
    range: "longo",
    summary:
      "Cria um vácuo que puxa criaturas e objetos em sua direção e pode engoli-los.",
    effect: "buraco negro",
    target: null,
    duration: "3 rodadas",
    resistance: "Fortitude parcial",
    description:
      "Esta magia cria um vácuo capaz de sugar tudo nas proximidades. Escolha um espaço desocupado para o buraco negro. No início de cada um de seus três turnos seguintes, todas as criaturas a até alcance longo do buraco negro, incluindo você, devem fazer um teste de Fortitude. Em caso de falha, ficam caídas e são puxadas 30m na direção do buraco. Objetos soltos também são puxados. Criaturas podem gastar uma ação de movimento para se segurar em algum objeto fixo, recebendo +2 em seus testes de resistência. Criaturas e objetos que iniciem seu turno no espaço do buraco negro devem gastar uma ação de movimento e fazer um teste de Fortitude. Se passarem, podem escapar se arrastando (deslocamento de 1,5m) para longe dele. Se falharem, perdem a ação (mas podem gastar outra para tentar novamente). Se terminarem seu turno no espaço do buraco negro, são sugadas, desaparecendo para sempre. Não se conhece o destino das coisas sugadas pelo buraco negro. Alguns estudiosos sugerem que são enviadas para outros mundos — provavelmente Sombria, reino da deusa Tenebra.",
    enhancements: [
      {
        cost: "+5 PM",
        description: "Você não é afetado pelo buraco negro.",
      },
    ],
  },
  "chuva-de-meteoros": {
    execution: "completa",
    range: "longo",
    summary:
      "Faz meteoros caírem sobre uma grande área, causando dano de impacto e fogo.",
    area: "quadrado com 18 m de lado",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos parcial",
    description:
      "Meteoros caem dos céus, devastando a área afetada. Criaturas na área sofrem 15d6 pontos de dano de impacto, 15d6 pontos de dano de fogo e ficam caídas e presas sob os escombros (agarradas). Uma criatura que passe no teste de resistência sofre metade do dano total e não fica caída e agarrada. Uma criatura agarrada pode escapar gastando uma ação padrão e passando em um teste de Atletismo (CD da magia). Toda a área afetada fica coberta de escombros, sendo considerada terreno difícil, e imersa numa nuvem de poeira densa (camuflagem parcial). Esta magia só pode ser utilizada a céu aberto.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta o número de meteoros, acrescentando +2d6 de dano de impacto e +2d6 de dano de fogo.",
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
      "Uma mão flutuante Grande sempre se posiciona entre você e um oponente a sua escolha, fornecendo cobertura leve (+5 na Defesa) contra ele. Nada é capaz de enganar a mão — escuridão, invisibilidade, metamorfose e disfarces mundanos não a impedem de protegê-lo. A mão tem Defesa 20 e PV e resistências iguais aos seus. Com uma ação de movimento, você pode comandá-la para protegê-lo de outro oponente ou realizar uma destas ações: Agarrar, usando seu Misticismo com +10; a mão mantém o oponente agarrado, mas não causa dano. Esmagar um oponente agarrado, causando 2d6+12 pontos de dano de impacto. Empurrar, usando seu Misticismo com +10; a mão acompanha o oponente para empurrá-lo o máximo possível, dentro do alcance da magia.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Aumenta em +5 o bônus nos testes de Misticismo da mão e o dano de Esmagar em +1d6+6.",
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
  semiplano: {
    execution: "completa",
    range: "curto",
    summary: "Cria uma dimensão particular vazia, com 30 m de lado.",
    effect: "semiplano com 30 m de lado",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "Você cria uma dimensão particular com ar, luz e calor, mas inicialmente vazia. Escolha sua forma e aparência — uma caverna, um asteroide que singra o éter, um palacete de cristal etc. Para entrar, gasta uma ação padrão e 10 PM; pode levar criaturas voluntárias que esteja tocando, pagando 1 PM por criatura extra. Também pode levar objetos que esteja tocando, pagando 1 PM por objeto Médio ou menor, 2 PM por objeto Grande, 5 PM por objeto Enorme e 10 PM por objeto Colossal. Você pode levar itens, como mobília e ferramentas, a cada viagem. Para voltar, gasta uma ação completa e retorna ao local de onde partiu. Se conhecer Viagem Planar, pode usá-la para retornar a outro local do plano material.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Adiciona uma criatura como alvo e cria um semiplano labiríntico que aprisiona o alvo. A cada rodada, a vítima pode fazer um teste de Investigação ou Sobrevivência (CD da magia) para escapar do labirinto, com bônus cumulativo de +2 para cada teste já realizado. Quando escapa, retorna ao local em que estava quando a magia foi lançada. Salto Dimensional e Teletransporte não permitem fugir do labirinto, mas Viagem Planar permite.",
      },
      {
        cost: "+5 PM",
        description:
          "Aumenta a duração para permanente e adiciona como componente material uma maquete do semiplano feita de materiais preciosos no valor de T$ 5.000. A magia pode ser lançada novamente para aumentar as dimensões em 30 m de lado por lançamento.",
        specialCosts:
          "Maquete do semiplano feita de materiais preciosos no valor de T$ 5.000.",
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
  invulnerabilidade: {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria uma barreira mágica que protege contra efeitos nocivos mentais ou físicos, à escolha do conjurador.",
    target: "você",
    duration: "cena",
    resistance: null,
    description:
      "Você cria uma barreira impenetrável e escolhe uma proteção. Proteção mental: fica imune às condições abalado, alquebrado, apavorado, atordoado, confuso, esmorecido, fascinado, frustrado e pasmo, além de efeitos de encantamento e ilusão. Proteção física: fica imune às condições atordoado, cego, debilitado, enjoado, envenenado, exausto, fatigado, fraco, lento, ofuscado e paralisado, além de acertos críticos, ataques furtivos e doenças.",
    enhancements: [
      {
        cost: "+5 PM",
        description: "Muda o alcance para curto e o alvo para uma criatura.",
      },
    ],
  },
  "projetar-consciencia": {
    execution: "padrão",
    range: "ilimitado (veja descrição)",
    summary:
      "Projeta a consciência para um local conhecido ou para perto de uma criatura reconhecida.",
    target: "local ou criatura reconhecidos",
    duration: "sustentada",
    resistance: null,
    description:
      "Sua consciência deixa o corpo e se transporta instantaneamente para um local conhecido ou para perto de uma criatura reconhecida, desde que esteja no mesmo plano. Você assume uma forma fantasmagórica invisível, que pode se revelar com uma ação de movimento, voa 18 m e atravessa objetos sólidos. Fica limitado ao local escolhido ou a alcance curto da criatura-alvo. Pode ver, ouvir e falar mentalmente com criaturas que veja e que compartilhem um idioma com você.",
    enhancements: [
      {
        cost: "+10 PM",
        description:
          "Permite lançar magias sem componentes materiais e com duração diferente de sustentada. Sua forma funciona como Forma Etérea e continua vulnerável a abjuração e essência, mas as magias que lançar podem afetar criaturas corpóreas.",
      },
    ],
  },
  possessao: {
    execution: "padrão",
    range: "longo",
    summary:
      "Transfere a consciência do conjurador para o corpo de uma criatura, assumindo seu controle.",
    target: "1 criatura",
    duration: "1 dia",
    resistance: "Vontade anula",
    description:
      "Você projeta sua consciência no corpo do alvo e assume seu controle total. Seu corpo fica inconsciente e a consciência do alvo, inerte. Você continua usando sua ficha, mas com os atributos físicos e deslocamento da criatura. Se o alvo resistir, percebe a tentativa e fica imune a esta magia por um dia. Se o corpo possuído morrer, a criatura morre e você deve passar em Vontade contra a CD da própria magia para retornar ao seu corpo; se falhar, também morre. Retornar voluntariamente ao corpo original é uma ação livre.",
    enhancements: [
      {
        cost: "+5 PM",
        description:
          "Você também recebe acesso às habilidades de raça e classe da criatura.",
      },
      {
        cost: "+5 PM",
        description:
          "Enquanto a magia durar e seu corpo original estiver dentro do alcance, permite saltar de uma criatura possuída para outra. O novo alvo pode resistir com Vontade; se falhar, você assume o controle e o alvo anterior recupera a consciência.",
      },
      {
        cost: "+5 PM",
        description:
          "Aumenta a duração para permanente, mas destrói seu corpo original. Uma criatura possuída pode fazer um teste de Vontade no começo do dia para retomar seu corpo. Se passar, recobra a consciência e a sua própria consciência fica inerte. O teste se repete no início de cada dia. Se o corpo de uma criatura possuída morrer e houver outra criatura em alcance curto, você pode tentar possuí-la. Enquanto houver novos corpos para possuir, você é imortal!",
      },
    ],
  },
  "deflagracao-de-mana": {
    execution: "completa",
    range: "pessoal",
    summary:
      "Libera uma explosão de energia que causa dano de essência e desfaz itens mágicos.",
    area: "esfera com 15 m de raio",
    target: null,
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "Após concentrar seu mana, você emana uma explosão de energia. Todas as criaturas na área sofrem 150 pontos de dano de essência e todos os itens mágicos, exceto artefatos, tornam-se mundanos. Você não é afetado. Quem passar em Fortitude sofre metade do dano e seus itens mágicos voltam a funcionar após um dia.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o dano em 10 pontos.",
      },
      {
        cost: "+5 PM",
        description: "Afeta apenas criaturas escolhidas por você.",
      },
    ],
  },
  "controlar-o-tempo": {
    execution: "padrão",
    range: "veja descrição",
    summary:
      "Manipula o fluxo temporal, permitindo congelar, saltar ou reverter o tempo.",
    target: "veja descrição",
    duration: "veja descrição",
    resistance: null,
    description:
      "Escolha um efeito. Congelar o tempo: cria uma bolha do seu tamanho que dura três rodadas para você, concedendo dois turnos extras após o atual. Você pode agir e não é afetado por efeitos contínuos, mas você e os efeitos que gerar não podem sair da área que ocupava ao lançar a magia; efeitos de área mais longos voltam a funcionar quando a bolha termina. Você não pode congelar o tempo nem preparar ações enquanto estiver sob esse efeito. Saltar no tempo: você e até cinco criaturas voluntárias avançam de uma a 24 horas para o futuro e reaparecem no mesmo lugar, com a mesma velocidade e orientação; para vocês, nenhum tempo passou. Se um objeto sólido ocupar o espaço de uma criatura quando ela retornar, ela reaparece no espaço vazio mais próximo. Voltar no tempo: desfaz as ações da rodada anterior, incluindo perdas de PV e PM, exceto o custo desta magia. Tudo retorna à posição do início do seu turno anterior e só você sabe o que aconteceu; os demais repetem suas ações, a menos que você os avise. Uma mesma rodada não pode ser revivida mais de uma vez.",
  },
  "toque-da-morte": {
    execution: "padrão",
    range: "toque",
    summary:
      "Sua mão libera energia letal que causa dano de trevas e pode matar o alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "veja descrição",
    description:
      "Sua mão exala energias letais e causa 10d8+10 pontos de dano de trevas. Se o alvo estiver com menos da metade de seus PV, em vez de sofrer o dano normalmente, deve fazer Fortitude; se passar, sofre o dano normal, e se falhar, seus PV são reduzidos a –10.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto. Em vez de tocar o alvo, você dispara um raio púrpura da ponta do dedo indicador.",
      },
      {
        cost: "+10 PM",
        description:
          "Muda o alcance para curto e o alvo para inimigos no alcance. Em vez de tocar um alvo, você dispara raios púrpuras da ponta dos dedos.",
      },
    ],
  },
  "mata-dragao": {
    execution: "duas rodadas",
    range: "médio",
    summary: "Dispara uma carga devastadora de energia em um cone amplo.",
    area: "cone",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "Uma das mais poderosas magias de destruição. Após entoar longos cânticos, você dispara uma carga de energia em um cone à sua frente, causando 20d12 pontos de dano de essência a todas as criaturas, construções e objetos livres atingidos. Apesar do poder destrutivo, a execução lenta dificulta seu uso em combate e pode causar tantos danos colaterais que poucos conjuradores se arriscam a utilizá-la.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta o dano em +1d12.",
      },
    ],
  },
  requiem: {
    execution: "completa",
    range: "curto",
    summary:
      "Cria uma ilusão individual que faz cada alvo repetir as próprias ações.",
    target: "criaturas escolhidas",
    duration: "sustentada",
    resistance: "Vontade anula",
    description:
      "A magia cria uma ilusão particular para cada criatura atingida. Enquanto a magia durar, no início de cada um de seus turnos, cada criatura afetada deve fazer um teste de Vontade; se falhar, acha que não tomou as ações que realmente fez no turno anterior e é obrigada a repetir as mesmas ações neste turno, com uma penalidade cumulativa de –5 em todos os testes para cada vez que se repetir. A penalidade não se aplica ao teste de Vontade contra esta magia. A ação repetida não pode ser usada para lançar magias ou ativar engenhocas.",
  },
  "roubar-a-alma": {
    execution: "padrão",
    range: "curto",
    summary: "Arranca a alma do alvo e a aprisiona em um objeto.",
    target: "1 criatura",
    duration: "permanente",
    resistance: "Vontade parcial",
    specialCosts:
      "Sacrifício de 1 PM e um objeto no valor de T$ 1.000 por nível ou ND da criatura, sem outra alma aprisionada.",
    description:
      "Você rouba a alma da vítima e a armazena em um objeto. Se o alvo passar em Vontade, sente a dor da alma sendo arrancada e fica abalado por uma rodada. Se falhar, seu corpo cai inconsciente e inerte enquanto a alma é transportada para o objeto; o corpo permanece em estase, sem envelhecer ou se decompor, mas pode ser atacado e destruído. O objeto deve custar T$ 1.000 por nível ou ND da criatura e não pode conter outra alma, ou se quebra quando a magia é lançada. Se o objeto for destruído, a magia termina: se o corpo ainda existir, a alma retorna a ele; caso contrário, escapa para os Mundos dos Deuses.",
    enhancements: [
      {
        cost: "+5 PM",
        description:
          "O objeto que abriga a alma também detém os PM totais do alvo. Enquanto o empunhar, você pode gastar esses PM para lançar magias; o objeto recupera PM diariamente como um personagem em descanso normal.",
      },
      {
        cost: "+10 PM",
        description:
          "Como reação ao lançar a magia, você também possui o corpo sem alma do alvo, como na magia Possessão, mesmo que não conheça essa magia.",
      },
    ],
  },
  desejo: {
    execution: "completa",
    range: "veja descrição",
    summary:
      "Altera a realidade para produzir um dos efeitos expressamente permitidos pela magia.",
    target: "veja descrição",
    duration: "veja descrição",
    resistance: "veja descrição",
    specialCosts:
      "Sacrifício de 2 PM para efeitos mais poderosos além da lista básica, sujeitos à decisão do mestre.",
    description:
      "Esta poderosa magia permite alterar a realidade. Entre os efeitos possíveis estão dissipar magias de até 4º círculo; transportar até dez criaturas voluntárias em alcance longo para outro local, inclusive em outro plano; desfazer um acontecimento recente, fazendo uma criatura repetir um teste realizado na rodada anterior; criar um item mundano de até T$ 30.000; duplicar os efeitos de uma magia de até 4º círculo, providenciando seus componentes materiais; ou aumentar um atributo de uma criatura em +1, sendo que cada atributo só pode receber esse aumento uma vez por meio de Desejo. Efeitos além dessa lista exigem o sacrifício adicional de 2 PM e decisão do mestre. Desejos muito poderosos podem produzir consequências inesperadas.",
  },
  despedacar: {
    execution: "padrão",
    range: "curto",
    summary:
      "Emite um som agudo que causa dano de impacto e pode atordoar o alvo.",
    target: "1 criatura ou objeto mundano Pequeno",
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "A magia emite um som alto e agudo. O alvo sofre 1d8+2 de dano de impacto — ou o dobro, ignorando RD, se for um construto ou objeto mundano — e fica atordoado por uma rodada, efeito que só pode ocorrer uma vez por cena. Fortitude reduz o dano à metade, evita o atordoamento e o alvo não pode mais ser atordoado por esta magia até o fim da cena. Despedaçar anula Transmutar Objetos.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +1d8+2.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alvo para um objeto mundano Médio. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para um objeto mundano Grande. Requer 3º círculo.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda o alvo para um objeto mundano Enorme. Requer 4º círculo.",
      },
      {
        cost: "+14 PM",
        description:
          "Muda o alvo para um objeto mundano Colossal. Requer 5º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alcance para pessoal e o alvo para uma esfera de 6 m de raio. Todas as criaturas e objetos mundanos na área são afetados.",
      },
    ],
  },
  profanar: {
    execution: "padrão",
    range: "longo",
    summary:
      "Enche a área com energia negativa e maximiza dano de trevas e cura de mortos-vivos.",
    area: "esfera com 9 m de raio",
    target: null,
    duration: "1 dia",
    resistance: null,
    description:
      "A área é preenchida por energia negativa. Dentro dela, o dano de trevas é maximizado, assim como os pontos de vida recuperados por mortos-vivos por esses efeitos. A magia não pode ser lançada em uma área que contenha um símbolo visível dedicado a uma divindade diferente da sua. Profanar anula Consagrar.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, mortos-vivos na área recebem +2 na Defesa e em todos os testes.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1 os bônus concedidos aos mortos-vivos, respeitando o limite determinado pelo círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+9 PM",
        description:
          "Muda a execução para uma hora, a duração para permanente e acrescenta componente material de incenso e óleos no valor de T$ 1.000. Requer 4º círculo.",
        specialCosts: "Incenso e óleos no valor de T$ 1.000.",
      },
    ],
  },
  "controlar-plantas": {
    execution: "padrão",
    range: "curto",
    summary: "Faz a vegetação enredar criaturas em uma área.",
    area: "quadrado de 9 m de lado",
    target: null,
    duration: "cena",
    resistance: "Reflexos anula",
    description:
      "A magia só funciona em uma área com vegetação. As plantas se enroscam nas criaturas; as que falharem em Reflexos ficam enredadas. A vítima pode gastar uma ação padrão e passar em Acrobacia ou Atletismo para se libertar. A área se torna terreno difícil e, no início de seus turnos, a vegetação tenta enredar novamente as criaturas, exigindo novos testes de Reflexos.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda a área para alvo de uma planta e remove a resistência. Em vez do efeito normal, a planta se move como se fosse animada, mas não pode causar dano nem atrapalhar a concentração de conjuradores.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda a duração para instantânea. As plantas na área diminuem como se tivessem sido podadas; o terreno difícil volta ao normal e deixa de fornecer camuflagem. Esse efeito dissipa o uso normal de Controlar Plantas.",
      },
      {
        cost: "+1 PM",
        description:
          "Além do normal, criaturas que falharem na resistência também ficam imóveis.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para pessoal, a área para alvo (você) e a resistência para nenhuma. Em vez do efeito normal, permite comunicar-se com plantas, que passam a ter atitude prestativa em relação a você; também permite fazer testes de Diplomacia com elas.",
      },
    ],
  },
  oracao: {
    execution: "padrão",
    range: "curto",
    summary:
      "Concede bônus a aliados e penalidades a inimigos dentro do alcance.",
    target: "todas as criaturas escolhidas entre aliados e inimigos no alcance",
    duration: "sustentada",
    resistance: null,
    specialCosts:
      "Incensos ou outras oferendas no valor de T$ 25 por PM gasto.",
    description:
      "Você pronuncia uma oração que fortalece seus aliados e enfraquece seus inimigos. Você e os aliados no alcance recebem +2 em testes de perícia e rolagens de dano; os inimigos no alcance sofrem –2 em testes de perícia e rolagens de dano. O efeito é cumulativo com outras magias. A conjuração exige incensos ou outras oferendas cujo valor total seja T$ 25 por PM gasto.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1 os bônus concedidos aos aliados, respeitando o limite do círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta em –1 as penalidades impostas aos inimigos, respeitando o limite do círculo máximo de magia que você pode lançar.",
      },
      {
        cost: "+7 PM",
        description: "Muda o alcance para médio. Requer 3º círculo.",
      },
      {
        cost: "+12 PM",
        description: "Muda a duração para cena. Requer 4º círculo.",
      },
    ],
  },
  "controlar-fogo": {
    execution: "padrão",
    range: "curto",
    summary: "Cria, molda, move ou extingue chamas e emanações de calor.",
    target: "veja descrição",
    duration: "cena",
    resistance: null,
    description:
      "Ao lançar a magia, escolha um efeito. Chamejar: armas escolhidas, inclusive armas naturais e ataques desarmados, causam +1d6 de dano de fogo. Esquentar: um objeto começa a aquecer, sofrendo 1d6 de dano de fogo por rodada e causando o mesmo dano a quem o segura ou veste; a critério do mestre, pode incendiar o objeto e seu portador. Uma criatura pode gastar uma ação completa para resfriá-lo. Extinguir: apaga uma chama Grande ou menor e cria uma nuvem de fumaça de 3 m de raio, que fornece camuflagem leve. Modelar: permite mover uma chama Grande ou menor até 9 m por rodada como ação livre; se ela atravessar o espaço de uma criatura, causa 2d6 de dano de fogo, uma vez por rodada por criatura.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda a duração para sustentada e adiciona resistência Reflexos reduz à metade. Em vez dos efeitos normais, você cria labaredas: uma vez por rodada, como ação de movimento, projeta uma labareda a partir da chama contra um alvo em alcance curto, causando 4d6 pontos de dano de fogo.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +1d6, exceto no efeito Chamejar.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para uma criatura composta principalmente por fogo, lava ou magma e acrescenta Fortitude parcial. Se falhar, é reduzida a 0 PV; se passar, sofre 5d6 de dano.",
      },
    ],
  },
  "controlar-madeira": {
    execution: "padrão",
    range: "médio",
    summary: "Molda, fortalece, repele ou retorce um objeto de madeira.",
    target: "1 objeto de madeira Grande ou menor",
    duration: "cena",
    resistance:
      "Vontade anula se o objeto estiver com uma criatura involuntária",
    description:
      "Se lançar esta magia num objeto de uma criatura involuntária, ela tem direito a um teste de Vontade para anulá-la. Você escolhe como afetar o objeto. Fortalecer: aumenta o dano de armas em um passo, o bônus de Defesa de escudos em +2 e concede +5 na redução de dano e o dobro de PV a outros objetos de madeira. Modelar: altera a forma, permitindo criar objetos simples, como uma espada a partir de um galho, uma porta em uma parede ou uma caixa de um tronco; não cria mecanismos complexos nem itens consumíveis. Repelir: o objeto é afastado de você; ataques feitos com uma arma afetada contra você falham automaticamente, portas se abrem quando você se aproxima mesmo que estejam trancadas e objetos que poderiam atingi-lo desviam ou param adjacentes. Retorcer: estraga o objeto; portas emperram e exigem Força CD 25, armas e itens impõem –5 em testes de perícia, escudos deixam de fornecer bônus de Defesa e barcos começam a afundar, naufragando ao fim da cena.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Muda o alcance para pessoal, o alvo para você e a duração para um dia. Você e seu equipamento se transformam em uma árvore Grande. Nessa forma, não pode falar nem realizar ações físicas, mas percebe os arredores normalmente. Se for atacado nessa forma, a magia é dissipada. Sobrevivência CD 30 revela que você não é uma árvore verdadeira.",
      },
      {
        cost: "+3 PM",
        description:
          "Muda o alvo para uma área quadrada de 9 m de lado e a duração para cena. A vegetação fica rígida e afiada, transforma a área em terreno difícil e causa 1d6 pontos de dano de corte a criaturas para cada 1,5 m que avancem.",
      },
      {
        cost: "+7 PM",
        description:
          "Aumenta o tamanho máximo do alvo para Enorme. Requer 3º círculo.",
      },
      {
        cost: "+12 PM",
        description:
          "Aumenta o tamanho máximo do alvo para Colossal. Requer 4º círculo.",
      },
    ],
  },
  "miasma-mefitico": {
    execution: "padrão",
    range: "médio",
    summary:
      "Cobre a área com emanações letais que causam dano de ácido e enjoo.",
    area: "nuvem com 6 m de raio",
    target: null,
    duration: "instantânea",
    resistance: "Fortitude reduz o dano à metade e evita a condição",
    description:
      "A área é tomada por emanações letais. Criaturas sofrem 5d6 pontos de dano de ácido e ficam enjoadas por uma rodada. Se passarem na resistência, sofrem metade do dano e não ficam enjoadas.",
    enhancements: [
      {
        cost: "Truque",
        description:
          "Muda o alcance para toque, o alvo para uma criatura com 0 PV ou menos, a duração para instantânea e a resistência para Fortitude anula. Exige pó de ônix no valor de T$ 10. Em vez do efeito normal, você canaliza o miasma contra uma vítima: se ela falhar na resistência, morre e você recebe +2 na CD de suas magias por um dia; se passar, fica imune a esse truque por um dia.",
        specialCosts: "Pó de ônix no valor de T$ 10.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o dano em +1d6.",
      },
      {
        cost: "+3 PM",
        description: "Muda o tipo de dano para trevas.",
      },
    ],
  },
  "rogar-maldicao": {
    execution: "padrão",
    range: "curto",
    summary:
      "Amaldiçoa o alvo com debilidade, doença, fraqueza ou perda de um sentido.",
    target: "1 criatura",
    duration: "sustentada ou instantânea, conforme a maldição",
    resistance: "Fortitude anula",
    description:
      "Você entoa cânticos maléficos e escolhe uma maldição. Debilidade: o alvo fica esmorecido e não pode se comunicar nem lançar magias, embora ainda reconheça e possa seguir ou ajudar aliados de maneira simplória. Doença: a duração passa a instantânea e o alvo contrai imediatamente uma doença escolhida, sem período de incubação. Fraqueza: o alvo fica debilitado e lento. Isolamento: o alvo perde um dos cinco sentidos; perder a visão causa cegueira, a audição causa surdez, olfato ou paladar impede o uso de faro, e perder o tato deixa o alvo caído e incapaz de se levantar. Você pode propor outra maldição, mas o mestre decide seu efeito.",
    enhancements: [
      {
        cost: "+3 PM",
        description:
          "Aumenta em um o número de efeitos que você pode escolher. Requer 3º círculo.",
      },
      {
        cost: "+7 PM",
        description:
          "Muda a duração para permanente e a resistência para Fortitude parcial. Mesmo se passar no teste, a criatura sofre os efeitos da maldição por uma rodada. Requer 4º círculo.",
      },
    ],
  },
  "tempestade-divina": {
    execution: "completa",
    range: "longo",
    summary:
      "Cria uma tempestade que prejudica a percepção e os ataques à distância e permite invocar relâmpagos.",
    area: "cilindro com 15 m de raio e 15 m de altura",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "A área fica sujeita a uma tempestade que impõe –10 em testes de Percepção e –5 em testes de ataque à distância, apaga chamas e dissipa névoas. Uma vez por rodada, você pode gastar uma ação de movimento para fazer um relâmpago atingir uma criatura na área, causando 3d8 pontos de dano de eletricidade e deixando-a surda e ofuscada por uma rodada. Reflexos reduz o dano à metade e evita as condições.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "A chuva se torna grossa e revela a silhueta de criaturas invisíveis na área. Criaturas Médias ou menores ficam lentas, e criaturas voadoras devem passar em Atletismo (CD da magia) ou caem ao solo; podem usar Acrobacia para reduzir o dano da queda.",
      },
      {
        cost: "+3 PM",
        description:
          "A chuva se torna uma nevasca, transformando a área em terreno difícil e causando 3d6 pontos de dano de frio a todas as criaturas que iniciarem seus turnos na área. Requer 3º círculo.",
      },
      {
        cost: "+2 PM",
        description:
          "Aumenta o dano do relâmpago em +1d8 e o dano da nevasca em +1d6.",
      },
    ],
  },
  "criar-elementos": {
    execution: "padrão",
    range: "curto",
    summary: "Cria uma pequena porção real de água, ar, fogo ou terra.",
    effect: "elemento escolhido",
    target: null,
    duration: "instantânea",
    resistance: null,
    description:
      "Você cria uma pequena porção de um elemento, que é real e não mágico. Elementos físicos devem surgir em uma superfície. Em vez de um cubo, pode criar objetos simples, sem partes móveis, feitos de gelo, terra ou pedra. Água: enche um recipiente Minúsculo com água potável ou cria um cubo de gelo Minúsculo. Ar: cria vento fraco em um quadrado de 1,5 m, purificando gases e fumaça ou removendo névoa por uma rodada. Fogo: cria uma chama que ilumina como uma tocha; você pode segurá-la na palma da mão sem se queimar ou fazê-la surgir em um quadrado de 1,5 m. Se uma criatura ou objeto estiver no quadrado, sofre 1d6 pontos de dano de fogo; se a criatura falhar em Reflexos, fica em chamas. Terra: cria um cubo Minúsculo de terra, argila ou pedra.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Aumenta a quantidade criada em um passo: uma categoria de tamanho para água ou terra, ou um quadrado de 1,5 m para ar ou fogo.",
      },
      {
        cost: "+1 PM",
        description:
          "Muda o efeito para alvo de uma criatura ou objeto e acrescenta resistência de Reflexos reduz à metade. Água ou terra podem ser arremessadas, causando 2d4 de dano de impacto; cada categoria de tamanho acima de Minúsculo aumenta o dano em um passo. O cubo se desfaz depois.",
      },
      {
        cost: "+1 PM",
        description:
          "Se escolher fogo, aumenta em +1d6 o dano inicial de cada chama.",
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
  "cupula-de-repulsao": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria uma cúpula invisível que impede a aproximação de um tipo de criatura.",
    target: "você",
    duration: "sustentada",
    resistance: "Vontade anula",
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
  "manto-do-cruzado": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Reveste o conjurador com um manto de energia divina, em versão luminosa ou sombria.",
    target: "você",
    duration: "sustentada",
    resistance: null,
    description:
      "Ao aprender a magia, escolha uma das versões; ela não pode ser alterada. Manto de Luz: um manto dourado e luminoso faz você e seus aliados em alcance curto recuperarem 2d8 PV no início de cada um de seus turnos. Você fica imune a dano de trevas e seus ataques corpo a corpo causam +2d8 pontos de dano de luz. Manto de Trevas: um manto negro faz todos os inimigos em alcance curto sofrerem 2d8 pontos de dano de trevas no início de cada um de seus turnos. Você recupera PV iguais à metade do dano causado pela magia.",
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
      "O terremoto dura uma rodada e deixa atordoadas, as criaturas sobre o solo; barreiras físicas não interrompem a área. Caverna ou subterrâneo: o teto desaba, causando 12d6 pontos de dano de impacto e agarrando criaturas na área; Reflexos reduz o dano à metade e evita a condição. Construção: estruturas sofrem 200 pontos de dano de impacto; criaturas dentro delas sofrem o efeito de desabamento descrito para cavernas. Espaço aberto: fendas se abrem no chão; cada criatura rola um dado e, em resultado ímpar, uma fenda surge sob ela. Reflexos evita a queda; quem cair pode escapar com ação completa e Atletismo antes de as fendas se fecharem no início do turno seguinte. Rio, lago ou pântano: fendas drenam a água e formam lamaçal; criaturas na área fazem Reflexos para não afundar. Penhasco: a encosta racha e provoca desmoronamento ao longo da distância horizontal equivalente à altura da queda; criaturas no caminho sofrem 12d6 pontos de dano de impacto e ficam agarradas, com Reflexos reduzindo o dano e evitando a condição.",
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
  "aura-divina": {
    execution: "padrão",
    range: "pessoal",
    summary:
      "Emana uma aura da divindade que protege devotos e prejudica inimigos.",
    area: "esfera com 9 m de raio",
    target: null,
    duration: "cena",
    resistance: "Vontade parcial",
    description:
      "Você se torna um conduto da energia de sua divindade. Você e aliados devotos da mesma divindade ficam imunes a encantamento e recebem +10 na Defesa e em testes de resistência. Aliados que não sejam devotos recebem +5 nesses valores. Inimigos que entrem na área fazem Vontade; se falharem, recebem uma condição à sua escolha entre esmorecido, debilitado ou lento até o fim da cena. O teste deve ser repetido cada vez que a criatura entrar novamente na área.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Aumenta em +1 os bônus na Defesa e nos testes de resistência.",
      },
    ],
  },
  "lagrimas-de-wynna": {
    execution: "padrão",
    range: "curto",
    summary:
      "Impede temporária ou permanentemente o alvo de lançar magias arcanas.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Vontade parcial",
    description:
      "Se falhar em Vontade, o alvo perde a capacidade de lançar magias arcanas até o fim da cena. Se passar, perde essa capacidade por uma rodada.",
    enhancements: [
      {
        cost: "+2 PM",
        description:
          "Muda a área para uma esfera de 6 m de raio e o alvo para criaturas escolhidas.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda a execução para um dia e exige sacrifício adicional de 1 PM. O alvo deve permanecer em alcance curto do conjurador durante toda a execução. Ao término, faz Vontade; se falhar, perde permanentemente a habilidade de lançar magias arcanas. Se passar, resiste, mas ainda pode ser alvo da magia no dia seguinte.",
        specialCosts: "Sacrifício adicional de 1 PM.",
      },
    ],
  },
  "intervencao-divina": {
    execution: "completa",
    range: "veja descrição",
    summary:
      "Pede à divindade uma intervenção direta, escolhida entre efeitos de cura, dissipação ou milagres maiores.",
    target: "veja descrição",
    duration: "veja descrição",
    resistance: "veja descrição",
    specialCosts:
      "Para solicitar um efeito além da cura de até dez criaturas ou da dissipação de magias de até 4º círculo, exige o sacrifício adicional de 2 PM.",
    description:
      "Você pede à sua divindade que intervenha diretamente. Pode curar todos os PV e condições de até dez criaturas em alcance longo — mortos-vivos são curados em vez de sofrer dano — ou dissipar os efeitos de qualquer magia de até 4º círculo. Mediante o sacrifício adicional de 2 PM, pode solicitar algo mais poderoso, como criar um item mundano de até T$ 30.000, duplicar os efeitos de uma magia de até 4º círculo (providenciando seus componentes materiais), proteger uma cidade de um desastre, ressuscitar uma criatura que morreu há até uma rodada com 1 PV ou outro efeito autorizado pelo mestre, conforme os objetivos da divindade.",
  },
  "furia-do-panteao": {
    execution: "completa",
    range: "longo",
    summary:
      "Cria uma nuvem de tempestade que impede ataques à distância e permite desencadear fenômenos devastadores.",
    effect: "nuvem de tempestade",
    target: null,
    duration: "sustentada",
    resistance: "veja descrição",
    description:
      "Você cria uma nuvem de tempestade terrível, com trovões e relâmpagos, que cobre os céus ou o teto de um local fechado, tendo você como centro. Inimigos na área têm a visibilidade reduzida como pela magia Névoa, e os ventos tornam ataques à distância impossíveis. Além disso, a área conta como condição terrível para conjuradores lançarem magias. No seu turno, você pode gastar uma ação padrão para fazer um dos seguintes efeitos se manifestarem. Inverno: a área é tomada por uma nevasca que causa 10d6 pontos de dano de frio aos inimigos e os deixa exaustos por uma rodada. Um teste de Fortitude reduz o dano pela metade e evita a condição. Toda a área fica coberta de neve, sendo transformada em terreno difícil até o fim da cena ou até você usar Siroco. Raios: até seis inimigos à sua escolha na área são atingidos por um relâmpago, sofrem 10d8 pontos de dano de eletricidade e ficam cegos por uma rodada. Um teste de Reflexos reduz o dano à metade e evita a condição. Siroco: transforma a chuva em uma tempestade de areia escaldante. Inimigos na área sofrem 10d8 pontos de dano, metade corte e metade fogo, e ficam sangrando. Um teste de Fortitude reduz o dano à metade e evita a condição. Trovões: explosões sonoras ribombam na área. Inimigos sofrem 10d6 pontos de dano de impacto e ficam surdos e desprevenidos por uma rodada. Um teste de Fortitude reduz o dano à metade e evita as condições.",
  },
  "segunda-chance": {
    execution: "padrão",
    range: "toque",
    summary:
      "Restaura grande quantidade de PV e remove diversas condições do alvo.",
    target: "1 criatura",
    duration: "instantânea",
    resistance: null,
    description:
      "Uma luz em forma de asas de fênix emana do alvo. Ele recupera 200 PV e se cura das condições abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo e surdo.",
    enhancements: [
      {
        cost: "+1 PM",
        description: "Aumenta a cura em +20 PV.",
      },
      {
        cost: "+2 PM",
        description:
          "Muda o alcance para curto e o alvo para até cinco criaturas.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda o alvo para uma criatura que tenha morrido há até uma rodada. Em vez do normal, a magia pode trazê-la de volta à vida.",
      },
    ],
  },
  "reanimacao-impura": {
    execution: "completa",
    range: "toque",
    summary:
      "Reanima temporariamente uma criatura morta como morto-vivo, preservando suas memórias e habilidades.",
    target: "1 criatura morta recentemente",
    duration: "cena",
    resistance: null,
    description:
      "Você reanima uma criatura que morreu recentemente, dentro da mesma cena, trazendo sua alma de volta ao corpo à força. O tipo da criatura muda para morto-vivo, mas ela retém memórias e habilidades que possuía em vida, inclusive a capacidade de lançar magias. Ela pode pensar e falar livremente, mas obedece cegamente aos seus comandos. Quando a cena termina, a criatura volta a morrer. Se for destruída, não pode ser reanimada novamente por esta magia.",
  },
};

function getSpellId(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const catalogSpellIds = new Set(
  [...arcaneSpells, ...divineSpells].flatMap(([, , names]) =>
    names.map(getSpellId),
  ),
);
const missingSpellDetailIds = [...catalogSpellIds].filter(
  (id) => !Object.hasOwn(spellDetailsById, id),
);
const orphanSpellDetailIds = Object.keys(spellDetailsById).filter(
  (id) => !catalogSpellIds.has(id),
);

if (missingSpellDetailIds.length > 0 || orphanSpellDetailIds.length > 0) {
  throw new Error(
    `Catálogo de magias inconsistente. Sem detalhes: ${missingSpellDetailIds.join(", ") || "nenhum"}. Registros órfãos: ${orphanSpellDetailIds.join(", ") || "nenhum"}.`,
  );
}

function createSpellEntries(type, entries) {
  return entries.flatMap(([circle, school, names]) =>
    names.map((name) => {
      const id = getSpellId(name);
      const details = spellDetailsById[id];

      return {
        id,
        name,
        type,
        circle,
        school,
        ...details,
        enhancements: details?.enhancements ?? [],
      };
    }),
  );
}

export const spells = Object.freeze([
  ...createSpellEntries("arcane", arcaneSpells),
  ...createSpellEntries("divine", divineSpells),
]);

export function getAvailableSpells({ type, maximumCircle, schools = [] }) {
  if (!["arcane", "divine"].includes(type)) {
    throw new Error("Tipo de magia inválido.");
  }

  if (
    !Number.isInteger(maximumCircle) ||
    maximumCircle < 1 ||
    maximumCircle > 5
  ) {
    throw new Error("O círculo máximo deve estar entre 1 e 5.");
  }

  return spells.filter(
    (spell) =>
      spell.type === type &&
      spell.circle <= maximumCircle &&
      (schools.length === 0 || schools.includes(spell.school)),
  );
}
