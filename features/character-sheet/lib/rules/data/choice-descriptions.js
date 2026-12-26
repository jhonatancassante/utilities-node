// Apresentação curta de cada raça, classe, origem e divindade, para comparar
// as opções antes de escolher. São textos próprios: o que tem efeito em jogo
// continua nos catálogos (habilidades, poderes, benefícios).

export const raceDescriptions = Object.freeze({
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
    "Mulher alada de garras afiadas e grito aterrorizante, criada nas masmorras.",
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
    "Corredor das planícies com traços de guepardo. Um dos povos mais rápidos de Arton.",
  voracis:
    "Caçadora felina das selvas de Galrasia. Escala, rastreia e luta com as próprias garras.",
  yidishan:
    "Ser vivo com partes do corpo substituídas por máquinas. Versátil e resistente, ao custo do carisma.",
  duende:
    "Fada imprevisível, montada à sua escolha: tamanho, natureza e presentes mágicos. Em troca, tem aversões e um tabu.",
  eiradaan:
    "Povo feérico melancólico, ligado à natureza. Conjura por instinto e enxerga a magia ao redor.",
  galokk:
    "Meio-gigante criado entre povos menores. Usa o tamanho e a força para causar muito dano.",
  "half-elf":
    "Filho de humanos e elfos, dividido entre dois povos. Versátil como um lado e mágico como o outro.",
  satyr:
    "Fada festeira de pernas de bode. Encanta com a música e termina a conversa na marrada.",
});

