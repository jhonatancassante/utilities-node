// Apresentação curta de cada raça, classe, origem e divindade, para comparar
// as opções antes de escolher. São textos próprios: o que tem efeito em jogo
// continua nos catálogos (habilidades, poderes, benefícios).

export const raceDescriptions: Readonly<Record<string, string>> = Object.freeze(
  {
    human:
      "O povo mais numeroso de Arton, ambicioso e capaz de se adaptar a tudo. Combina com qualquer classe.",
    dwarf:
      "Povo baixo, robusto e teimoso, de cidades sob a montanha. Aguenta muita pancada e luta bem com machados e martelos.",
    dahllan:
      "Mulheres ligadas às plantas e à deusa Allihanna. Conversam com animais e endurecem a própria pele como casca de árvore.",
    elf: "Povo longevo, gracioso e mágico, que perdeu sua terra natal. Rápido, perceptivo e com mais pontos de mana.",
    goblin:
      "Pequeno, esperto e sobrevivente nato. Improvisa ferramentas, escala paredes e se recupera bem até no pior abrigo.",
    lefou:
      "Meio-demônio marcado pela Tormenta, com deformidades que viram vantagem. Forte contra a própria corrupção que o criou.",
    minotaur:
      "Guerreiro alto, forte e orgulhoso, com chifres e couro grosso. Feito para a linha de frente.",
    qareen:
      "Descendente dos gênios, carismático e mágico. Conjura melhor quando atende ao pedido de alguém.",
    golem:
      "Corpo construído e animado por um espírito elemental. Resistente e incansável, mas lento e difícil de curar.",
    hynne:
      "Também chamado de halfling: pequeno, ágil e sortudo. Ótimo com armas de arremesso e em escapar do perigo.",
    kliren:
      "Mistura de humano e gnomo, curioso e inventivo. Usa a inteligência para resolver quase tudo.",
    medusa:
      "Humanoide de cabelos de serpente, ágil e sedutora. Envenena armas e atordoa com o olhar.",
    osteon:
      "Esqueleto consciente, que guarda lembranças da vida que teve. Não come, não dorme e resiste a cortes e frio.",
    merfolk:
      "Povo do mar que ganha pernas em terra firme. Nada como ninguém e enfeitiça com a voz.",
    sylph:
      "Fada minúscula de asas de borboleta. Voa, fala com animais e lança pequenas magias, mas é fisicamente frágil.",
    suraggel:
      "Descendente de seres divinos: aggelus, ligado à luz, ou sulfure, ligado às trevas. A linhagem define atributos e magia.",
    trog: "Homem-lagarto resistente e temido, que solta um gás fétido e ataca com mordidas.",
    bugbear:
      "Goblinoide grande e furtivo, que se alimenta do medo dos inimigos. Maneja armas maiores do que deveria.",
    centaur:
      "Metade humanoide, metade cavalo. Grande, veloz e devastador em investidas, mas pouco à vontade em lugares altos.",
    ceratops:
      "Dinossauro humanoide, enorme e couraçado, de vida tribal. Troca agilidade por força e resistência.",
    "sea-elf":
      "Elfo adaptado às águas, caçador com arpão, rede e tridente. Muito mais perigoso dentro d'água.",
    finntroll:
      "Troll inteligente e arcano, de corpo vegetal. Regenera ferimentos, desde que esteja longe do sol.",
    gnoll:
      "Homem-hiena que caça em bando. Aproveita alvos já feridos pelos aliados e sabe a hora de recuar.",
    harpy:
      "Criatura meio mulher, meio ave de rapina, com asas no lugar dos braços. Voa, ataca com os pés e apavora com o grito.",
    hobgoblin:
      "Goblinoide disciplinado e militar. Já começa treinado para a guerra e entende de metalurgia.",
    kallyanach:
      "Mortal com sangue de dragão. Escolhe bênçãos como escamas, asas ou sopro e as amplia com o tempo.",
    kaijin:
      "Criatura transformada pela Tormenta, coberta por uma couraça rubra. Assustadora e resistente, mas não usa itens comuns.",
    kappa:
      "Espírito das águas com casco de tartaruga e uma tigela d'água na cabeça. Cura e se defende bem, enquanto a água não derrama.",
    kobold:
      "Um bando de pequenos reptilianos que age como um só personagem. Escolhe talentos de grupo e vence pela quantidade.",
    "half-orc":
      "Filho de humanos e orcs, forte e adaptável, à vontade no subterrâneo e em combate.",
    mashin:
      "Construto de inspiração tamuraniana, feito sob medida para uma função. Muito personalizável, com maravilhas mecânicas.",
    minauro:
      "Descendente de humanos e minotauros. Une o vigor de um lado à mente aberta do outro.",
    moreau:
      "Povo de Moreania com traços de um animal. A herança escolhida, entre doze, define quase tudo na raça.",
    nagah:
      "Humanoide com cauda de serpente, especialista em enganar. Usa a mentira no lugar de outras perícias mentais e sociais.",
    nezumi:
      "Homem-rato pequeno e valente, de dentes fortes, que não se intimida com inimigos maiores.",
    ogre: "Gigante de força descomunal e pouca malícia. Bate mais forte que todos, mas é fácil de enganar.",
    orc: "Guerreiro feroz das cavernas. Fica ainda mais perigoso depois de se ferir.",
    pteros:
      "Povo alado aparentado aos pterossauros. Domina os céus e tem um elo mental com um companheiro, mas mãos pouco hábeis.",
    soterrado:
      "Morto-vivo congelado das Montanhas Uivantes. Agarra e gela os inimigos, porém teme o fogo.",
    tabrachi:
      "Homem-sapo que nada, salta longe e ataca com a língua à distância.",
    tengu:
      "Espírito com traços de corvo, ágil e astuto. Voa e confunde os oponentes com as asas.",
    "dwarf-trog":
      "Trog de porte atarracado, que lembra um anão. Mais pontos de vida, em troca de velocidade.",
    velocis:
      "Nômade da Grande Savana, com traços de antílope. Um dos povos mais rápidos de Arton, que prefere correr a lutar.",
    voracis:
      "Caçadora felina que vive nas copas das árvores. Escala, rastreia e luta com as próprias garras.",
    yidishan:
      "Ser vivo com partes do corpo substituídas por máquinas. Versátil e resistente, ao custo do carisma.",
    duende:
      "Fada imprevisível, montada à sua escolha: tamanho, natureza e presentes mágicos. Em troca, tem aversões e um tabu.",
    eiradaan:
      "Povo de aparência élfica e galhadas, criado para guardar o reino de Lena e expulso ao falhar. Conjura por instinto e enxerga a magia ao redor.",
    galokk:
      "Nasceu em família humana, mas cresceu muito além do normal pelo poder de Megalokk. Usa o tamanho e a força para causar muito dano.",
    "half-elf":
      "Filho de humanos e elfos, dividido entre dois povos. Versátil como um lado e mágico como o outro.",
    satyr:
      "Fada festeira de pernas de bode. Encanta com a música e termina a conversa na marrada.",
  },
);

