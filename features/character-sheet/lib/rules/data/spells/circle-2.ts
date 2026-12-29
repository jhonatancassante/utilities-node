import type { SpellCircle } from "./index.ts";

// Magias do 2º círculo: nomes por escola (arcanas e divinas) e detalhes por id.

export const circle2Spells: SpellCircle = {
  arcane: [
    [
      "abjuration",
      ["Campo de Força", "Dissipar Magia", "Refúgio", "Runa de Proteção"],
    ],
    ["divination", ["Ligação Telepática", "Localização", "Mapear"]],
    [
      "conjuration",
      [
        "Amarras Etéreas",
        "Montaria Arcana",
        "Salto Dimensional",
        "Servos Invisíveis",
      ],
    ],
    [
      "enchantment",
      ["Desespero Esmagador", "Marca da Obediência", "Sussurros Insanos"],
    ],
    [
      "evocation",
      ["Bola de Fogo", "Flecha Ácida", "Relâmpago", "Sopro das Uivantes"],
    ],
    [
      "illusion",
      [
        "Aparência Perfeita",
        "Camuflagem Ilusória",
        "Esculpir Sons",
        "Invisibilidade",
      ],
    ],
    [
      "necromancy",
      [
        "Conjurar Mortos-Vivos",
        "Crânio Voador de Vladislav",
        "Toque Vampírico",
      ],
    ],
    ["transmutation", ["Alterar Tamanho", "Metamorfose", "Velocidade"]],
  ],
  divine: [
    [
      "abjuration",
      [
        "Círculo da Justiça",
        "Dissipar Magia",
        "Runa de Proteção",
        "Vestimenta da Fé",
      ],
    ],
    [
      "divination",
      [
        "Augúrio",
        "Condição",
        "Globo da Verdade de Gwen",
        "Mente Divina",
        "Voz Divina",
      ],
    ],
    ["conjuration", ["Enxame de Pestes", "Soco de Arsenal"]],
    ["enchantment", ["Aliado Animal", "Marca da Obediência", "Oração"]],
    [
      "evocation",
      ["Controlar Fogo", "Purificação", "Raio Solar", "Tempestade Divina"],
    ],
    ["illusion", ["Silêncio"]],
    [
      "necromancy",
      ["Conjurar Mortos-Vivos", "Miasma Mefítico", "Rogar Maldição"],
    ],
    ["transmutation", ["Controlar Madeira", "Físico Divino"]],
  ],
  details: {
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
    "ligacao-telepatica": {
      execution: "padrão",
      range: "toque",
      summary:
        "Cria um elo mental que permite comunicação telepática entre os alvos.",
      target: "2 criaturas voluntárias com Inteligência –3 ou maior",
      duration: "1 dia",
      resistance: null,
      description:
        "Cria um elo mental entre duas criaturas voluntárias com Inteligência –3 ou maior; você pode ser uma delas. As criaturas podem se comunicar independentemente do idioma ou da distância, mas não se estiverem em mundos diferentes.",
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
    "amarras-etereas": {
      execution: "padrão",
      range: "médio",
      summary: "Cria três laços de energia que agarram e prendem o alvo.",
      target: "1 criatura",
      duration: "cena",
      resistance: "Reflexos evita",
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
      summary:
        "Teletransporta o conjurador para outro ponto dentro do alcance.",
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
    "desespero-esmagador": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Emite uma onda de tristeza que enfraquece e frustra humanoides.",
      area: "cone de 6 m",
      target: null,
      duration: "instantânea",
      resistance: "Vontade parcial",
      description:
        "Humanoides na área são acometidos por grande tristeza e ficam fracos e frustrados até o fim da cena (ou por uma rodada, se passarem no teste de resistência).",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Em vez do normal, as condições impostas são debilitado e esmorecido.",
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
    "marca-da-obediencia": {
      execution: "padrão",
      range: "toque",
      summary:
        "Grava uma marca mística no alvo e o obriga a cumprir uma ordem.",
      target: "1 criatura",
      duration: "cena",
      resistance: "Vontade evita",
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
    "sussurros-insanos": {
      execution: "padrão",
      range: "curto",
      summary: "Confunde a mente do alvo com palavras desconexas.",
      target: "1 humanoide",
      duration: "cena",
      resistance: "Vontade evita",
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
    relampago: {
      execution: "padrão",
      range: "pessoal",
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
        {
          cost: "+3 PM",
          description:
            "Aumenta em uma categoria o tamanho máximo das criaturas afetadas. Requer 3º círculo.",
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
    "esculpir-sons": {
      execution: "padrão",
      range: "médio",
      summary:
        "Altera os sons emitidos pelo alvo, podendo omiti-los ou modificar suas características.",
      target: "1 criatura ou objeto",
      duration: "cena",
      resistance: "Vontade evita",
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
    invisibilidade: {
      execution: "livre",
      range: "pessoal",
      summary:
        "Torna o alvo invisível, dificultando sua localização e ataques.",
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
          cost: "+2 PM",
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
    metamorfose: {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Transforma sua aparência, forma e equipamento em outra criatura.",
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
    oracao: {
      execution: "padrão",
      range: "curto",
      summary:
        "Concede bônus a aliados e penalidades a inimigos dentro do alcance.",
      target:
        "todas as criaturas escolhidas entre aliados e inimigos no alcance",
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
        {
          cost: "+7 PM",
          description:
            "Também dissipa magias e efeitos prejudiciais de encantamento, necromancia e transmutação que estejam afetando o alvo. Requer 3º círculo.",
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
    "tempestade-divina": {
      execution: "completa",
      range: "longo",
      summary:
        "Cria uma tempestade em ambiente aberto com vendaval que atrapalha ataques à distância, apaga chamas e dissipa névoas, podendo ainda gerar chuva, neve ou granizo.",
      area: "cilindro com 15 m de raio e 15 m de altura",
      target: null,
      duration: "sustentada",
      resistance: null,
      description:
        "Só pode ser lançada em ambiente aberto. A área sofre um vendaval: ataques à distância têm –5, chamas se apagam e névoas se dissipam. Você também pode gerar chuva (–5 em Percepção), neve (como a chuva, e a área vira terreno difícil) ou granizo (como a chuva, mais 1 ponto de dano de impacto por rodada no início de seus turnos).",
      enhancements: [
        {
          cost: "+1 PM",
          description:
            "Além do normal, uma vez por rodada você pode gastar uma ação padrão para fazer um raio cair sobre um alvo na área, causando 3d8 de dano de eletricidade (Reflexos reduz à metade).",
        },
        {
          cost: "+2 PM",
          description: "Aumenta o dano dos raios em +1d8.",
        },
        {
          cost: "+3 PM",
          description:
            "Se escolheu chuva, ela se torna mais grossa e revela a silhueta de criaturas invisíveis na área. Criaturas Médias ou menores ficam lentas e criaturas voadoras devem passar em Atletismo a cada rodada ou caem (podem usar Acrobacia para reduzir o dano da queda).",
        },
        {
          cost: "+3 PM",
          description: "Se escolheu granizo, muda o dano para 2d6 por rodada.",
        },
        {
          cost: "+3 PM",
          description:
            "Se escolheu neve, criaturas na área sofrem 2d6 de dano de frio no início de seus turnos.",
        },
        {
          cost: "+3 PM",
          description:
            "Muda a área para um cilindro com 90 m de raio e 90 m de altura.",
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
      resistance: "Fortitude evita",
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
            "Muda o alcance para curto e o alvo para criaturas escolhidas.",
        },
        {
          cost: "+3 PM",
          description:
            "Em vez do efeito normal, o alvo recebe +2 nos três atributos físicos. Requer 3º círculo.",
        },
        {
          cost: "+7 PM",
          description:
            "Em vez do efeito normal, o alvo recebe +4 no atributo escolhido. Requer 4º círculo.",
        },
        {
          cost: "+12 PM",
          description:
            "Em vez do efeito normal, o alvo recebe +4 nos três atributos físicos. Requer 5º círculo.",
        },
      ],
    },
  },
};
