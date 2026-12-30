import type { FeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";

// Habilidades das raças jogáveis de Ameaças de Arton (Apêndice A e seções de
// cada criatura), em texto parafraseado. Os ids levam o prefixo da raça, exceto
// habilidades idênticas às do Livro Base (faro e mordida), que são reaproveitadas.
const NATURAL_WEAPON_EXTRA =
  "Uma vez por rodada, depois de atacar com outra arma usando a ação agredir, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com ela.";
const FEET_CLAWS =
  "Seus pés (ou mãos) são duas armas naturais de garras (1d6 cada, crítico x2, corte). Uma vez por rodada, depois de atacar com uma arma usando a ação agredir, gaste 1 PM para um ataque extra com uma garra livre que ainda não atacou no turno. Também pode usá-las em habilidades que exijam arma secundária, como Estilo de Duas Armas.";
const POWERFUL_GRIP =
  "Ao usar uma arma feita para uma categoria de tamanho maior que a sua, a penalidade nos testes de ataque diminui para –2. Se receber esta habilidade novamente, a penalidade diminui para 0.";
const FEAR_OF_HEIGHTS =
  "Se estiver adjacente a uma queda de 3 m ou mais (como um buraco ou penhasco), você fica abalado.";

export const threatsOfArtonRaceFeatureDescriptions: FeatureDescriptions =
  Object.freeze({
    // Bugbear
    "bugbear-powerful-grip": {
      name: "Empunhadura Poderosa",
      description: `${POWERFUL_GRIP} Com a segunda aplicação, também pode usar armas de até duas categorias de tamanho acima da sua, com –5 nos testes de ataque.`,
    },
    "bugbear-savor-dread": {
      name: "Saborear Pavor",
      description:
        "Você pode usar Força como atributo-chave de Intimidação. Além disso, se estiver em alcance curto de outra criatura abalada ou apavorada, recebe bônus em testes de ataque igual à penalidade causada pela condição.",
    },
    "bugbear-predator-senses": {
      name: "Sentidos de Predador",
      description: "Você recebe faro e visão no escuro.",
    },

    // Centauro
    "centaur-towering": {
      name: "Avantajado",
      description: "Seu tamanho é Grande e seu deslocamento é 12 m.",
    },
    "centaur-hooves": {
      name: "Cascos",
      description: `Você possui uma arma natural de cascos (1d8, crítico x2, impacto). ${NATURAL_WEAPON_EXTRA}`,
    },
    "centaur-natural-rider": {
      name: "Ginete Natural",
      description:
        "Você é considerado montado para investidas e para os benefícios das armas que empunha, e pode escolher Carga de Cavalaria sem cumprir os pré-requisitos. Não pode se beneficiar de montaria; se carregar um cavaleiro, sofre –2 em testes (além da sobrecarga) e é considerado em condição ruim para lançar magias.",
    },
    "centaur-fear-of-heights": {
      name: "Medo de Altura",
      description: FEAR_OF_HEIGHTS,
    },

    // Ceratops
    "ceratops-horns": {
      name: "Chifres",
      description: `Você possui uma arma natural de chifres (1d8, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
    "ceratops-pachyderm": {
      name: "Paquidérmico",
      description:
        "Seu tamanho é Grande. Você recebe +1 na Defesa e pode usar Força como atributo-chave de Intimidação.",
    },
    "ceratops-tribal-role": {
      name: "Papel Tribal",
      description:
        "Você é treinado em uma perícia à sua escolha entre Cura, Intimidação, Ofício ou Sobrevivência.",
    },
    "ceratops-fear-of-heights": {
      name: "Medo de Altura",
      description: FEAR_OF_HEIGHTS,
    },

    // Elfo-do-mar
    "sea-elf-ocean-arsenal": {
      name: "Arsenal do Oceano",
      description:
        "Você recebe proficiência em arpão, rede e tridente e +2 em testes de ataque com essas armas. Se receber proficiência em uma delas novamente, pode considerá-la uma arma leve.",
    },
    "sea-elf-water-born": {
      name: "Cria das Águas",
      description:
        "Seu deslocamento de natação é igual ao deslocamento em terra e você tem visão na penumbra. Dentro d'água, recebe percepção às cegas e +2 na Defesa, em Furtividade e em Sobrevivência.",
    },
    "sea-elf-water-dependence": {
      name: "Dependência de Água",
      description:
        "Se passar mais de um dia sem contato com água, você não recupera PM com descanso até voltar para a água (ou ao menos tomar um bom banho).",
    },

    // Finntroll
    "finntroll-plant-body": {
      name: "Corpo Vegetal",
      description:
        "Você é uma criatura do tipo monstro, com natureza vegetal e visão no escuro.",
    },
    "finntroll-arcane-presence": {
      name: "Presença Arcana",
      description: "Você recebe +2 em Misticismo e resistência a magia +2.",
    },
    "finntroll-plant-regeneration": {
      name: "Regeneração Vegetal",
      description:
        "Uma vez por rodada, gaste 1 PM para recuperar 5 PV. Não cura dano de ácido ou fogo.",
    },
    "finntroll-light-intolerance": {
      name: "Intolerância a Luz",
      description:
        "Você recebe sensibilidade a luz e, exposto à luz do sol ou semelhante, não consegue ativar Regeneração Vegetal.",
    },

    // Gnoll
    "gnoll-opportunist": {
      name: "Oportunista",
      description:
        "Você recebe +2 nas rolagens de dano contra criaturas que tenham sofrido dano de outras criaturas desde o seu último turno.",
    },
    "gnoll-surrender": {
      name: "Rendição",
      description:
        "Quando um inimigo se rende, você recebe 1d4 PM temporários (cumulativos). Quando você é reduzido a um quarto dos PV ou menos, seu instinto é se render; se continuar lutando, fica alquebrado.",
    },

    // Harpia
    "harpy-vulture-wings": {
      name: "Asas de Abutre",
      description:
        "Você tem asas no lugar dos braços. Paira a 1,5 m do chão com deslocamento 12 m, ignora terreno difícil e é imune a dano por queda enquanto estiver consciente. Sem armadura pesada, pode gastar 1 PM por rodada para voar a 12 m.",
    },
    "harpy-dungeon-spawn": {
      name: "Cria de Masmorra",
      description:
        "Você é uma criatura do tipo monstro e recebe visão no escuro e +2 em Intimidação e Sobrevivência.",
    },
    "harpy-terrifying-screech": {
      name: "Grito Aterrorizante",
      description:
        "Com uma ação padrão e 1 PM, você emite um grito estridente: criaturas em alcance curto ficam abaladas (Vontade, CD de Carisma, evita).",
    },
    "harpy-raptor-feet": {
      name: "Pés Rapinantes",
      description: FEET_CLAWS.replace(
        "(ou mãos)",
        "(que também servem de mãos)",
      ),
    },

    // Hobgoblin
    "hobgoblin-art-of-war": {
      name: "Arte da Guerra",
      description:
        "Você é treinado em Guerra e recebe proficiência em armas marciais. Se receber essa proficiência novamente, recebe +2 em rolagens de dano com essas armas.",
    },
    "hobgoblin-metallurgy": {
      name: "Metalurgia Hobgoblin",
      description:
        "Você recebe +2 em Ofício (armeiro) e, se for treinado nela, pode fabricar armas e armaduras superiores com uma melhoria. Se aprender a fabricar itens superiores desses tipos por outra habilidade, gasta apenas ¼ do preço das melhorias (em vez de ⅓).",
    },
    "hobgoblin-guerrilla-tactics": {
      name: "Táticas de Guerrilha",
      description: "Você recebe visão no escuro e +2 em Furtividade.",
    },

    // Kallyanach
    "kallyanach-draconic-heritage": {
      name: "Herança Dracônica",
      description:
        "Você é uma criatura do tipo monstro e recebe redução 5 contra um tipo de dano à sua escolha entre ácido, eletricidade, fogo, frio, luz e trevas.",
    },
    "kallyanach-blessings": {
      name: "Bênção de Kallyadranoch",
      description:
        "Escolha dois dos poderes a seguir (armamento, asas dracônicas, escamas elementais, prática arcana, sentidos dracônicos ou sopro de dragão). Uma vez por patamar, pode escolher outra bênção no lugar de um poder de classe.",
    },

    // Kaijin
    "kaijin-red-carapace": {
      name: "Couraça Rubra",
      description:
        "Você recebe redução de dano 2. A couraça conta como um poder da Tormenta, exceto para a perda de Carisma.",
    },
    "kaijin-tormenta-spawn": {
      name: "Cria da Tormenta",
      description:
        "Você é uma criatura do tipo monstro e recebe +5 em testes de resistência contra efeitos causados por lefeu e pela Tormenta; efeitos da Tormenta que não afetam lefou também não afetam você.",
    },
    "kaijin-deformed": {
      name: "Disforme",
      description:
        "Você não pode empunhar nem vestir itens, a menos que sejam mágicos ou adaptados para você (um dia de trabalho e 50% do preço do item, sem contar melhorias). Itens iniciais e os recebidos por origem ou habilidades já são adaptados. Conta como poder da Tormenta, exceto para a perda de Carisma.",
    },
    "kaijin-living-terror": {
      name: "Terror Vivo",
      description:
        "Você pode usar Força como atributo-chave de Intimidação e recebe um poder da Tormenta à sua escolha, que não conta para a perda de Carisma.",
    },

    // Kappa
    "kappa-water-soul": {
      name: "Alma da Água",
      description:
        "Você é uma criatura do tipo espírito e seu deslocamento de natação é igual ao deslocamento terrestre.",
    },
    "kappa-shell": {
      name: "Carapaça Kappa",
      description:
        "Você não pode ser flanqueado e recebe cobertura leve se estiver submerso ou caído. Soma sua Constituição na Defesa (limitada pelo nível) se não usar armadura pesada; se já faz isso (por exemplo, com Casca Grossa), recebe +2 na Defesa.",
    },
    "kappa-water-cure": {
      name: "Cura das Águas",
      description:
        "Você pode lançar Curar Ferimentos (atributo-chave Sabedoria). Se aprender a magia novamente, o custo diminui em –1 PM. Não funciona se a água da sua cabeça estiver derramada.",
    },
    "kappa-water-bowl": {
      name: "Tigela d'Água",
      description:
        "Sempre que falhar por 5 ou mais em um teste para evitar ser agarrado, derrubado ou empurrado, você derrama a água da cabeça e fica enjoado até enchê-la de novo (fonte de água e uma ação padrão).",
    },

    // Kobolds
    "kobold-scaly-cluster": {
      name: "Ajuntamento Escamoso",
      description:
        "Embora sejam um grupo, vocês são uma única criatura Média com dois braços, que conta como Pequena para os espaços por onde pode passar. Em testes de resistência contra efeito que afeta uma criatura e não causa dano, rolam dois dados e usam o melhor. Têm vulnerabilidade a dano de área.",
    },
    "kobold-monstrous-pest": {
      name: "Praga Monstruosa",
      description:
        "Vocês são criaturas do tipo monstro e recebem visão no escuro e +2 em Sobrevivência.",
    },
    "kobold-light-sensitivity": {
      name: "Sensibilidade a Luz",
      description:
        "Quando expostos à luz do sol ou semelhante, ficam ofuscados.",
    },
    "kobold-flock-talents": {
      name: "Talentos do Bando",
      description:
        "Escolham dois talentos (amontoados, armadilha terrível, diferentão, ex-familiar, o ousado, os do fundo, organizadinhos, pestes oportunistas, somos explosivos ou tática de enxame). Uma vez por patamar, podem escolher outro talento no lugar de um poder de classe. Os do Fundo exige Organizadinhos; Tática de Enxame exige Amontoados.",
    },

    // Meio-orc
    "half-orc-adaptable": {
      name: "Adaptável",
      description:
        "Você recebe +2 em Intimidação e se torna treinado em uma perícia à sua escolha.",
    },
    "half-orc-depths-creature": {
      name: "Criatura das Profundezas",
      description:
        "Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo.",
    },
    "half-orc-orc-blood": {
      name: "Sangue Orc",
      description:
        "Você recebe +1 em rolagens de dano com armas corpo a corpo e de arremesso e é considerado um orc para efeitos relacionados a raça.",
    },

    // Minauro
    "minauro-open-mind": {
      name: "Mente Aberta",
      description: "Você recebe +2 em Diplomacia e Investigação.",
    },
    "minauro-multivalent": {
      name: "Plurivalente",
      description: "Você recebe um poder geral à sua escolha.",
    },

    // Nagah
    "nagah-tail": {
      name: "Cauda",
      description: `Você possui uma arma natural de cauda (1d6, crítico x2, impacto). ${NATURAL_WEAPON_EXTRA}`,
    },
    "nagah-feigned-innocence": {
      name: "Inocência Dissimulada",
      description:
        "Você recebe +2 em Enganação e pode gastar 2 PM para substituir um teste de perícia originalmente baseada em Inteligência, Sabedoria ou Carisma por Enganação.",
    },
    "nagah-sszzaas-gifts": {
      name: "Presentes de Sszzaas",
      description:
        "Você recebe visão na penumbra, +1 na Defesa e resistência a veneno +5.",
    },
    "nagah-ophidian-weakness": {
      name: "Fraquezas Ofídicas",
      description:
        "Você sofre 1 ponto de dano adicional por dado de dano de frio e –5 em testes de resistência contra Músicas de bardo.",
    },

    // Nezumi
    "nezumi-powerful-grip": {
      name: "Empunhadura Poderosa",
      description: POWERFUL_GRIP,
    },
    "nezumi-small-not-half": {
      name: "Pequeno, Mas Não Metade",
      description:
        "Seu tamanho é Pequeno, mas o deslocamento se mantém 9 m. Você recebe resistência a medo +5 contra criaturas maiores que você e +2 em Intimidação.",
    },
    "nezumi-gnawer": {
      name: "Roedor",
      description: `Você possui uma arma natural de mordida (1d6, crítico x2, corte). ${NATURAL_WEAPON_EXTRA} Num acerto crítico com a mordida, deixa a armadura da vítima avariada ou, se ela estiver sem armadura, aumenta em +1 o multiplicador do crítico.`,
    },
    "nezumi-murid-senses": {
      name: "Sentidos Murídeos",
      description: "Você recebe faro e visão na penumbra.",
    },

    // Ogro
    "ogre-bigger-size": {
      name: "Quanto Maior o Tamanho…",
      description:
        "Você é um humanoide do subtipo gigante; seu tamanho é Grande e você recebe visão na penumbra.",
    },
    "ogre-bigger-punch": {
      name: "…Maior a Porrada!",
      description:
        "Quando acerta um ataque corpo a corpo, você pode gastar 1 PM para causar +1d8 pontos de dano do mesmo tipo.",
    },
    "ogre-layer-of-naivety": {
      name: "Camada de Ingenuidade",
      description: "Você sofre –5 em Intuição e Vontade.",
    },

    // Orc
    "orc-ferocious": {
      name: "Feroz",
      description:
        "Você recebe +2 em rolagens de dano com armas corpo a corpo e de arremesso. Quando sofre dano de um inimigo, o bônus se torna +4 até o fim do seu próximo turno.",
    },
    "orc-cave-dweller": {
      name: "Habitante das Cavernas",
      description:
        "Você recebe visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo, mas também sensibilidade a luz.",
    },
    "orc-brutal-vigor": {
      name: "Vigor Brutal",
      description:
        "Você recebe +2 em Fortitude e soma sua Força aos seus pontos de vida.",
    },

    // Pteros
    "pteros-natural-bond": {
      name: "Ligação Natural",
      description:
        "Você possui uma ligação mental com uma criatura inteligente (Int –3 ou mais): comunicam-se mentalmente em alcance longo e sempre sabem a direção e a distância um do outro. Pode trocar a criatura no início de cada aventura.",
    },
    "pteros-rudimentary-hands": {
      name: "Mãos Rudimentares",
      description:
        "Você não consegue empunhar itens, a menos que sejam mágicos ou adaptados para você (um dia e 50% do preço do item, sem contar melhorias). Itens iniciais e os recebidos por origem ou habilidades já são adaptados.",
    },
    "pteros-raptor-feet": {
      name: "Pés Rapinantes",
      description: FEET_CLAWS,
    },
    "pteros-lord-of-the-skies": {
      name: "Senhor dos Céus",
      description:
        "Você pode pairar a 1,5 m do chão com deslocamento 9 m, ignorando terreno difícil e ficando imune a dano por queda (se não estiver inconsciente). Sem armadura pesada, gasta 1 PM por rodada para voar com deslocamento 12 m. Ao abrir as asas, ocupa o espaço de uma categoria de tamanho acima.",
    },
    "pteros-raptor-senses": {
      name: "Sentidos Rapinantes",
      description:
        "Você recebe visão na penumbra e +2 em Percepção e Sobrevivência.",
    },

    // Soterrado (variante do osteon)
    "soterrado-frigid-embrace": {
      name: "Abraço Gélido",
      description:
        "Você recebe +2 em testes para agarrar, e seus ataques desarmados e com armas naturais causam 2 pontos de dano de frio extras.",
    },
    "soterrado-ice-casket": {
      name: "Esquife de Gelo",
      description:
        "Você recebe redução de corte e perfuração 5 e redução de frio 10, mas sofre 1 ponto de dano adicional por dado de dano de fogo.",
    },

    // Tabrachi
    "tabrachi-batrachian": {
      name: "Batráquio",
      description:
        "Você recebe visão na penumbra e deslocamento de natação igual ao deslocamento terrestre.",
    },
    "tabrachi-tonguelash": {
      name: "Linguarudo",
      description:
        "Sua língua é uma arma natural versátil (1d4, crítico x2, impacto) que ataca inimigos a até 3 m. Ela fornece +2 em testes para desarmar e derrubar. Uma vez por rodada, depois de atacar com outra arma, gaste 1 PM para um ataque extra com a língua.",
    },
    "tabrachi-leaper": {
      name: "Saltador",
      description: "Você recebe +10 em testes de Atletismo para saltar.",
    },

    // Tengu
    "tengu-distracting-wings": {
      name: "Asas Desorientadoras",
      description:
        "Quando livres (sem voar), suas asas distraem oponentes: você recebe os benefícios de Finta Aprimorada. Se já tem o poder, o bônus em Enganação para fintar aumenta para +5.",
    },
    "tengu-sky-walker": {
      name: "Caminhante do Céu",
      description:
        "Você pode pairar a 1,5 m do chão com deslocamento 9 m (ignora terreno difícil e dano de queda, se consciente) e gastar 1 PM por rodada para voar com deslocamento 12 m. Precisa de espaço para abrir as asas e ocupa o espaço de uma categoria de tamanho acima.",
    },
    "tengu-corvine-spirit": {
      name: "Espírito Corvino",
      description:
        "Você é uma criatura do tipo espírito e recebe visão no escuro e +2 em Percepção.",
    },

    // Trog anão (variante do trog)
    "dwarf-trog-almost-dwarf": {
      name: "Quase Anão",
      description:
        "Você é uma criatura do tipo monstro e recebe visão no escuro e +1 PV por nível. Seu deslocamento é 6 m (em vez de 9 m), mas não é reduzido por armadura ou excesso de carga.",
    },

    // Velocis
    "velocis-through-thorns": {
      name: "Através de Espinheiros",
      description:
        "Você recebe resistência a corte e perfuração 2 e não sofre redução de deslocamento por terreno difícil natural.",
    },
    "velocis-wild-senses": {
      name: "Sentidos Selvagens",
      description:
        "Você recebe +2 em Sobrevivência, visão na penumbra e faro (não fica desprevenido contra inimigos em alcance curto que não possa ver; camuflagem total causa só 20% de falha).",
    },
    "velocis-plains-sprinter": {
      name: "Velocista da Planície",
      description:
        "Seu deslocamento é 12 m. Você pode usar Destreza como atributo-chave de Atletismo e, em testes de Atletismo para correr ou saltar, rola dois dados e usa o melhor.",
    },

    // Voracis
    "voracis-claws": {
      name: "Garras",
      description: FEET_CLAWS,
    },
    "voracis-jungle-queen": {
      name: "Rainha da Selva",
      description:
        "Você recebe deslocamento de escalada 9 m, +2 em Atletismo e recupera +1 PV por nível quando descansa.",
    },
    "voracis-wild-senses": {
      name: "Sentidos Selvagens",
      description:
        "Você recebe +2 em Sobrevivência, visão na penumbra e faro (não fica desprevenido contra inimigos em alcance curto que não possa ver; camuflagem total causa só 20% de falha).",
    },

    // Yidishan
    "yidishan-mechanical-hybrid": {
      name: "Híbrido Mecânico",
      description:
        "Você é uma criatura do tipo construto, com visão no escuro e imunidade a cansaço, efeitos metabólicos e veneno. Não precisa respirar, comer ou dormir, mas não se beneficia de itens de alimentação e a cura mundana é reduzida à metade. Precisa ficar inerte 8 horas por dia para recuperar PV e PM em condições normais (sem bônus ou penalidade de descanso).",
    },
    "yidishan-organic-nature": {
      name: "Natureza Orgânica",
      description:
        "Você se torna treinado em uma perícia (fora da lista da classe, se quiser) ou recebe um poder geral à sua escolha. Como alternativa, pode ser um yidishan de outra raça humanoide além de humano: nesse caso ganha uma habilidade dessa raça à sua escolha, e mantém o tamanho dela se não for Médio.",
    },
    "yidishan-metal-parts": {
      name: "Peças Metálicas",
      description:
        "As partes mecânicas do corpo fornecem +2 na Defesa, mas impõem penalidade de armadura de –2.",
    },

    // Mashin (chassi de golem)
    "mashin-chassis": {
      name: "Chassi Mashin",
      description:
        "Você leva um dia para vestir ou remover uma armadura (as peças são acopladas ao chassi), mas, por ser acoplada, ela não conta no limite de itens vestidos (você só pode usar uma armadura). Você recebe +1 em dois atributos à sua escolha, é treinado em duas perícias à sua escolha (podendo trocar uma delas por uma maravilha mecânica) e é sempre Médio.",
    },
    "energy-source": {
      name: "Fonte de Energia",
      description:
        "Escolha uma fonte. Alquímica: com uma ação padrão você ingere um item alquímico qualquer e recupera 1 PM. Elemental: um espírito elemental preso no corpo (água/frio, ar/eletricidade, fogo/fogo ou terra/ácido) o torna imune a esse dano, e dano mágico desse tipo cura metade do valor em PV. Sagrada: você lança uma magia divina de 1º círculo à escolha (atributo-chave Sabedoria; se a aprender de novo, o custo cai em –1 PM). Vapor: você é imune a fogo (dano de fogo aumenta seu deslocamento em 4,5 m por 1 rodada), dano de frio o deixa lento por 1 rodada e, com uma ação padrão e PM, sopra um cone de 4,5 m de vapor que causa 1d6 de fogo por PM gasto (Reflexos, CD Constituição, reduz à metade e evita a condição em chamas).",
    },
    "mashin-mechanical-wonder": {
      name: "Maravilha Mecânica",
      description:
        "Se trocar uma das duas perícias por uma maravilha mecânica, você recebe um destes poderes: Adaptação Elemental, Arma Acoplada, Arma Elemental, Auxílio de Mira, Caminho da Perfeição, Canalizar Reparos, Canhão Energético, Dínamo de Mana, Pernas Aprimoradas ou Reservatório Alquímico (veja cada um na lista de poderes de raça). Uma vez por patamar, você pode escolher uma maravilha mecânica no lugar de um poder de classe.",
    },

    // Moreau: herança (comum) e habilidades de cada herança
    "moreau-heritage": {
      name: "Herança",
      description:
        "Escolha uma das heranças animais (coruja, hiena, raposa, serpente, búfalo, coelho, crocodilo, gato, leão, lobo, morcego ou urso). Ela define suas demais habilidades de raça e o atributo que recebe +1; os outros dois +1 são livres. Você também é considerado um humano para quaisquer fins.",
    },
    "moreau-owl-watcher": {
      name: "Espreitador",
      description: "Você recebe visão no escuro e +2 em Percepção e Vontade.",
    },
    "moreau-claws": {
      name: "Garras",
      description:
        "Você tem duas armas naturais de garra (1d6, crítico x2, corte), uma em cada mão. Uma vez por rodada, depois de atacar com outra arma usando a ação agredir, gaste 1 PM para um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha atacado neste turno. Também pode usá-las em habilidades que exijam arma secundária, como Estilo de Duas Armas.",
    },
    "moreau-owl-wisdom": {
      name: "Sapiência",
      description:
        "Você pode lançar uma magia de 1º círculo de adivinhação à sua escolha (atributo-chave Sabedoria). Se aprender a magia novamente, o custo diminui em –1 PM.",
    },
    "moreau-hyena-fearless": {
      name: "Destemor",
      description:
        "Você recebe +2 em rolagens de dano e em testes de resistência contra criaturas maiores que você.",
    },
    "moreau-hyena-bite": {
      name: "Mordida",
      description: `Você possui uma arma natural de mordida (1d6, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
    "moreau-fox-run": {
      name: "Agarra-me Se Puderes",
      description:
        "Seu deslocamento é 12 m (em vez de 9 m) e você tem visão na penumbra.",
    },
    "moreau-fox-cunning": {
      name: "Esperteza Vulpina",
      description:
        "Você recebe +2 em duas perícias originalmente baseadas em Inteligência ou Carisma, à sua escolha.",
    },
    "moreau-snake-arboreal": {
      name: "Arborícola",
      description:
        "Você recebe deslocamento de escalada 6 m e +2 em Furtividade.",
    },
    "moreau-snake-constrictor": {
      name: "Constritor",
      description:
        "Você recebe +2 em testes para agarrar e em rolagens de dano contra criaturas que estiver agarrando.",
    },
    "moreau-snake-treacherous": {
      name: "Instintos Traiçoeiros",
      description:
        "Você recebe visão no escuro e +2 em Diplomacia e na CD de seus efeitos mentais.",
    },
    "moreau-buffalo-horns": {
      name: "Chifres",
      description: `Você possui uma arma natural de chifres (1d6, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
    "moreau-buffalo-charge": {
      name: "Marrada Impressionante",
      description:
        "Você recebe +2 em ataques em investida e em testes para empurrar, e pode usar Força como atributo-chave de Intimidação.",
    },
    "moreau-rabbit-light-legs": {
      name: "Patas Ligeiras",
      description:
        "Seu deslocamento é 12 m e, ao fazer uma investida ou um teste de Atletismo para correr, você não precisa percorrer uma linha reta.",
    },
    "moreau-rabbit-foot": {
      name: "Pé de Coelho",
      description:
        "Ao fazer um teste de perícia baseada em Destreza (exceto ataques), gaste 1 PM para rolar dois dados e usar o melhor.",
    },
    "moreau-rabbit-preservation": {
      name: "Senso de Preservação",
      description:
        "Você recebe visão na penumbra e +2 em Percepção e Reflexos.",
    },
    "moreau-croc-bite": {
      name: "Mordida Poderosa",
      description: `Você possui uma arma natural de mordida (1d6, crítico x2, perfuração), com a qual recebe +2 em testes de agarrar. ${NATURAL_WEAPON_EXTRA}`,
    },
    "moreau-croc-aquatic": {
      name: "Predador Aquático",
      description:
        "Você tem deslocamento de natação 6 m e recebe +1 na Defesa e +2 em Furtividade.",
    },
    "moreau-croc-surge": {
      name: "Surto Reptiliano",
      description:
        "Uma vez por cena, você pode gastar 1 PM para realizar uma ação de movimento adicional em seu turno.",
    },
    "moreau-cat-lives": {
      name: "As Muitas Vidas de um Gato",
      description:
        "Você soma seu Carisma em testes de Constituição para estabilizar sangramento e em Acrobacia e, se estiver consciente, reduz o dano de queda em 3d6.",
    },
    "moreau-cat-senses": {
      name: "Sentidos Felinos",
      description:
        "Você recebe visão na penumbra e +2 em Furtividade e Percepção.",
    },
    "moreau-lion-bite": {
      name: "Mordida",
      description: `Você possui uma arma natural de mordida (1d8, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
    "moreau-lion-roar": {
      name: "Rugido Imponente",
      description:
        "Com uma ação de movimento e 1 PM, você emite um rugido assustador: todos os inimigos em alcance curto sofrem –2 em rolagens de dano por 1 rodada (efeito de medo).",
    },
    "moreau-lion-royal-senses": {
      name: "Sentidos da Realeza",
      description:
        "Você recebe visão na penumbra e +2 em Intimidação e Percepção.",
    },
    "moreau-wolf-bite": {
      name: "Mordida",
      description: `Você possui uma arma natural de mordida (1d6, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
    "moreau-wolf-pack": {
      name: "Táticas de Matilha",
      description:
        "Você recebe +2 em rolagens de dano e na margem de ameaça em ataques contra oponentes que esteja flanqueando.",
    },
    "moreau-bat-wings": {
      name: "Asas",
      description:
        "Você pode pairar a 1,5 m do chão com deslocamento 9 m (ignora terreno difícil e dano de queda, se consciente). Sem armadura pesada, gasta 1 PM por rodada para voar com deslocamento 12 m. Precisa de espaço para abrir as asas e ocupa o espaço de uma categoria de tamanho acima.",
    },
    "moreau-bat-night": {
      name: "Criatura da Noite",
      description:
        "Você recebe visão no escuro e +2 em Furtividade e Percepção.",
    },
    "moreau-bat-echolocation": {
      name: "Ecolocalização",
      description:
        "Você pode gastar 1 PM por rodada para receber percepção às cegas em alcance médio.",
    },
    "moreau-bear-hug": {
      name: "Abraço de Urso",
      description:
        "Você é Grande e pode usar Constituição como atributo-chave de Intimidação.",
    },
    "moreau-bear-bite": {
      name: "Mordida",
      description: `Você possui uma arma natural de mordida (1d8, crítico x2, perfuração). ${NATURAL_WEAPON_EXTRA}`,
    },
  });
