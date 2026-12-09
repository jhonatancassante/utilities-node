// Os Antigos Deuses (Deuses de Arton, pp. 238–245): cinco deuses maiores que
// caíram. O livro os apresenta só como história e papel atual; não há regras
// de devoção para eles ("regras para devotos dos deuses caídos estão em outros
// materiais"). Por isso são apenas consulta e NÃO entram no catálogo `deities`.
export const ancientGods = Object.freeze([
  {
    id: "glorienn",
    name: "Glórienn",
    title: "Deusa dos Elfos",
    sourcePage: 238,
    otherNames: [
      "Deusa dos Elfos e da Perfeição",
      "Sylvara (fadas)",
      "Nimriel (elfos-do-mar)",
      "Vaelyndra (dragões)",
      "Elariel (gnolls)",
      "Thutrialda (hobgoblins)",
    ],
    holySymbol: "Um arco e uma flecha dourados.",
    fate: "Perdeu a divindade (antes foi deusa menor e escrava de Tauron). Hoje é mortal.",
    summary:
      "Criadora dos elfos e a mais vaidosa do Panteão, perdeu o status divino depois da queda de Lenórienn e da Tormenta. Seus devotos atuais não recebem poderes; alguns se dizem seus últimos paladinos.",
  },
  {
    id: "keenn",
    name: "Keenn",
    title: "Deus da Guerra",
    sourcePage: 240,
    otherNames: [
      "Hullaim (anões)",
      "Glada (minotauros)",
      "Hrumork (orcs)",
      "Gorak (povos bárbaros)",
    ],
    holySymbol: null,
    fate: "Morto em duelo por Mestre Arsenal, que assumiu o posto de Deus da Guerra.",
    summary:
      "Deus sanguinário e popular entre as nações, rival de Khalmyr. Segundo as escrituras de Arsenal, orquestrou a própria derrota para preparar Arton contra um perigo futuro. Seus devotos restantes diminuem, e muitos clérigos migraram para Arsenal.",
  },
  {
    id: "ragnar",
    name: "Ragnar",
    title: "Deus da Morte",
    sourcePage: 241,
    otherNames: [
      "Deus dos Bugbears",
      "Deus da Morte dos Goblinoides",
      "Leen (humanos)",
      "Krogathar (elfos)",
      "Rakur (anões)",
      "Morkhul (gnolls)",
      "Maz'korak (trogs)",
    ],
    holySymbol: null,
    fate: "Morto por um fragmento da Flecha de Fogo; Thwor ascendeu como Deus dos Goblinoides.",
    summary:
      "Deus menor dos bugbears que se tornou o principal dos goblinoides com a Aliança Negra. Sua morte deixou Arton sem mortes por um período, e a Morte deixou de ser um conceito cultuado por si só. Seitas ainda o adoram sem receber poderes.",
  },
  {
    id: "tauron",
    name: "Tauron",
    title: "Deus da Força",
    sourcePage: 242,
    otherNames: [
      "Deus dos Minotauros",
      "Deus da Coragem",
      "Grande Rei Horkkon (orcs e gigantes)",
      "Li-Chak (trogs)",
    ],
    holySymbol: null,
    fate: "Morto no combate contra Aharadak, que ascendeu como Deus da Tormenta.",
    summary:
      "Criador dos minotauros e líder do Panteão após a abdicação de Khalmyr, sustentou o Império de Tauron. Seu corpo jaz em Tiberus, e fúrias de Tauron rondam a região. A religião persiste entre estoicos e entre minotauros malignos.",
  },
  {
    id: "tilliann",
    name: "Tilliann",
    title: "Deus dos Gnomos",
    sourcePage: 243,
    otherNames: [
      "Deus da Criatividade",
      "O Primeiro Rebelde",
      "Fizzlawack (gnomos de outros mundos)",
      "CraereThei-Otita (kliren)",
    ],
    holySymbol: null,
    fate: 'Privado da divindade após a Revolta dos Três. Hoje vive como mortal, o "Herói Louco".',
    summary:
      "O deus mais inquisitivo, criou os gnomos e, com Valkaria e Kallyadranoch, os lefeu. Punido por Khalmyr e Nimb, vaga como um mendigo junto à estátua de Valkaria; os kliren descendem dos gnomos. O livro não registra devotos hoje.",
  },
]);
