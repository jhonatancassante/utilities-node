import type { SpellCircle } from "./index.ts";

// Magias do 1º círculo: nomes por escola (arcanas e divinas) e detalhes por id.

export const circle1Spells: SpellCircle = {
  arcane: [
    [
      "abjuration",
      ["Alarme", "Armadura Arcana", "Resistência a Energia", "Tranca Arcana"],
    ],
    [
      "divination",
      ["Aviso", "Compreensão", "Concentração de Combate", "Visão Mística"],
    ],
    ["conjuration", ["Área Escorregadia", "Conjurar Monstro", "Névoa", "Teia"]],
    ["enchantment", ["Adaga Mental", "Enfeitiçar", "Hipnotismo", "Sono"]],
    [
      "evocation",
      [
        "Explosão de Chamas",
        "Luz",
        "Seta Infalível de Talude",
        "Toque Chocante",
      ],
    ],
    [
      "illusion",
      [
        "Criar Ilusão",
        "Disfarce Ilusório",
        "Imagem Espelhada",
        "Leque Cromático",
      ],
    ],
    [
      "necromancy",
      [
        "Amedrontar",
        "Escuridão",
        "Raio do Enfraquecimento",
        "Vitalidade Fantasma",
      ],
    ],
    [
      "transmutation",
      ["Arma Mágica", "Primor Atlético", "Queda Suave", "Transmutar Objetos"],
    ],
  ],
  divine: [
    [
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
      "divination",
      [
        "Aviso",
        "Compreensão",
        "Detectar Ameaças",
        "Orientação",
        "Visão Mística",
      ],
    ],
    [
      "conjuration",
      ["Arma Espiritual", "Caminhos da Natureza", "Criar Elementos", "Névoa"],
    ],
    ["enchantment", ["Acalmar Animal", "Bênção", "Comando", "Tranquilidade"]],
    ["evocation", ["Consagrar", "Curar Ferimentos", "Despedaçar", "Luz"]],
    [
      "necromancy",
      ["Escuridão", "Infligir Ferimentos", "Perdição", "Profanar"],
    ],
    [
      "transmutation",
      [
        "Abençoar Alimentos",
        "Arma Mágica",
        "Armamento da Natureza",
        "Controlar Plantas",
      ],
    ],
  ],
  details: {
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
          description:
            "Aumenta em 5 a redução de dano contra o tipo escolhido.",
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
    compreensao: {
      execution: "padrão",
      range: "toque",
      summary:
        "Permite compreender idiomas escritos e se comunicar com criaturas sem idioma em comum.",
      target: "1 criatura ou texto",
      duration: "cena",
      resistance: "Vontade evita (veja descrição)",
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
    teia: {
      execution: "padrão",
      range: "curto",
      summary:
        "Cria camadas de fibras pegajosas que enredam criaturas e dificultam o deslocamento.",
      area: "cubo com 6 m de lado",
      target: null,
      duration: "cena",
      resistance: "Reflexos evita",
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
    enfeiticar: {
      execution: "padrão",
      range: "curto",
      summary:
        "Encanta o alvo, tornando-o prestativo em relação ao conjurador.",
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
    hipnotismo: {
      execution: "padrão",
      range: "curto",
      summary: "Fascina o alvo com palavras e movimentos ritmados.",
      target: "1 animal ou humanoide",
      duration: "1d4 rodadas",
      resistance: "Vontade evita",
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
          cost: "Truque",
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
    "toque-chocante": {
      execution: "padrão",
      range: "toque",
      summary:
        "Arcos elétricos envolvem sua mão e causam dano de eletricidade.",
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
    "leque-cromatico": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Um cone de luzes brilhantes atordoa e ofusca criaturas na área.",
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
    "vitalidade-fantasma": {
      execution: "padrão",
      range: "pessoal",
      summary:
        "Suga energia vital do ambiente e concede pontos de vida temporários.",
      target: "você",
      duration: "instantânea",
      resistance: null,
      description:
        "Você suga energia vital da terra e recebe 2d10 PV temporários. Esses pontos de vida temporários desaparecem ao final da cena.",
      enhancements: [
        {
          cost: "+2 PM",
          description:
            "Aumenta em +1d10 os PV temporários recebidos. Caso a magia cause dano, em vez disso, aumenta o dano causado em +1d10.",
        },
        {
          cost: "+5 PM",
          description:
            "Muda o alvo para área: esfera com 6 m de raio centrada em você e a resistência para Fortitude reduz à metade. Em vez do normal, você suga energia das criaturas vivas na área, causando 1d10 pontos de dano de trevas e recebendo PV temporários iguais ao dano total causado. Os PV temporários desaparecem ao final da cena. Requer 2º círculo.",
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
    "queda-suave": {
      execution: "reação",
      range: "curto",
      summary: "Reduz a velocidade de queda do alvo para evitar dano.",
      target: "1 criatura ou objeto Grande ou menor",
      duration: "até chegar ao solo ou cena, o que ocorrer primeiro",
      resistance: null,
      description:
        "O alvo cai lentamente, a 18 metros por rodada, o suficiente para não sofrer dano de queda. A execução como reação permite conjurar a magia rapidamente para salvar você ou um aliado de uma queda inesperada. Se lançada sobre um projétil, como uma flecha ou rocha, faz com que ele cause metade do dano normal. A magia só funciona com criaturas e objetos em queda livre; não reduz a força de golpes ou investidas.",
      enhancements: [
        {
          cost: "Truque",
          description:
            "Muda o alvo para um objeto Minúsculo. Em vez do efeito normal, permite gastar uma ação de movimento para levitar o objeto até 4,5 metros em qualquer direção.",
        },
        {
          cost: "+2 PM",
          description:
            "Muda o alvo para até dez criaturas ou objetos adequados.",
        },
        {
          cost: "+2 PM",
          description: "Aumenta em uma categoria o tamanho máximo do alvo.",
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
          description:
            "Aumenta o limite de tamanho do objeto em uma categoria.",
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
            "Torna o alvo imune a efeitos mentais e de medo. Requer 3º círculo.",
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
      resistance: "Vontade evita",
      description:
        "Qualquer criatura que tente fazer uma ação hostil contra o alvo deve passar em Vontade. Se falhar, perde a ação e não pode tentar novamente enquanto a magia durar. Santuário não protege contra efeitos de área. O próprio alvo também não pode realizar ações hostis, incluindo forçar outras criaturas a atacá-lo, ou a magia é dissipada; pode, porém, usar habilidades e magias de cura e suporte.",
      enhancements: [
        {
          cost: "+1 PM",
          description:
            "Além do normal, escolha um tipo entre animal, construto ou morto-vivo. Criaturas não inteligentes (Inteligência –4 ou menor) do tipo escolhido não percebem você.",
        },
        {
          cost: "+9 PM",
          description:
            "Também protege o alvo contra efeitos de área. Uma criatura que tente atacar uma área que inclua o alvo deve fazer Vontade; se falhar, perde a ação e só pode tentar novamente se o alvo sair da área.",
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
    "acalmar-animal": {
      execution: "padrão",
      range: "curto",
      summary: "Torna um animal prestativo em relação ao conjurador.",
      target: "1 animal",
      duration: "cena",
      resistance: "Vontade evita",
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
    comando: {
      execution: "padrão",
      range: "curto",
      summary:
        "Dá uma ordem irresistível que o alvo deve obedecer em seu próximo turno.",
      target: "1 humanoide",
      duration: "1 rodada",
      resistance: "Vontade evita",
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
    tranquilidade: {
      execution: "padrão",
      range: "curto",
      summary:
        "Emana serenidade, acalmando o alvo e impedindo ações agressivas.",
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
    "controlar-plantas": {
      execution: "padrão",
      range: "curto",
      summary: "Faz a vegetação enredar criaturas em uma área.",
      area: "quadrado de 9 m de lado",
      target: null,
      duration: "cena",
      resistance: "Reflexos evita",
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
  },
};