// O lado ruim de habilidades de raça. `true`: a habilidade inteira é uma
// desvantagem. Texto: ela é vantajosa, mas traz este porém.
export const raceDrawbacks: Readonly<Record<string, string | boolean>> =
  Object.freeze({
    "slow-and-steady": "Seu deslocamento é 6 m, abaixo dos 9 m comuns.",
    "fear-of-heights": true,
    chassis:
      "Deslocamento 6 m, penalidade de armadura –2 e um dia inteiro para vestir ou remover uma armadura.",
    "artificial-creature":
      "Precisa ficar inerte oito horas por dia e não se beneficia de cura mundana nem de itens de alimentação.",
    "created-purpose": "Não escolhe uma origem.",
    "small-and-stout": "Seu deslocamento é 6 m, abaixo dos 9 m comuns.",
    "fragile-bones": true,
    "skeletal-nature":
      "Magias de cura de luz causam dano a você, e itens de alimentação não o beneficiam.",
    "price-of-undeath": true,
    "amphibious-transformation":
      "Depois de mais de um dia sem contato com água, não recupera PM ao descansar.",
    "cold-blooded": true,
    "centaur-natural-rider":
      "Não se beneficia de montaria e, carregando um cavaleiro, sofre –2 em testes e tem dificuldade para lançar magias.",
    "centaur-fear-of-heights": true,
    "ceratops-fear-of-heights": true,
    "sea-elf-water-dependence": true,
    "finntroll-light-intolerance": true,
    "gnoll-surrender":
      "Com um quarto dos PV ou menos, fica alquebrado se continuar lutando.",
    "kaijin-deformed": true,
    "kappa-water-bowl": true,
    "kobold-scaly-cluster": "O bando tem vulnerabilidade a dano de área.",
    "kobold-light-sensitivity": true,
    "mashin-chassis": "Leva um dia para vestir ou remover uma armadura.",
    "energy-source":
      "Com a fonte a vapor, dano de frio deixa você lento por 1 rodada.",
    "moreau-bat-wings":
      "Não voa com armadura pesada e, de asas abertas, ocupa o espaço de uma categoria de tamanho acima.",
    "harpy-vulture-wings":
      "Não tem braços nem mãos (usa os pés como mãos) e não voa com armadura pesada.",
    "nagah-ophidian-weakness": true,
    "ogre-layer-of-naivety": true,
    "orc-cave-dweller": "Tem sensibilidade a luz.",
    "pteros-rudimentary-hands": true,
    "pteros-lord-of-the-skies":
      "Não voa com armadura pesada e, de asas abertas, ocupa o espaço de uma categoria de tamanho acima.",
    "soterrado-ice-casket":
      "Sofre 1 ponto de dano adicional por dado de dano de fogo.",
    "tengu-sky-walker":
      "De asas abertas, ocupa o espaço de uma categoria de tamanho acima.",
    "dwarf-trog-almost-dwarf": "Seu deslocamento é 6 m, abaixo dos 9 m comuns.",
    "yidishan-mechanical-hybrid":
      "Precisa ficar inerte oito horas por dia, recebe só metade da cura mundana e não se beneficia de itens de alimentação.",
    "yidishan-metal-parts": "Sofre penalidade de armadura –2.",
    "duende-iron-aversion": true,
    "duende-bell-aversion": true,
    "duende-taboo": true,
    "eiradaan-song-of-melancholy": true,
  });

