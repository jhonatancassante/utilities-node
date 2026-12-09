// Autoridades Divinas (Deuses de Arton, pp. 22–23): versão alternativa do poder
// Autoridade Eclesiástica, com um benefício específico por divindade. Em todas
// elas vale o benefício geral: +5 em Diplomacia e Intimidação ao lidar com
// devotos da própria divindade. Pré-requisitos: 5º nível de clérigo ou frade e
// devoção a um deus maior. Textos parafraseados.
export const ECCLESIASTICAL_AUTHORITY_GENERAL =
  "Você tem uma posição formal reconhecida na igreja: +5 em Diplomacia e Intimidação ao lidar com devotos da sua divindade, além do benefício específico dela.";

export const ecclesiasticalAuthorityByDeity = Object.freeze({
  aharadak:
    "Você aprende e pode lançar Sussurros Insanos como magia divina. Em um templo de Aharadak (ou com ao menos 5 outros devotos), pode gastar 1 hora num ritual que lhe dá um embrião rubro (ocupa 1 espaço): até o fim da aventura, ou até repetir o ritual, você pode despertá-lo para receber 1 poder da Tormenta à escolha, cujos pré-requisitos cumpra, até o fim da cena.",
  allihanna:
    "Você recebe +5 em Adestramento e Cavalgar e pode usá-las com animais mesmo sem treino. Ao descansar em terreno natural, recebe a bênção dos espíritos locais: 1d4 de auxílio por patamar, somável a um teste de perícia até o fim do dia.",
  arsenal:
    "Ao visitar um templo de Arsenal, você ora para abençoar uma arma, armadura ou escudo: o item recebe uma melhoria à escolha (exceto material especial) cujos pré-requisitos cumpra, sem contar no limite de melhorias. Vale também para armas ou munições criadas com Conjurar Arma. Dura até o fim da aventura ou até orar por outra melhoria.",
  azgher:
    "Você recebe +5 em Sobrevivência. Uma vez por aventura, em um templo de Azgher, pode medir o peso da sua alma: teste de Religião contra CD do mestre (15 se seguiu os preceitos à risca no último mês, 20 se não perfeitamente, 25 se quebrou suas Obrigações & Restrições). Você recebe 1 TO por patamar para cada ponto acima da CD.",
  hyninn:
    "Ao chegar a uma comunidade, faça um teste de Sabedoria (CD 10): se passar, faz contato com os ladrões locais e, até partir, recebe +5 em Diplomacia para barganha e em Investigação para interrogar. Uma vez durante a estadia, ganha um parceiro veterano à escolha entre ajudante (Enganação, Furtividade e Ladinagem), assassino, fortão, perseguidor ou vigilante, que não conta no limite de parceiros.",
  kallyadranoch:
    "Você recebe +5 em Intimidação. Ao visitar um templo de Kallyadranoch, recebe uma fração da energia dominante do deus: durante uma cena à escolha, sempre que aplicar condição de medo em um ou mais inimigos, recupera 1d4 PM.",
  khalmyr:
    "Você recebe +5 em Diplomacia e Intimidação com agentes da lei (cavaleiros, paladinos, guardas e outros, a critério do mestre). Uma vez por aventura, em um templo de Khalmyr, pode pedir uma escolta: até dois parceiros iniciantes, cada um à escolha entre combatente, guardião ou médico, que o acompanham até o fim da aventura.",
  lena: "Você recebe o poder Aparência Inofensiva (se já o tem, a CD para resistir a ele aumenta em +2). Ao passar um dia descansando em um templo de Lena, recebe +1 em testes de resistência e +1 PV por nível até o fim da aventura; aliados que façam o mesmo podem receber os benefícios, a seu critério.",
  linwu:
    "Você recebe +2 em testes de perícia e na CD das suas habilidades contra criaturas treinadas em ao menos uma perícia desonrada (Enganação, Furtividade e Ladinagem) ou que tenham Ataque Furtivo.",
  marah:
    "Você é um condutor da beleza de Marah e recebe +1 em Carisma. Ao usar uma habilidade que cause enfeitiçado, fascinado ou pasmo, pode gastar 2 PM para que as criaturas afetadas rolem dois dados nos testes de resistência e usem o pior.",
  megalokk:
    "Você tem autoridade até sobre monstros irracionais: a atitude de qualquer monstro com Int –3 ou menor em relação a você aumenta em uma categoria. Se mesmo assim ele o atacar, você recebe +1 em ataque e dano contra ele.",
  nimb: "Uma vez por dia, você pode conferir o status de autoridade de Nimb a outra criatura em alcance curto que não seja devota do Deus do Caos. Ela faz um teste de Vontade (CD Sab): se passar, você fica confuso; se falhar, fica sob as Obrigações & Restrições de Nimb e devotos do deus a procuram para infernizar sua vida, por um dia, e nesse tempo você fica livre das Obrigações & Restrições de Nimb.",
  oceano:
    "Seu deslocamento de natação é dobrado. Uma vez por dia, em uma extensão de água natural (mar, lago ou rio), gaste 1 PM para convocar um animal aquático ou anfíbio como parceiro iniciante à escolha entre combatente, fortão ou guardião, que não conta no limite de parceiros e o acompanha até o fim do dia.",
  sszzaas:
    "Com ao menos 3 outros devotos, em local totalmente escondido, você conduz uma cerimônia de 1 hora. Para cada outro devoto presente, seu total de PM aumenta em +1 até o fim da aventura e você recebe +1 em Enganação (ambos limitados pelo seu nível). O bônus em Enganação dura indefinidamente, mas diminui em 1 a cada teste dessa perícia.",
  tannaToh:
    "Você recebe +5 em Conhecimento e em testes para identificar criatura, item e magia (Misticismo). Ao visitar um templo de Tanna-Toh, tem acesso a toda a biblioteca dele e escolhe uma perícia em que não seja treinado: até o fim da aventura (ou até usar o benefício de novo) recebe os benefícios de ser treinado nela.",
  tenebra:
    "Em um templo de Tenebra, à noite, você pode conduzir a Súplica à Deusa das Trevas, uma Missa cujos efeitos duram uma semana: os participantes recebem redução de luz e fogo 5 e seus efeitos de trevas causam um dado extra de dano. À noite, esses benefícios dobram.",
  thwor:
    "Você recebe +5 em testes de perícias baseadas em Carisma para convencer alguém a ajudar a causa duyshidakk (o mestre decide quando se aplica). Ao visitar um templo de Thwor ou local com um diagrama do Akzath, você e os aliados que escolher se aproximam de um lado do Akzath: +10 PV e +1 em testes de perícia (exceto ataque), ou +1 em ataque e dano. Dura até o fim da aventura ou até trocar.",
  thyatis:
    "Você recebe um ícone da fênix, esotérico especial que reduz em –1 PM o custo de magias de adivinhação e de fogo (cumulativo) e conta como símbolo sagrado de Thyatis. Se o perder, pode receber outro em um templo do deus com uma doação de T$ 100.",
  valkaria:
    "Você pode ficar uma aventura inteira no mesmo local, se houver um templo de Valkaria a no máximo um dia de distância. Em um templo, pode decretar uma demanda (missão com viagem e objetivo definido): recebe +1 PV por nível, dormir ao relento conta como descanso confortável e dormir sob um teto, como ruim, até cumprir a demanda. Se a abandonar, fica alquebrado até fazer penitência.",
  wynna:
    "Você paga metade do preço por pergaminhos, poções e serviços em templos de Wynna. Se passar um dia meditando em um templo de Wynna, escolhe uma magia, arcana ou divina, de até 2º círculo que não conheça: até o fim da aventura (ou até usar o benefício de novo) pode lançá-la pagando o custo normal.",
});
