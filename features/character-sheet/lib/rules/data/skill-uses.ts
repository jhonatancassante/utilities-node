// Usos das perícias, conferidos com o Capítulo 2 do livro (Tormenta20 Jogo do
// Ano v1.3, pp. 115–123). Os textos são resumos próprios, não o texto do
// livro: servem de consulta rápida durante a criação.
//
// - `cd`: dificuldade como aparece no livro. Vazio quando o livro não dá CD
//   fixa; textos como "oposto" indicam teste oposto.
// - `trainedOnly`: o uso exige treinamento ("Apenas Treinado" no livro). Nas
//   perícias "Somente treinada" o uso já vale por isso, então fica `false`.

export type SkillUse = {
  name: string;
  cd: string;
  trainedOnly: boolean;
  summary: string;
};

type SkillUseRow = [
  name: string,
  cd: string,
  trainedOnly: boolean,
  summary: string,
];

const uses = (...items: SkillUseRow[]): SkillUse[] =>
  items.map(([name, cd, trainedOnly, summary]) => ({
    name,
    cd,
    trainedOnly,
    summary,
  }));

export const skillUses: Readonly<Record<string, SkillUse[]>> = Object.freeze({
  acrobatics: uses(
    [
      "Amortecer Queda",
      "15",
      true,
      "Reação ao cair: reduz o dano em 1d6, mais 1d6 para cada 5 pontos acima da CD. Se o dano chegar a zero, você cai de pé.",
    ],
    [
      "Equilíbrio",
      "10/15/20",
      false,
      "Cada ação de movimento em superfície precária exige teste (CD 10 piso escorregadio, 15 superfície estreita, 20 muito estreita). Passou: avança metade do deslocamento; falhou por 5 ou mais: cai. Dá para sofrer –5 e avançar o deslocamento todo. Você fica desprevenido enquanto se equilibra.",
    ],
    [
      "Escapar",
      "varia",
      false,
      "Escapar de amarras com uma ação completa: cordas (resultado do teste de Destreza de quem amarrou +10), redes (20) e algemas (30).",
    ],
    [
      "Levantar-se Rapidamente",
      "20",
      true,
      "Exige uma ação de movimento disponível. Passou: levanta-se como ação livre. Falhou: gasta a ação e continua caído.",
    ],
    [
      "Passar por Espaço Apertado",
      "25",
      true,
      "Ação completa para se espremer por espaços feitos para criaturas uma categoria menor, avançando metade do deslocamento.",
    ],
    [
      "Passar por Inimigo",
      "oposto",
      false,
      "Atravessa o espaço de um inimigo no movimento. Teste oposto ao melhor entre Acrobacia, Iniciativa ou Luta dele. Falhou: a ação de movimento termina. O espaço conta como terreno difícil.",
    ],
  ),
  animalHandling: uses(
    [
      "Acalmar Animal",
      "25",
      false,
      "Ação completa para acalmar um animal nervoso ou agressivo (cavalo assustado, lobo hostil).",
    ],
    [
      "Manejar Animal",
      "15",
      false,
      "Ação de movimento para fazer um animal executar uma tarefa que aprendeu. Também permite usar Adestramento como Pilotagem em veículos de tração animal.",
    ],
  ),
  athletics: uses(
    [
      "Corrida",
      "",
      false,
      "Ação completa: avança tantos quadrados de 1,5 m quanto o resultado do teste (+/–2 por 1,5 m de deslocamento acima ou abaixo de 9 m). Só em linha reta e sem terreno difícil. Dura 1 + Con rodadas; depois, teste de Fortitude por rodada (CD 15 +1 por teste) ou fica fatigado.",
    ],
    [
      "Escalar",
      "10/15/20/25",
      false,
      "Ação de movimento. CD 10 com apoios, 15 árvore, 20 muro com reentrâncias, 25 muro liso. Passou: avança metade do deslocamento; falhou por 5 ou mais: cai. Dá para sofrer –5 e avançar tudo. Você fica desprevenido ao escalar e pode tentar segurar quem caiu (CD da superfície +10).",
    ],
    [
      "Natação",
      "10/15/20",
      false,
      "Ação de movimento ao começar o turno na água: CD 10 calma, 15 agitada, 20+ tempestuosa. Falhou por 5 ou mais: afunda. Submerso, prende o fôlego por 1 + Con rodadas, depois Fortitude por rodada. Sofre penalidade de armadura.",
    ],
    [
      "Saltar",
      "",
      false,
      "Parte do movimento, sem ação. Salto longo: CD 5 por quadrado de 1,5 m. Salto em altura: CD 15 por quadrado de 1,5 m. Sem 6 m de corrida, a CD sobe em +10.",
    ],
  ),
  performance: uses(
    [
      "Apresentação",
      "20",
      false,
      "Leva um dia (ou noite): ganha T$ 1d6, mais 1d6 para cada 5 pontos acima da CD. Metade em local ruim, dobro em local especialmente bom.",
    ],
    [
      "Impressionar",
      "oposto",
      false,
      "Oposto à Vontade de quem você quer impressionar. Passou: +2 em perícias de Carisma contra a pessoa no dia. Falhou: –2 e não pode tentar de novo no dia.",
    ],
  ),
  ride: uses(
    [
      "Conduzir",
      "15/25",
      false,
      "Parte do movimento. Atravessar terreno ruim ou obstáculo pequeno (CD 15) ou perigoso/grande (CD 25). Falhou: cai da montaria e sofre 1d6 de dano.",
    ],
    [
      "Galopar",
      "",
      false,
      "Ação completa: avança tantos quadrados de 1,5 m quanto o resultado do teste, com +/–2 por 1,5 m de deslocamento acima ou abaixo de 9 m.",
    ],
    [
      "Montar Rapidamente",
      "20",
      false,
      "Monta ou desmonta como ação livre. Falhou por 5 ou mais: cai no chão. Sem sela, –5 no teste.",
    ],
  ),
  knowledge: uses(
    [
      "Idiomas",
      "20",
      false,
      "Entende idiomas desconhecidos (CD 30 para exóticos ou muito antigos). Falhou por 5 ou mais: conclusão falsa.",
    ],
    [
      "Informação",
      "20/30",
      false,
      "Responde dúvidas gerais. Questões simples não exigem teste; complexas têm CD 20; mistérios e enigmas, CD 30.",
    ],
  ),
  medicine: uses(
    [
      "Cuidados Prolongados",
      "15",
      true,
      "Uma hora de tratamento: a pessoa recupera +1 PV por nível no dia. Cuida de até uma pessoa por nível seu.",
    ],
    [
      "Necropsia",
      "20/30",
      true,
      "Dez minutos examinando um cadáver para saber causa e momento da morte (CD 30 para causas raras, como veneno ou maldição).",
    ],
    [
      "Primeiros Socorros",
      "15",
      false,
      "Ação padrão para estabilizar um personagem adjacente que esteja sangrando.",
    ],
    [
      "Tratamento",
      "da doença/veneno",
      true,
      "Ação completa contra a CD da doença ou veneno com efeito contínuo. Passou: o paciente recebe +5 no próximo Fortitude contra ele. Exige maleta de medicamentos (sem ela, –5). Em si mesmo, –5.",
    ],
  ),
  diplomacy: uses(
    [
      "Barganha",
      "oposto",
      false,
      "Oposto à Vontade do negociante. Passou: preço muda 10% a seu favor (20% se passar por 10 ou mais). Falhou por 5 ou mais: ofende e ele não negocia por uma semana.",
    ],
    [
      "Mudar Atitude",
      "oposto",
      false,
      "Oposto à Vontade do alvo; leva um minuto (ou –10 para fazer como ação completa). Passou: muda a atitude uma categoria (duas se passar por 10 ou mais). Falhou por 5 ou mais: muda na direção oposta. Uma vez por dia por alvo.",
    ],
    [
      "Persuasão",
      "20",
      false,
      "Convence alguém a fazer algo, como responder ou prestar um favor. –5 se for custoso e –10 (ou falha automática) se for perigoso. Pode ser oposto à Vontade; leva um minuto ou mais.",
    ],
  ),
  deception: uses(
    [
      "Disfarce",
      "oposto",
      false,
      "Oposto à Percepção de quem prestar atenção. Disfarces complexos dão –5; imitar alguém específico dá +10 à Percepção de quem o conhece. Leva dez minutos e exige estojo de disfarces (sem ele, –5).",
    ],
    [
      "Falsificação",
      "oposto",
      false,
      "Oposto à Percepção de quem examinar o documento. Documento complexo ou com assinatura/carimbo específico: –10. Com Ofício, pode falsificar outros objetos.",
    ],
    [
      "Fintar",
      "oposto",
      false,
      "Ação padrão, oposto ao Reflexos de um ser em alcance curto. Passou: ele fica desprevenido contra seu próximo ataque até o fim do seu próximo turno.",
    ],
    [
      "Insinuação",
      "20",
      false,
      "Transmite uma mensagem sem que outros entendam. Falhou por 5 ou mais: o receptor entende outra coisa. Terceiros podem tentar Intuição oposta.",
    ],
    [
      "Intriga",
      "20/30",
      false,
      "Espalha uma fofoca (CD 30 se muito improvável). Leva um dia ou mais. Falhou por 5 ou mais: o alvo descobre. Alguém pode rastrear a fonte com Investigação.",
    ],
    [
      "Mentir",
      "oposto",
      false,
      "Oposto à Intuição da vítima. Mentiras muito implausíveis dão –10.",
    ],
  ),
  fortitude: uses([
    "Resistência e Fôlego",
    "do efeito",
    false,
    "Resiste a efeitos que exigem vitalidade, como doenças e venenos. Também mantém o fôlego ao correr ou ficar sem respirar (CD 15 +1 por teste anterior).",
  ]),
  stealth: uses(
    [
      "Esconder-se",
      "oposto",
      false,
      "Ação livre, só no fim do turno e em local onde dê para se esconder. Oposto à Percepção de quem possa notar; quem falha não o percebe (camuflagem total). –5 se se moveu (evitável movendo-se à metade) e –20 se atacou ou fez algo chamativo.",
    ],
    [
      "Seguir",
      "oposto",
      false,
      "Oposto à Percepção de quem é seguido. –5 sem esconderijos; a vítima ganha +5 se tomar precauções. Falhou: ela o percebe na metade do caminho.",
    ],
  ),
  war: uses(
    [
      "Analisar Terreno",
      "20",
      false,
      "Ação de movimento: descobre uma vantagem do campo de batalha, como cobertura, camuflagem ou terreno elevado.",
    ],
    [
      "Plano de Ação",
      "20",
      false,
      "Ação padrão: orienta um aliado em alcance médio, que recebe +5 na Iniciativa. Se passar a sua e ainda não tiver agido, age logo após o seu turno e mantém a nova ordem.",
    ],
  ),
  initiative: uses([
    "Iniciativa",
    "",
    false,
    "Define a ordem de ação no começo de uma cena de combate: cada personagem faz um teste e age em ordem decrescente.",
  ]),
  intimidation: uses(
    [
      "Assustar",
      "oposto",
      false,
      "Ação padrão, oposto à Vontade de uma criatura em alcance curto. Passou: ela fica abalada pela cena (apavorada por uma rodada se passar por 10 ou mais). É efeito de medo.",
    ],
    [
      "Coagir",
      "oposto",
      false,
      "Oposto à Vontade de uma criatura inteligente adjacente (Int –3 ou mais). Passou: ela obedece uma ordem. Algo perigoso ou contra a natureza dá +5 a ela. Leva um minuto ou mais e deixa o alvo hostil.",
    ],
  ),
  insight: uses(
    [
      "Perceber Mentira",
      "oposto",
      false,
      "Descobre se alguém está mentindo (oposto ao teste de Enganação).",
    ],
    [
      "Pressentimento",
      "20",
      true,
      "Analisa uma pessoa (índole) ou situação (algo anormal). Indica que há algo errado, mas não a causa.",
    ],
  ),
  investigation: uses(
    [
      "Interrogar",
      "20/30",
      false,
      "Descobre informações perguntando por aí: gerais sem teste, restritas CD 20, confidenciais CD 30. Gasta uma hora e T$ 3d6.",
    ],
    [
      "Procurar",
      "15/20/30",
      false,
      "Examina um local: CD 15 item no meio de bagunça, 20 item escondido, 30 muito bem escondido. De uma ação completa a um dia. Também acha armadilhas e rastros.",
    ],
  ),
  gambling: uses([
    "Apostar",
    "",
    false,
    "Paga T$ 1d10 por uma noite e consulta a tabela: 9 ou menos nada; 10–14 metade; 15–19 empate; 20–29 dobro; 30–39 triplo; 40+ quíntuplo. O mestre pode variar a aposta.",
  ]),
  thievery: uses(
    [
      "Abrir Fechadura",
      "20/25/30",
      false,
      "Ação completa com gazua (sem ela, –5). CD 20 simples, 25 média, 30 superior.",
    ],
    [
      "Ocultar",
      "oposto",
      false,
      "Ação padrão para esconder um objeto em você, oposto à Percepção de quem veja. Objetos discretos +5, grandes –5; quem revista ganha +10.",
    ],
    [
      "Punga",
      "20",
      false,
      "Ação padrão para pegar ou plantar um objeto em outra pessoa. A vítima faz Percepção contra o seu resultado e, se passar, percebe a tentativa.",
    ],
    [
      "Sabotar",
      "20/30",
      false,
      "Desabilita um dispositivo mecânico: simples CD 20, complexo CD 30. Falhou por 5 ou mais: algo sai errado. Leva 1d4 rodadas (ou ação completa com –5).",
    ],
  ),
  fight: uses([
    "Ataque Corpo a Corpo",
    "Defesa do alvo",
    false,
    "Usada nos ataques corpo a corpo. Acertando, causa o dano da arma. Regras completas de combate no Capítulo 5.",
  ]),
  mysticism: uses(
    [
      "Detectar Magia",
      "15",
      false,
      "Ação completa: detecta presença e intensidade de auras mágicas em alcance curto (não a localização). Barreiras impõem –5 (madeira ou pedra) ou –10 (ferro ou chumbo).",
    ],
    [
      "Identificar Criatura",
      "15 + ND",
      false,
      "Ação padrão sobre uma criatura mágica visível: lembra uma característica, mais uma por 5 pontos acima da CD. Falhou por 5 ou mais: conclusão errada.",
    ],
    [
      "Identificar Item Mágico",
      "20/25/30",
      false,
      "Uma hora (ou ação completa com –10): CD 20 item menor, 25 médio, 30 maior.",
    ],
    [
      "Identificar Magia",
      "15 + PM",
      false,
      "Reação: adivinha a magia lançada por gestos e palavras (CD 15 + custo em PM).",
    ],
    [
      "Informação",
      "20/30",
      false,
      "Dúvidas sobre magias, itens mágicos, fenômenos sobrenaturais, runas, profecias, planos. Complexas CD 20; mistérios CD 30.",
    ],
    [
      "Lançar Magia de Armadura",
      "20 + PM",
      false,
      "Lançar magia arcana de armadura exige teste, com penalidade de armadura. Falhou: a magia não funciona, mas gasta PM.",
    ],
  ),
  nobility: uses(
    [
      "Etiqueta",
      "15",
      false,
      "Saber se portar em ambientes aristocráticos, como bailes e audiências.",
    ],
    [
      "Informação",
      "20/30",
      false,
      "Dúvidas sobre leis, tradições, linhagens e heráldica. Complexas CD 20; mistérios CD 30.",
    ],
  ),
  craft: uses(
    [
      "Consertar",
      "do item",
      false,
      "Mesma CD de fabricar. Cada tentativa leva uma hora e custa um décimo do preço; se falhar, perde tempo e dinheiro.",
    ],
    [
      "Fabricar",
      "15/20",
      false,
      "Matéria-prima custa um terço do preço. Tempo: um dia para consumíveis, uma semana para não consumíveis comuns, um mês para superiores/mágicos. CD 15 itens simples, 20 complexos. Em consumíveis, –5 para fazer duas unidades.",
    ],
    [
      "Identificar",
      "20",
      false,
      "Ação completa para identificar itens raros e exóticos do seu Ofício: propriedades e preço.",
    ],
    [
      "Sustento",
      "15",
      false,
      "Uma semana de trabalho: ganha T$ 1, mais T$ 1 por ponto acima da CD. Cada Ofício exige instrumentos próprios (sem eles, –5).",
    ],
  ),
  perception: uses(
    [
      "Observar",
      "15–30",
      false,
      "Vê coisas discretas ou escondidas. Para pessoas/itens escondidos, a CD é o teste de Furtividade ou Ladinagem. Também lê lábios (CD 20).",
    ],
    [
      "Ouvir",
      "0/15/20",
      false,
      "Conversa casual CD 0, sussurros CD 15, criaturas invisíveis CD 20. Do outro lado de uma porta, +10. Dormindo, –10 (sucesso acorda).",
    ],
  ),
  piloting: uses([
    "Conduzir Veículo",
    "15/25",
    false,
    "Ações simples não exigem teste. Em situações ruins, ação de movimento e teste contra CD 15 por turno ou cena (25 em situações extremas). Falhou: avança metade; por 5 ou mais: acidente.",
  ]),
  aim: uses([
    "Ataque à Distância",
    "Defesa do alvo",
    false,
    "Usada nos ataques à distância. Acertando, causa o dano da arma. Regras completas no Capítulo 5.",
  ]),
  reflexes: uses([
    "Resistência e Fintas",
    "do efeito",
    false,
    "Resiste a efeitos que exigem reação rápida, como armadilhas e explosões. Também evita fintas.",
  ]),
  religion: uses(
    [
      "Identificar Criatura",
      "15 + ND",
      false,
      "Identifica criaturas de origem divina (anjos, demônios, alguns mortos-vivos e construtos). Veja Misticismo.",
    ],
    [
      "Identificar Item Mágico",
      "20/25/30",
      false,
      "Identifica itens mágicos de origem divina. Veja Misticismo.",
    ],
    [
      "Informação",
      "20/30",
      false,
      "Dúvidas sobre deuses, profecias, planos de existência. Complexas CD 20; mistérios CD 30.",
    ],
    [
      "Rito",
      "20",
      false,
      "Realiza cerimônias religiosas (batizado, casamento, funeral) e penitência para devotos que descumpriram Obrigações & Restrições, com sacrifício de T$ 100 por nível ou missão sagrada.",
    ],
  ),
  survival: uses(
    [
      "Acampamento",
      "15/20/25/30",
      false,
      "Abrigo e alimento por um dia: CD 15 planícies e colinas, 20 florestas e pântanos, 25 desertos e montanhas, 30 regiões planares ou Tormenta. Terreno árido ou clima ruim: –5 cumulativo. Exige equipamento de viagem (sem ele, –5).",
    ],
    [
      "Identificar Criatura",
      "15 + ND",
      false,
      "Identifica um animal ou monstro. Veja Misticismo.",
    ],
    [
      "Orientar-se",
      "15–30",
      false,
      "Um teste por dia em jornadas perigosas. Passou: avança o deslocamento normal; falhou: metade; por 5 ou mais: se perde.",
    ],
    [
      "Rastrear",
      "15/20/25",
      true,
      "CD 15 solo macio, 20 comum, 25 duro. –5 para grupos grandes ou criaturas Enormes/Colossais, +5 com visibilidade precária, +1 por dia desde a criação dos rastros. Deslocamento reduzido à metade.",
    ],
  ),
  will: uses([
    "Resistência Mental",
    "do efeito",
    false,
    "Resiste a efeitos que exigem determinação, como intimidação e encantamentos. Conta como teste de resistência.",
  ]),
});

export function getSkillUses(skillId: string) {
  return skillUses[skillId] || [];
}