export const classDescriptions: Readonly<Record<string, string>> =
  Object.freeze({
    arcanist:
      "O grande conjurador arcano. Tem muita mana e magias de até 5º círculo, mas é o mais frágil do grupo.",
    barbarian:
      "Combatente selvagem que entra em fúria. É a classe com mais pontos de vida e muito dano corpo a corpo.",
    bard: "Artista que inspira aliados, lança magias e faz um pouco de tudo. Bom para quem gosta de apoiar e improvisar.",
    buccaneer:
      "Aventureiro audaz de esgrima leve e língua afiada. Luta com ousadia e carisma, sem depender de armadura.",
    hunter:
      "Rastreador e perseguidor. Marca uma presa para causar mais dano e domina os terrenos que explora.",
    knight:
      "Defensor honrado, que atrai o combate para si e protege os aliados. Segue um código de conduta.",
    cleric:
      "Representante da fé, com magias divinas de até 5º círculo. Cura, protege e ainda aguenta o combate.",
    friar:
      "Religioso estudioso, mais dedicado às magias divinas e ao saber do que às armas.",
    druid:
      "Protetor da natureza, com magias divinas, empatia com animais e poderes selvagens como mudar de forma.",
    trainer:
      "Luta ao lado de uma criatura, o melhor amigo (de animal a morto-vivo), que cresce e aprende truques com você. A força está na dupla.",
    warrior:
      "Especialista em armas, simples de jogar e muito personalizável. Causa dano constante em qualquer estilo.",
    inventor:
      "Fabrica itens superiores, alquímicos e mágicos. Resolve problemas com preparo e engenhosidade.",
    rogue:
      "O mais habilidoso, com muitas perícias. Ataca pelas costas, abre fechaduras e evita o combate direto.",
    fighter:
      "Combatente de mãos nuas, rápido e resistente. Não precisa de armas nem de armadura.",
    noble:
      "Líder que usa posição, riqueza e palavras. Comanda aliados e abala inimigos sem sacar a espada.",
    paladin:
      "Campeão do bem e da justiça. Une armas, cura e golpes sagrados, mas segue um código rígido.",
    alchemist:
      "Inventor dedicado a poções, bombas e misturas. Prepara tudo no laboratório e usa depressa em combate.",
    athlete:
      "Lutador que aposta no corpo perfeito: corre, salta, arremessa e realiza façanhas físicas.",
    bourgeois:
      "Plebeu que enriqueceu com comércio ou ofício. No lugar de título e linhagem, usa o dinheiro: negocia, suborna e paga até suas habilidades.",
    duelist:
      "Bucaneiro especialista no combate um contra um, com uma escola de duelo própria.",
    hermit:
      "Druida solitário, ligado a um tipo de terreno, onde sua magia é mais forte.",
    innovator:
      "Guerreiro acrobático e excêntrico, que combina ataques em sequências e técnicas fora do comum.",
    "stone-axe":
      "Bárbaro primitivo, de armas rústicas, sem armadura e muito resistente. Só se comunica por grunhidos.",
    "martial-mage":
      "Bardo que troca a música e as histórias pelo combate. Alterna golpes e magias para fortalecer os dois.",
    necromancer:
      "Arcanista voltado à morte. Anima cadáveres, fala com os mortos e gasta a própria vida para acessar suas magias.",
    saint:
      "Paladino mais devoto que guerreiro. Cura, entoa ladainhas e se sacrifica pelos outros.",
    bowman:
      "Caçador dedicado a arcos e bestas: seus ataques especiais não valem com outras armas.",
    usurper:
      "Falso clérigo, que rouba poder divino sem ser devoto. Vive de enganar fiéis e deuses.",
    vassal:
      "Cavaleiro que começa como pajem e sobe na hierarquia a cada nível, a serviço de um suserano.",
    ventanista:
      "Ladino charmoso e ilusionista, mestre dos disfarces e das fugas, com magias arcanas.",
  });