// O lado ruim de habilidades de raça. `true`: a habilidade inteira é uma
// desvantagem. Texto: ela é vantajosa, mas traz este porém.
export const raceDrawbacks = Object.freeze({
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

export const classDescriptions = Object.freeze({
  arcanist:
    "O grande conjurador arcano. Tem a maior reserva de mana e magias de até 5º círculo, mas é o mais frágil do grupo.",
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
    "Luta ao lado de um animal, o melhor amigo, que cresce e aprende truques com você. A força está na dupla.",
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
    "Nobre que trocou o sangue azul pelo dinheiro. Negocia, suborna e vence pelo poder econômico.",
  duelist:
    "Bucaneiro especialista no combate um contra um, com uma escola de duelo própria.",
  hermit:
    "Druida solitário, ligado a um tipo de terreno, onde sua magia é mais forte.",
  innovator:
    "Guerreiro acrobático e excêntrico, que combina ataques em sequências e técnicas fora do comum.",
  "stone-axe":
    "Bárbaro primitivo, que despreza armaduras e confia em machado, tanga e muita resistência.",
  "martial-mage":
    "Bardo que une dança, luta e magia. Encanta os próprios golpes no ritmo do combate.",
  necromancer:
    "Arcanista voltado à morte. Anima cadáveres, fala com os mortos e distorce energia negativa.",
  saint:
    "Paladino mais devoto que guerreiro. Cura, entoa ladainhas e se sacrifica pelos outros.",
  bowman:
    "Caçador especializado em ataques à distância. Controla o campo com disparos precisos.",
  usurper:
    "Falso clérigo, que rouba poder divino sem ser devoto. Vive de enganar fiéis e deuses.",
  vassal:
    "Cavaleiro que começa como pajem e sobe na hierarquia a cada nível, a serviço de um suserano.",
  ventanista:
    "Ladino charmoso e ilusionista, mestre dos disfarces e das fugas, com magias arcanas.",
});

export const arcanistPathDescriptions = Object.freeze({
  witch:
    "Conjura com Inteligência por meio de um foco, como uma varinha ou um cajado, e depende dele para lançar magias com segurança.",
  sorcerer:
    "Conjura com Carisma. O poder vem de uma linhagem sobrenatural, que dá benefícios próprios, mas aprende magias novas mais devagar.",
  wizard:
    "Conjura com Inteligência e estuda em um grimório. Conhece mais magias, mas precisa memorizar com antecedência as que vai usar.",
});

export const originDescriptions = Object.freeze({
  acolyte: "Você cresceu ou serviu em um templo e conhece os ritos da fé.",
  "animal-friend":
    "Você sempre se deu melhor com bichos do que com gente, e um deles o acompanha.",
  amnesiac:
    "Você não se lembra do passado. O mestre decide parte do que você sabe e revela o resto aos poucos.",
  aristocrat:
    "Você nasceu em família nobre e aprendeu cedo a mandar, negociar e se portar na corte.",
  artisan: "Você viveu do próprio ofício, criando coisas com as mãos.",
  artist: "Você ganhou a vida no palco, na tela ou na praça, atrás de plateia.",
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
  healer: "Você cuidou de doentes e feridos com ervas, curativos e paciência.",
  hermit:
    "Você se isolou do mundo em busca de paz, respostas ou contato com o divino.",
  slave:
    "Você foi privado da liberdade e conquistou, com o corpo e a vontade, o direito de recomeçar.",
  scholar: "Você passou a vida entre livros e tem um palpite para quase tudo.",
  farmer: "Você trabalhou a terra, cuidou de animais e conhece a vida simples.",
  outsider:
    "Você veio de uma terra distante, com costumes que os outros estranham.",
  gladiator: "Você lutou em arenas e aprendeu a vencer agradando ao público.",
  guard: "Você protegeu ruas, portões ou pessoas, sempre atento a suspeitos.",
  heir: "Você tem um legado: um título, um segredo ou uma relíquia de família.",
  "folk-hero":
    "Você é gente do povo que um dia fez algo grande, e a aldeia não esqueceu.",
  sailor: "Você trabalhou em navios e conhece portos, tempestades e jogatina.",
  woodsman: "Você viveu da caça e da mata, muitas vezes sozinho.",
  "guild-member":
    "Você pertence a uma guilda e tem contatos em muitas cidades.",
  merchant: "Você comprou, vendeu e pechinchou até aprender o valor de tudo.",
  miner:
    "Você trabalhou debaixo da terra, com picareta na mão e olhos no escuro.",
  nomad: "Você nunca teve casa fixa e aprendeu a viver na estrada.",
  urchin:
    "Você cresceu nas ruas, sozinho, vivendo de esperteza e mãos rápidas.",
  refugee: "Você perdeu o lar para a guerra ou o desastre, e isso o endureceu.",
  follower:
    "Você acompanhou e serviu um aventureiro ou mestre, e agora segue o próprio caminho.",
  wild: "Você cresceu longe da civilização, confiando no instinto.",
  soldier: "Você serviu em um exército e conhece disciplina, guerra e quartel.",
  "tavern-keeper":
    "Você tocou uma taverna, ouviu mil histórias e acabou com muitas brigas.",
  worker: "Você fez trabalho pesado a vida toda e tem o corpo para provar.",

  // Atlas de Arton: origens regionais.
  "agricultor-sambur":
    "Você cresceu nos campos férteis de Sambúrdia e se despediu da família para se aventurar.",
  "amazona-de-hippion":
    "Você cavalga em nome do Deus dos Cavalos, com mais fé e confiança do que armadura.",
  "amoque-purpura":
    "Você vem das tribos dos Ermos Púrpuras, onde a fúria é uma arma respeitada.",
  "anao-de-armas":
    "Você foi treinado em Doherimm para forjar e empunhar as armas tradicionais dos anões.",
  "andarilho-ubaneri":
    "Você deixou Ubani para percorrer o mundo, protegido por um alikunhá.",
  "aprendiz-de-dragoeiro":
    "Você treinou para caçar dragões e outras feras muito maiores que você.",
  "aprendiz-de-drogadora":
    "Você aprendeu em Galrasia a preparar remédios e poções com o que o próprio corpo fornece.",
  "aristocrata-daizenshi":
    "Você pertence à nobreza guerreira de Tamu-ra e evita recorrer a truques desonrosos.",
  "armeiro-armado":
    "Você aprendeu em Zakharov, terra dos ferreiros, a fabricar e usar boas armas.",
  "aspirante-a-heroi":
    "Você cresceu ouvindo histórias de heróis em Deheon e decidiu ser o próximo.",
  "assistente-forense":
    "Você trabalhou em Salistick examinando corpos e cenas de crime com método.",
  "barao-arruinado":
    "Você perdeu as terras da família em Trebuck e aprendeu a se reerguer a cada tombo.",
  "bandoleiro-da-fortaleza":
    "Você sobreviveu como fora da lei nas ruínas de Khalifor e pouca coisa ainda o assusta.",
  "catador-da-cidade-velha":
    "Você mergulha na parte afundada de Malpetrim atrás do que o mar levou.",
  "cativo-das-fadas":
    "Você passou um tempo preso no reino das fadas e voltou diferente.",
  "competidor-do-circuito":
    "Você disputa torneios de cavaleiros em Trebuck e luta melhor com a torcida a favor.",
  cosmopolita:
    "Você cresceu em Valkaria, a maior cidade do mundo, e aprendeu um pouco com todos os povos.",
  "cria-da-favela":
    "Você cresceu nas partes pobres de Valkaria, e nada mais parece desconfortável.",
  "criado-pelas-voracis":
    "Você foi criado nas selvas de Galrasia por caçadoras felinas.",
  "de-outro-mundo":
    "Você veio de um lugar além de Arton e trouxe uma habilidade ou tecnologia de lá.",
  "descendente-colleniano":
    "Você descende do povo de Collen, famoso pelos olhos de poderes estranhos.",
  "desertor-da-supremacia":
    "Você abandonou o exército purista e raspou o símbolo da armadura, mas ficou com o treinamento.",
  "duplo-faerico":
    "Você é uma cópia feita pelas fadas de alguém que ainda anda por aí.",
  "duyshidakk-infiltrado":
    "Você é um goblinoide que aprendeu a circular entre os inimigos do seu povo.",
  "emissario-ubaneri":
    "Você representa Ubani no mundo, com a sabedoria do seu povo e um alikunhá ao lado.",
  "escudeiro-da-luz":
    "Você serviu a um cavaleiro da Ordem da Luz, em Bielefeld, e sonha em ser um deles.",
  "escudeiro-solitario":
    "Você finge ser um cavaleiro da Luz, com armadura, elmo e bastante cara de pau.",
  "estandarte-vivo":
    "Você carrega a honra da sua tribo dos Ermos Púrpuras e um pedaço do estandarte dela.",
  "estudante-da-academia":
    "Você estudou magia na Academia Arcana e já lança sua primeira magia.",
  "estudante-do-colegio-real":
    "Você estudou medicina em Salistick, onde se confia na ciência, não nos deuses.",
  "explorador-de-ruinas":
    "Você vasculha o que restou de Tyrondir, entre armadilhas e perigos.",
  "filhote-da-revoada":
    "Você cresceu em Lamnor entre goblins que constroem e pilotam engenhocas voadoras.",
  "futura-lenda":
    "Você chegou a Nova Malpetrim certo de que seu nome vai entrar para a história.",
  "ginete-de-tumarkhan":
    "Você monta um tumarkhân, companheiro tradicional do povo de Khubar.",
  "grumete-pirata":
    "Você aprendeu a escalar, nadar e se equilibrar no convés de um navio pirata.",
  "guardiao-glacial":
    "Você protege seu povo nas Montanhas Uivantes e está acostumado ao frio.",
  "iniciado-dos-caca-monstros":
    "Você treinou nas Montanhas Sanguinárias para reconhecer e abater monstros.",
  "insurgente-tapistano":
    "Você resistiu ao domínio do Império de Tauron e ficou mais forte por isso.",
  "irmao-sem-esporas":
    "Você cresceu em Namalkah com um cavalo que considera um irmão.",
  legionario:
    "Você serviu nas legiões de Tauron e luta em formação, com gládio e escudo.",
  "lenhador-de-tollon":
    "Você trabalha com a madeira especial de Tollon e maneja bem um machado.",
  "liricista-de-lenorienn":
    "Você preserva a arte dos elfos, cuja cidade caiu em Lamnor.",
  "membro-do-principado":
    "Você faz parte da rede de comerciantes de Sambúrdia e consegue bons descontos.",
  nitamuraniano:
    "Você nasceu em Valkaria, filho de refugiados de Tamu-ra, e aprendeu as armas deles.",
  "nobre-zakharoviano":
    "Você vem da nobreza de Zakharov e carrega uma arma digna da família.",
  "nomade-sar-allan":
    "Você cruza o deserto com o povo sar-allan e domina suas armas.",
  "pescador-parrudo":
    "Você ficou forte puxando redes e nadando nas ilhas de Khubar.",
  "plebeu-arcano":
    "Você é gente comum de Wynlla, onde até o povo simples convive com a magia.",
  "prisioneiro-das-catacumbas":
    "Você foi jogado nas Catacumbas de Leverick e saiu vivo, atento a cada armadilha.",
  "procurado-vivo-ou-morto":
    "Você é um pistoleiro de Smokestone com a cabeça a prêmio.",
  "profeta-do-akzath":
    "Você segue o Akzath, a visão de mundo dos goblinoides de Lamnor.",
  "querido-filho":
    "Você cresceu em Aslothia, reino governado por mortos-vivos, e a escuridão lhe é familiar.",
  "rebelde-agitador":
    "Você inflama o povo de Sckharshantallas contra a tirania do Dragão-Rei.",
  "receptador-das-nuvens":
    "Você negocia em Vectora, a cidade voadora, e consegue itens que outros não acham.",
  "recruta-arcano":
    "Você foi treinado em Wynlla para usar a magia arcana em combate.",
  "recruta-da-fenix":
    "Você entrou para uma tropa de Triunphus e cavalga um grifo.",
  "sabio-matematico":
    "Você aprendeu no deserto a prever resultados com números, e parece magia.",
  "selvagem-sanguinario":
    "Você vem dos povos bárbaros das Montanhas Sanguinárias.",
  "sucateiro-de-batalhas":
    "Você vive de recolher o que sobra nos campos da Conflagração do Aço.",
  tamalu: "Você é da nobreza de Khubar e carrega na pele tatuagens místicas.",
  "tocado-pela-dama-altiva":
    "Você é de Moreania, abençoado pela deusa que cuida dos animais.",
  "tocado-pelo-indomavel":
    "Você é de Moreania, abençoado pelo deus da força selvagem.",
  "tradicionalista-svalano":
    "Você preserva os costumes e as histórias antigas de Svalas.",
  "trapaceiro-ahleniense":
    "Você aprendeu em Ahlen, reino de intrigas, a mentir e furtar com estilo.",
  "turista-da-academia":
    "Você visitou a Academia Arcana e levou na memória mais do que devia.",
  "um-com-os-kami":
    "Você é de Tamu-ra e vive acompanhado por um espírito que só você percebe.",

  // Heróis de Arton.
  bacharel: "Você estudou leis e retórica e sabe convencer com argumentos.",
  boticario: "Você preparava remédios e poções atrás de um balcão.",
  "cacador-de-ratos":
    "Você limpava porões e esgotos, com um gato como parceiro.",
  "cao-de-briga": "Você resolve tudo no soco e sempre bate primeiro.",
  carcereiro: "Você vigiou presos e conhece as mentiras e as ameaças deles.",
  "carpinteiro-de-guilda":
    "Você pertence a uma guilda e conhece lâminas e madeira como poucos.",
  "catador-da-catastrofe":
    "Você procura coisas de valor onde a tragédia passou.",
  "chef-hynne":
    "Você aprendeu a cozinha farta dos hynne, e seus pratos rendem.",
  "cirurgiao-barbeiro":
    "Você corta cabelo, arranca dente e faz cirurgia, com a mesma navalha.",
  "citadino-abastado":
    "Você tem dinheiro e vive bem na cidade, onde tudo se aprende pagando.",
  cocheiro: "Você conduz carroças e carruagens, sem medo da estrada.",
  construtor:
    "Você ergueu casas e muralhas e sabe onde uma estrutura é mais fraca.",
  contrabandista:
    "Você leva mercadoria proibida de um lado a outro sem ninguém notar.",
  coureiro: "Você curte e trabalha o couro, e melhora armaduras leves.",
  escriba: "Você copiou livros e documentos e guardou muito do que leu.",
  espiao: "Você colheu segredos sob outras identidades.",
  "ferreiro-militar":
    "Você forjou armas para um exército e bate forte de martelo.",
  freira: "Você viveu em um convento, cuidando de quem precisava.",
  goradista:
    "Você prepara doces de gorad, a iguaria que levanta o ânimo de qualquer grupo.",
  insciente:
    "Você nunca acreditou em magia, e ela parece ter dificuldade em afetá-lo.",
  interrogador: "Você arrancava confissões e sabe onde dói.",
  "ladrao-de-tumulos":
    "Você saqueou tumbas e aprendeu a lidar com o que ainda se mexe nelas.",
  menestrel: "Você viaja cantando e já domina uma música com efeito mágico.",
  mensageiro: "Você levou cartas e encomendas, sempre correndo contra o tempo.",
  naufrago: "Você sobreviveu sozinho após um naufrágio, improvisando de tudo.",
  padeiro: "Você sovou massa a vida inteira e ficou com braços de aço.",
  pedinte: "Você viveu de esmolas, sem ser notado e sem desperdiçar nada.",
  pescador: "Você aprendeu com o anzol a esperar a hora certa.",
  servo: "Você serviu gente importante e sabe como agradar a ela.",
  "suporte-de-tropas":
    "Você acompanhou exércitos na retaguarda, ajudando quem lutava.",
});

// Só os vinte deuses maiores: os menores já trazem `beliefs` no catálogo.
export const deityDescriptions = Object.freeze({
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
  wynna: "Mãe da magia. Seus devotos a usam e a compartilham com generosidade.",
});
