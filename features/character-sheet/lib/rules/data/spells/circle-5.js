// Magias do 5º círculo: nomes por escola (arcanas e divinas) e detalhes por id.

export const circle5Spells = {
  arcane: [
    ["abjuration", ["Aprisionamento", "Engenho de Mana", "Invulnerabilidade"]],
    ["divination", ["Alterar Destino", "Projetar Consciência"]],
    ["conjuration", ["Buraco Negro", "Chuva de Meteoros", "Semiplano"]],
    ["enchantment", ["Legião", "Palavra Primordial", "Possessão"]],
    [
      "evocation",
      ["Barragem Elemental de Vectorius", "Deflagração de Mana", "Mata-Dragão"],
    ],
    ["illusion", ["Réquiem", "Sombra Assassina"]],
    ["necromancy", ["Roubar a Alma", "Toque da Morte"]],
    ["transmutation", ["Controlar o Tempo", "Desejo"]],
  ],
  divine: [
    ["abjuration", ["Aura Divina", "Invulnerabilidade", "Lágrimas de Wynna"]],
    ["divination", ["Projetar Consciência"]],
    ["conjuration", ["Buraco Negro", "Intervenção Divina"]],
    ["enchantment", ["Palavra Primordial"]],
    ["evocation", ["Fúria do Panteão", "Segunda Chance"]],
    ["necromancy", ["Reanimação Impura", "Roubar a Alma", "Toque da Morte"]],
  ],
  details: {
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
  },
};