export const arcanistPathDescriptions: Readonly<Record<string, string>> =
  Object.freeze({
    witch:
      "Conjura com Inteligência por meio de um foco, como uma varinha ou um cajado, e depende dele para lançar magias com segurança.",
    sorcerer:
      "Conjura com Carisma. O poder vem de uma linhagem sobrenatural, que dá benefícios próprios, mas aprende magias novas mais devagar.",
    wizard:
      "Conjura com Inteligência e estuda em um grimório. Conhece mais magias, mas precisa memorizar com antecedência as que vai usar.",
  });

export const originDescriptions: Readonly<Record<string, string>> =
  Object.freeze({
    acolyte: "Você cresceu ou serviu em um templo e conhece os ritos da fé.",
    "animal-friend":
      "Você sempre se deu bem com animais, e um deles o acompanha.",
    amnesiac:
      "Você não se lembra do passado. O mestre decide parte do que você sabe e revela o resto aos poucos.",
    aristocrat:
      "Você nasceu em família nobre e aprendeu cedo a mandar, negociar e se portar na corte.",
    artisan: "Você viveu do próprio ofício, criando coisas com as mãos.",
    artist:
      "Você ganhou a vida em palcos, tavernas e praças, atrás de plateia.",
    "laboratory-assistant":
      "Você ajudou um alquimista ou arcanista e sobreviveu às experiências dele.",
    scout: "Você ia à frente do grupo ou da tropa, para ver sem ser visto.",
    henchman:
      "Você foi músculo de aluguel: cobrava dívidas e intimidava para um chefe.",
    charlatan:
      "Você viveu de golpes, promessas falsas e jogos em que nunca perdia.",
    "circus-performer":
      "Você percorreu estradas com um circo e aprendeu acrobacias e truques.",
    criminal: "Você viveu fora da lei, entre furtos, becos e más companhias.",
    healer:
      "Você cuidou de doentes e feridos com ervas, curativos e paciência.",
    hermit:
      "Você se isolou do mundo em busca de paz, respostas ou contato com o divino.",
    slave:
      "Você foi privado da liberdade e conquistou, com o corpo e a vontade, o direito de recomeçar.",
    scholar:
      "Você passou a vida entre livros e tem um palpite para quase tudo.",
    farmer:
      "Você trabalhou a terra, cuidou de animais e conhece a vida simples.",
    outsider:
      "Você veio de uma terra distante, com costumes que os outros estranham.",
    gladiator: "Você lutou em arenas e aprendeu a vencer agradando ao público.",
    guard: "Você protegeu ruas, portões ou pessoas, sempre atento a suspeitos.",
    heir: "Você tem um legado: um título, um segredo ou uma relíquia de família.",
    "folk-hero":
      "Você é gente do povo que um dia fez algo grande, e a aldeia não esqueceu.",
    sailor:
      "Você trabalhou em navios e conhece portos, tempestades e jogatina.",
    woodsman: "Você viveu da caça e da mata, muitas vezes sozinho.",
    "guild-member":
      "Você faz ou já fez parte de uma guilda e tem contatos em muitas cidades.",
    merchant: "Você comprou, vendeu e pechinchou até aprender o valor de tudo.",
    miner:
      "Você trabalhou debaixo da terra, com picareta na mão e olhos no escuro.",
    nomad: "Você nunca teve casa fixa e aprendeu a viver na estrada.",
    urchin:
      "Você cresceu nas ruas, sozinho, vivendo de esperteza e mãos rápidas.",
    refugee:
      "Você perdeu o lar para a guerra ou o desastre, e isso o endureceu.",
    follower:
      "Você acompanhou e serviu um aventureiro ou mestre, e agora segue o próprio caminho.",
    wild: "Você cresceu longe da civilização, confiando no instinto.",
    soldier:
      "Você serviu em um exército e conhece disciplina, guerra e quartel.",
    "tavern-keeper":
      "Você tocou uma taverna, ouviu mil histórias e acabou com muitas brigas.",
    worker: "Você fez trabalho pesado a vida toda e tem o corpo para provar.",

    // Atlas de Arton: origens regionais.
    "agricultor-sambur":
      "Você cresceu nos campos férteis de Sambúrdia e se despediu da família para se aventurar.",
    "amazona-de-hippion":
      "Você vem de um povo orgulhoso do norte de Arton, que cavalga em nome do Deus dos Cavalos com mais fé do que armadura.",
    "amoque-purpura":
      "Você cresceu nos Ermos Púrpuras entre lutadores que levam a fúria ao limite.",
    "anao-de-armas":
      "Você foi treinado pelos armeiros de Doherimm para forjar e empunhar as armas tradicionais dos anões.",
    "andarilho-ubaneri":
      "Você treina com lança e escudo, sonha em patrulhar as fronteiras de Ubani e tem a amizade de um alikunhá.",
    "aprendiz-de-dragoeiro":
      "Você aprendeu em Sckharshantallas a enfrentar dragões e outras feras muito maiores que você.",
    "aprendiz-de-drogadora":
      "Você foi discípulo de uma voracis e aprendeu a preparar remédios e poções com o que o próprio corpo fornece.",
    "aristocrata-daizenshi":
      "Você descende da nobreza samurai de Tamu-ra e precisa dar o exemplo, sem truques desonrosos.",
    "armeiro-armado":
      "Você aprendeu em Zakharov, terra dos ferreiros, a fabricar e usar boas armas.",
    "aspirante-a-heroi":
      "Você cresceu ouvindo histórias de heróis em Deheon e decidiu ser o próximo.",
    "assistente-forense":
      "Você cresceu em Salistick aprendendo a examinar pistas e resolver crimes com método.",
    "barao-arruinado":
      "Você herdaria um feudo em Trebuck, mas o título se perdeu, e aprendeu a se reerguer a cada tombo.",
    "bandoleiro-da-fortaleza":
      "Você cresceu nos becos de Khalifor, e pouca coisa ainda o assusta.",
    "catador-da-cidade-velha":
      "Você cresceu mergulhando nas ruínas alagadas de Malpetrim atrás do que o mar levou.",
    "cativo-das-fadas":
      "Você foi levado pelas fadas ainda bebê e passou a infância entre os jogos delas.",
    "competidor-do-circuito":
      "Você é da equipe de um cavaleiro de torneios em Trebuck, ou sonha em ser um, e luta melhor com a torcida a favor.",
    cosmopolita:
      "Você cresceu em Valkaria, a maior cidade do mundo, e aprendeu um pouco com todos os povos.",
    "cria-da-favela":
      "Você cresceu na Favela dos Goblins, em Valkaria, e nada mais parece desconfortável.",
    "criado-pelas-voracis":
      "Você foi criado nas selvas de Galrasia por caçadoras felinas.",
    "de-outro-mundo":
      "Você veio de um lugar além de Arton e trouxe uma habilidade ou tecnologia de lá.",
    "descendente-colleniano":
      "Você é de Collen, terra de olhos incomuns, e um dos poucos em que eles trazem poderes.",
    "desertor-da-supremacia":
      "Você abandonou o exército purista e raspou o símbolo da armadura, mas ficou com o treinamento.",
    "duplo-faerico":
      "Você é uma cópia feita pelas fadas de alguém que ainda anda por aí.",
    "duyshidakk-infiltrado":
      "Você se misturou à gente do Reinado e, às escondidas, serve à causa duyshidakk.",
    "emissario-ubaneri":
      "Você foi preparado para conhecer o mundo além de Ubani, com a sabedoria do seu povo e um alikunhá ao lado.",
    "escudeiro-da-luz":
      "Você serviu à Ordem da Luz, em Bielefeld, e aprendeu sobre tarefas, nobreza e justiça.",
    "escudeiro-solitario":
      "Você serviu a um falso cavaleiro que usa truques para ajudar os heróis, e aprendeu a cara de pau dele.",
    "estandarte-vivo":
      "Sua tribo dos Ermos Púrpuras não existe mais. Você é a prova de que ela existiu e carrega um pedaço do estandarte dela.",
    "estudante-da-academia":
      "Você estudou magia na Academia Arcana e já lança sua primeira magia.",
    "estudante-do-colegio-real":
      "Você estudou medicina em Salistick, onde se confia na ciência, não nos deuses.",
    "explorador-de-ruinas":
      "Você vasculha o que restou de Tyrondir, entre armadilhas e perigos.",
    "filhote-da-revoada":
      "Você passou a juventude em Lamnor entre goblins pilotos de engenhocas voadoras, mas ainda não tem a sua.",
    "futura-lenda":
      "Você cresceu em Nova Malpetrim ouvindo histórias de heróis e quer superar todos eles.",
    "ginete-de-tumarkhan":
      "Você monta um tumarkhân, companheiro tradicional do povo de Khubar.",
    "grumete-pirata":
      "Você aprendeu a escalar, nadar e se equilibrar no convés de um navio pirata.",
    "guardiao-glacial":
      "Você treinou com os protetores das Montanhas Uivantes e está acostumado ao frio.",
    "iniciado-dos-caca-monstros":
      "Você treinou com uma guilda das Montanhas Sanguinárias para reconhecer e abater monstros.",
    "insurgente-tapistano":
      "Tauron morreu, e você quer que os generais e escravagistas do antigo império paguem pelo que fizeram.",
    "irmao-sem-esporas":
      "Você cresceu em Namalkah com um cavalo que considera um irmão.",
    legionario:
      "Você serviu nas legiões de Tauron e luta em formação, com gládio e escudo.",
    "lenhador-de-tollon":
      "Você foi criado entre as árvores especiais de Tollon e maneja bem um machado.",
    "liricista-de-lenorienn":
      "Você preserva a tradição dos elfos de transformar magia em arte.",
    "membro-do-principado":
      "Você está no começo da carreira entre os grandes comerciantes de Sambúrdia e consegue bons descontos.",
    nitamuraniano:
      "Você cresceu na maior comunidade tamuraniana fora do Império de Jade, em Valkaria, e aprendeu as armas dela.",
    "nobre-zakharoviano":
      "Você vem da nobreza de Zakharov e carrega uma arma digna da família.",
    "nomade-sar-allan":
      "Você cruza o deserto com o povo sar-allan e domina suas armas.",
    "pescador-parrudo":
      "Você ficou forte puxando redes e nadando nas ilhas de Khubar.",
    "plebeu-arcano":
      "Você é gente comum de Wynlla, onde até o povo simples convive com a magia.",
    "prisioneiro-das-catacumbas":
      "Você abriu a porta errada, foi parar nas Catacumbas de Leverick e saiu vivo, atento a cada armadilha.",
    "procurado-vivo-ou-morto":
      "Você é um pistoleiro de Smokestone com a cabeça a prêmio, talvez por engano.",
    "profeta-do-akzath":
      "Você segue o Akzath, a crença dos goblinoides de Lamnor sobre o tempo e o destino, e tenta ler o que vem pela frente.",
    "querido-filho":
      "Você passou a juventude em Aslothia, reino governado por mortos-vivos, e aceitou o que a escuridão oferece.",
    "rebelde-agitador":
      "Você lutou ao lado de rebeldes contra o Dragão-Rei de Sckharshantallas e partiu para ficar mais forte.",
    "receptador-das-nuvens":
      "Você cresceu em Vectora, o mercado voador, e consegue itens que outros não acham.",
    "recruta-arcano":
      "Você foi soldado arcano em Wynlla e aprendeu a usar magia no meio do combate.",
    "recruta-da-fenix":
      "Você treinou montado em um grifo para defender Triunphus, mas saiu antes de terminar.",
    "sabio-matematico":
      "Você aprendeu com os sar-allan as equações que abrem portais, e seus cálculos parecem magia.",
    "selvagem-sanguinario":
      "Você cresceu nas Montanhas Sanguinárias, longe da civilização.",
    "sucateiro-de-batalhas":
      "Você vive de recolher o que sobra nos campos da Conflagração do Aço.",
    tamalu:
      "Você é da casta que governa Khubar e já carrega na pele a primeira tatuagem mística.",
    "tocado-pela-dama-altiva":
      "Você é de Moreania, abençoado pela deusa que cuida dos animais.",
    "tocado-pelo-indomavel":
      "Você é de Moreania, abençoado pelo deus da força selvagem.",
    "tradicionalista-svalano":
      "Você guarda de memória as histórias de Svalas, cujos registros foram destruídos.",
    "trapaceiro-ahleniense":
      "Você aprendeu em Ahlen, reino de intrigas, a mentir e furtar com estilo.",
    "turista-da-academia":
      "Você assistiu a algumas aulas da Academia Arcana e levou na memória mais do que devia.",
    "um-com-os-kami":
      "Você é de Tamu-ra e vive acompanhado por um espírito que só você percebe.",

    // Heróis de Arton.
    bacharel:
      "Você estudou leis para defender e acusar nos tribunais e sabe convencer com argumentos.",
    boticario:
      "Você aprendeu com um especialista a preparar remédios e poções de ervas.",
    "cacador-de-ratos":
      "Você limpava porões e esgotos, com um gato como parceiro.",
    "cao-de-briga":
      "Você lutava em torneios clandestinos e sempre bate primeiro.",
    carcereiro:
      "Você vigiou presos estranhos e perigosos e conhece as mentiras e as ameaças deles.",
    "carpinteiro-de-guilda":
      "Você se formou em uma guilda, fazendo de móveis a navios, e conhece lâminas e madeira como poucos.",
    "catador-da-catastrofe":
      "Você foi vítima de um desastre e sobreviveu com o que restou dele.",
    "chef-hynne":
      "Você mantém viva a cozinha farta dos hynne, mesmo que não seja um, e seus pratos rendem.",
    "cirurgiao-barbeiro":
      "Você corta cabelo, arranca dente e faz cirurgia, com a mesma navalha.",
    "citadino-abastado":
      "Sua família enriqueceu com comércio ou artesanato e só perde em posição para a nobreza.",
    cocheiro: "Você conduz carroças e carruagens, sem medo da estrada.",
    construtor:
      "Você ergueu casas e muralhas e sabe onde uma estrutura é mais fraca.",
    contrabandista:
      "Você leva mercadoria proibida de um lado a outro sem ninguém notar.",
    coureiro: "Você curte e trabalha o couro, e melhora armaduras leves.",
    escriba: "Você copiou livros e documentos e guardou muito do que leu.",
    espiao:
      "Você fingia ser aliado de alguém enquanto colhia segredos para outra pessoa.",
    "ferreiro-militar":
      "Você forjou armas para uma guerra e bate forte de martelo.",
    freira: "Você viveu em um convento, cuidando de quem precisava.",
    goradista:
      "Você prepara doces de gorad, a iguaria que levanta o ânimo de qualquer grupo.",
    insciente:
      "Você nasceu em Wynlla sem talento para a magia e aprendeu a viver sem ela.",
    interrogador:
      "Você arrancou confissões para gente cruel e hoje tenta compensar o que fez.",
    "ladrao-de-tumulos":
      "Você saqueou sepulturas e campos de batalha e aprendeu a lidar com o que ainda se mexe neles.",
    menestrel:
      "Você tocava em tavernas e festas, sem correr riscos, até seguir um grupo de aventureiros.",
    mensageiro:
      "Você levou cartas e encomendas, sempre correndo contra o tempo.",
    naufrago:
      "Você sobreviveu sozinho após um naufrágio, improvisando de tudo.",
    padeiro: "Você sovou massa a vida inteira e ficou com braços de aço.",
    pedinte:
      "Você viveu de esmolas, ouvindo segredos sem ser notado e sem desperdiçar nada.",
    pescador: "Você aprendeu com o anzol a esperar a hora certa.",
    servo:
      "Você serviu em um castelo ou palácio e sabe como agradar a gente importante.",
    "suporte-de-tropas":
      "Você acompanhou exércitos na retaguarda, ajudando quem lutava.",
  });

// Só os vinte deuses maiores: os menores já trazem `beliefs` no catálogo.
export const deityDescriptions: Readonly<Record<string, string>> =
  Object.freeze({
    aharadak:
      "A Tormenta tornada deus. Seus devotos buscam prazer, dor e loucura e espalham a corrupção.",
    allihanna:
      "Mãe de plantas e animais. Seus devotos protegem os ermos e vivem em harmonia com a natureza.",
    arsenal:
      "Mortal que conquistou a divindade pela guerra. Seus devotos buscam a vitória com estratégia e boas armas.",
    azgher:
      "O sol que tudo vê. Seus devotos valorizam a verdade, a proteção e a luz contra as trevas.",
    hyninn:
      "Trapaceiro divino. Seus devotos vivem de esperteza, disfarces e pequenos golpes.",
    kallyadranoch:
      "Criador dos dragões, tirânico e orgulhoso. Seus devotos buscam poder e exigem respeito.",
    khalmyr:
      "Defensor da ordem e da lei. Seus devotos protegem os fracos e fazem a justiça valer.",
    lena: "Fonte da vida e da cura. Seus devotos salvam, nunca matam. Aceita apenas mulheres, com exceção de paladinos.",
    linwu:
      "Dragão celestial e patrono de Tamu-ra. Seus devotos põem a honra e a palavra dada acima da própria vida.",
    marah:
      "Deusa do amor e da alegria. Seus devotos espalham a paz e recusam a violência.",
    megalokk:
      "Senhor da selvageria e pai dos monstros. Seus devotos vivem pelo instinto e pela lei do mais forte.",
    nimb: "Sorte, azar e loucura em um só deus. Seus devotos aceitam o acaso, para o bem e para o mal.",
    oceano:
      "As águas salgadas em forma de deus. Seus devotos protegem o mar e as criaturas que vivem nele.",
    sszzaas:
      "Mestre da intriga e do veneno. Seus devotos agem em segredo e tramam contra todos.",
    tannaToh:
      "Guardiã do saber e da verdade. Seus devotos aprendem, ensinam e preservam o conhecimento.",
    tenebra:
      "Senhora da noite e dos mortos-vivos. Seus devotos preferem a escuridão ao sol.",
    thwor:
      "O goblinoide que uniu seu povo e virou deus. Aceita apenas membros do povo Duyshidakk, que expandem sua causa.",
    thyatis:
      "A fênix divina, da profecia e do recomeço. Seus devotos dão segundas chances e evitam tirar vidas.",
    valkaria:
      "Patrona da ambição e da aventura. Seus devotos desafiam limites e lutam pela liberdade.",
    wynna:
      "Mãe da magia. Seus devotos a usam e a compartilham com generosidade.",
  });
