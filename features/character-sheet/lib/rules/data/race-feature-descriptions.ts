import type { FeatureDescriptions } from "./class-feature-descriptions.ts";
import { threatsOfArtonRaceFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/race-feature-descriptions.ts";
import { heroesOfArtonRaceFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-feature-descriptions.ts";

const baseRaceFeatureDescriptions: FeatureDescriptions = Object.freeze({
  versatile: {
    name: "Versátil",
    description:
      "Você se torna treinado em duas perícias à sua escolha, que não precisam pertencer à lista da sua classe. Pode trocar uma dessas perícias por um poder geral.",
  },
  "rock-knowledge": {
    name: "Conhecimento das Rochas",
    description:
      "Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo.",
  },
  "slow-and-steady": {
    name: "Devagar e Sempre",
    description:
      "Seu deslocamento é 6 m, mas não é reduzido pelo uso de armadura ou pelo excesso de carga.",
  },
  "tough-as-stone": {
    name: "Duro como Pedra",
    description: "Você recebe +3 PV no 1º nível e +1 PV por nível seguinte.",
  },
  "heredrimm-tradition": {
    name: "Tradição de Heredrimm",
    description:
      "Machados, martelos, marretas e picaretas são armas simples para você. Além disso, recebe +2 em testes de ataque com essas armas.",
  },
  "friend-of-plants": {
    name: "Amiga das Plantas",
    description:
      "Você pode lançar Controlar Plantas usando Sabedoria como atributo-chave. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  },
  "allihanna-armor": {
    name: "Armadura de Allihanna",
    description:
      "Como ação de movimento, gaste 1 PM para transformar sua pele em casca de árvore e receber +2 na Defesa até o fim da cena.",
  },
  "wild-empathy": {
    name: "Empatia Selvagem",
    description:
      "Você pode se comunicar com animais por linguagem corporal e vocalizações. Pode usar Adestramento para mudar a atitude e persuadir animais; se receber a habilidade novamente, recebe +2 em Adestramento.",
  },
  "grace-of-glorienn": {
    name: "Graça de Glórienn",
    description: "Seu deslocamento é 12 m, em vez dos 9 m normais.",
  },
  "magical-blood": {
    name: "Sangue Mágico",
    description: "Você recebe +1 PM por nível.",
  },
  "elven-senses": {
    name: "Sentidos Élficos",
    description:
      "Você recebe visão na penumbra e +2 em testes de Misticismo e Percepção.",
  },
  ingenious: {
    name: "Engenhoso",
    description:
      "Você não sofre penalidades em testes de perícia por não usar ferramentas. Se usar a ferramenta necessária, recebe +2 no teste.",
  },
  spelunker: {
    name: "Espelunqueiro",
    description:
      "Você recebe visão no escuro e deslocamento de escalada igual ao seu deslocamento terrestre.",
  },
  "slender-pest": {
    name: "Peste Esguia",
    description:
      "Seu tamanho é Pequeno, mas seu deslocamento permanece em 9 m.",
  },
  "street-rat": {
    name: "Rato das Ruas",
    description:
      "Você recebe +2 em testes de Fortitude. Sua recuperação de PV e PM nunca é inferior ao seu nível.",
  },
  "spawn-of-tormenta": {
    name: "Cria da Tormenta",
    description:
      "Você é uma criatura do tipo monstro e recebe +5 em testes de resistência contra efeitos causados por lefeu e pela Tormenta.",
  },
  deformity: {
    name: "Deformidade",
    description:
      "Você recebe +2 em duas perícias à sua escolha. Cada um desses bônus conta como um poder da Tormenta, mas não causa perda de Carisma. Você pode trocar um desses bônus por um poder da Tormenta à sua escolha; esse poder também não causa perda de Carisma.",
  },
  horns: {
    name: "Chifres",
    description:
      "Você possui chifres como arma natural (1d6 de dano, crítico x2, perfuração). Uma vez por rodada, depois de atacar com outra arma usando a ação agredir, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.",
  },
  "rigid-hide": {
    name: "Couro Rígido",
    description: "Sua pele resistente concede +1 na Defesa.",
  },
  scent: {
    name: "Faro",
    description:
      "Seu olfato apurado impede que você fique desprevenido contra inimigos em alcance curto que não possa perceber. Camuflagem total contra você causa apenas 20% de chance de falha.",
  },
  "fear-of-heights": {
    name: "Medo de Altura",
    description:
      "Se estiver adjacente a uma queda de 3 m ou mais, como um buraco ou penhasco, você fica abalado.",
  },
  wishes: {
    name: "Desejos",
    description:
      "Se lançar uma magia que alguém tenha pedido desde seu último turno, o custo diminui em 1 PM. Fazer um desejo ao qareen é uma ação livre.",
  },
  "elemental-resistance": {
    name: "Resistência Elemental",
    description:
      "Escolha um tipo de dano conforme sua ascendência: frio, eletricidade, fogo, ácido, luz ou trevas. Você recebe redução de dano 10 contra esse tipo.",
  },
  "mystic-tattoo": {
    name: "Tatuagem Mística",
    description:
      "Escolha uma magia de 1º círculo. Você pode lançá-la usando Carisma como atributo-chave; se aprender essa magia novamente, seu custo diminui em 1 PM.",
  },
  chassis: {
    name: "Chassi",
    description:
      "Seu deslocamento é 6 m e não é reduzido por armadura ou excesso de carga. Você recebe +2 na Defesa, mas sofre penalidade de armadura –2. Vestir ou remover uma armadura leva um dia; por ser acoplada, ela não conta no limite de itens que pode usar, embora você ainda só possa usar uma armadura.",
  },
  "artificial-creature": {
    name: "Criatura Artificial",
    description:
      "Você é um construto, recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos e de veneno. Não precisa respirar, alimentar-se ou dormir, mas não se beneficia de cura mundana nem de itens de alimentação. Precisa ficar inerte por oito horas por dia para recarregar; recupera PV e PM normalmente, sem ser afetado por condições boas ou ruins de descanso. Cura não funciona em você, mas Ofício (artesão) pode substituí-la.",
  },
  "created-purpose": {
    name: "Propósito de Criação",
    description:
      "Você foi construído pronto para uma finalidade específica e não teve infância. Não escolhe uma origem, mas recebe um poder geral à sua escolha.",
  },
  "elemental-source": {
    name: "Fonte Elemental",
    description:
      "Escolha água (frio), ar (eletricidade), fogo ou terra (ácido). Você é imune ao tipo de dano escolhido; se sofrer dano mágico desse tipo, em vez disso recupera PV iguais à metade do dano.",
  },
  thrower: {
    name: "Arremessador",
    description:
      "Quando faz um ataque à distância com funda ou arma de arremesso, o dano aumenta em um passo.",
  },
  "small-and-stout": {
    name: "Pequeno e Rechonchudo",
    description:
      "Seu tamanho é Pequeno e seu deslocamento é 6 m. Você recebe +2 em Enganação e pode usar Destreza como atributo-chave de Atletismo, em vez de Força.",
  },
  "saving-luck": {
    name: "Sorte Salvadora",
    description:
      "Quando faz um teste de resistência, pode gastar 1 PM para rolar o teste novamente.",
  },
  hybrid: {
    name: "Híbrido",
    description:
      "Você se torna treinado em uma perícia à sua escolha, que não precisa pertencer à lista da sua classe.",
  },
  ingenuity: {
    name: "Engenhosidade",
    description:
      "Quando faz um teste de perícia, pode gastar 2 PM para somar seu modificador de Inteligência ao resultado. Não pode usar essa habilidade em testes de ataque; se recebê-la novamente, seu custo diminui em 1 PM.",
  },
  "fragile-bones": {
    name: "Ossos Frágeis",
    description:
      "Você sofre 1 ponto de dano adicional por dado de dano de impacto.",
  },
  vanguard: {
    name: "Vanguardista",
    description:
      "Você recebe proficiência em armas de fogo e +2 em Ofício, em uma especialidade à sua escolha.",
  },
  "spawn-of-megalokk": {
    name: "Cria de Megalokk",
    description:
      "Você é uma criatura do tipo monstro e recebe visão no escuro.",
  },
  "venomous-nature": {
    name: "Natureza Venenosa",
    description:
      "Você recebe +5 em testes de resistência contra veneno. Como ação de movimento e gastando 1 PM, pode envenenar uma arma que esteja usando; o próximo ataque que acertar causa perda de 1d12 PV. O veneno termina após esse acerto ou no fim da cena.",
  },
  "stunning-gaze": {
    name: "Olhar Atordoante",
    description:
      "Como ação de movimento, gaste 1 PM para escolher uma criatura em alcance curto. Ela deve passar em um teste de Fortitude (CD baseada em Carisma) ou ficará atordoada por uma rodada. Uma criatura só pode ser afetada uma vez por cena.",
  },
  "bone-armor": {
    name: "Armadura Óssea",
    description:
      "Você recebe redução de dano 5 contra dano de corte, frio e perfuração.",
  },
  "posthumous-memory": {
    name: "Memória Póstuma",
    description:
      "Você se torna treinado em uma perícia ou recebe um poder geral à sua escolha. Como alternativa, pode ser um osteon de outra raça humanoide que não seja humana: nesse caso, recebe uma habilidade dessa raça e, se ela não for Média, também recebe sua categoria de tamanho.",
  },
  "skeletal-nature": {
    name: "Natureza Esquelética",
    description:
      "Você é um morto-vivo, recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno. Não precisa respirar, alimentar-se ou dormir. Magias de cura de luz causam dano a você; itens de alimentação não o beneficiam, mas dano de trevas recupera seus PV.",
  },
  "price-of-undeath": {
    name: "Preço da Não Vida",
    description:
      "Você precisa passar oito horas sob a luz das estrelas ou no subterrâneo. Assim, recupera PV e PM por descanso em condições normais e não é afetado por condições boas ou ruins de descanso. Caso contrário, sofre os efeitos de fome.",
  },
  "song-of-the-seas": {
    name: "Canção dos Mares",
    description:
      "Escolha duas magias entre Amedrontar, Comando, Despedaçar, Enfeitiçar, Hipnotismo e Sono. Você pode lançá-las usando Carisma como atributo-chave; se aprender uma delas novamente, seu custo diminui em 1 PM.",
  },
  "master-of-the-trident": {
    name: "Mestre do Tridente",
    description:
      "Para você, o tridente é uma arma simples. Além disso, recebe +2 nas rolagens de dano com azagaias, lanças e tridentes.",
  },
  "amphibious-transformation": {
    name: "Transformação Anfíbia",
    description:
      "Você pode respirar debaixo d'água e tem deslocamento de natação 12 m. Fora d'água, sua cauda se transforma em pernas e seu deslocamento terrestre é 9 m. Se passar mais de um dia sem contato com água, não recupera PM por descanso até voltar a ter contato com ela.",
  },
  "butterfly-wings": {
    name: "Asas de Borboleta",
    description:
      "Seu tamanho é Minúsculo e você pode pairar a 1,5 m do chão com deslocamento 9 m, ignorando terreno difícil e sofrendo dano de queda apenas se estiver inconsciente. Você pode gastar 1 PM por rodada para voar com deslocamento 12 m.",
  },
  "nature-spirit": {
    name: "Espírito da Natureza",
    description:
      "Você é uma criatura do tipo espírito, recebe visão na penumbra e pode falar livremente com animais.",
  },
  "faerie-magic": {
    name: "Magia das Fadas",
    description:
      "Escolha duas magias entre Criar Ilusão, Enfeitiçar, Luz e Sono. Você pode lançá-las usando Carisma como atributo-chave; Luz é lançada como magia arcana. Se aprender uma delas novamente, seu custo diminui em 1 PM.",
  },
  "divine-heritage": {
    name: "Herança Divina",
    description:
      "Você é uma criatura do tipo espírito e recebe visão no escuro.",
  },
  "holy-light": {
    name: "Luz Sagrada (Aggelus)",
    description:
      "Você recebe +2 em Diplomacia e Intuição. Também pode lançar Luz como magia divina usando Carisma; se aprender essa magia novamente, seu custo diminui em 1 PM.",
  },
  "unholy-shadows": {
    name: "Sombras Profanas (Sulfure)",
    description:
      "Você recebe +2 em Enganação e Furtividade. Também pode lançar Escuridão como magia divina usando Inteligência; se aprender essa magia novamente, seu custo diminui em 1 PM.",
  },
  "foul-odor": {
    name: "Mau Cheiro",
    description:
      "Como ação padrão, gaste 2 PM para expelir um gás fétido. Criaturas em alcance curto, exceto trogs, fazem Fortitude contra veneno (CD baseada em Constituição); quem falhar fica enjoado por 1d6 rodadas. Quem passar fica imune a essa habilidade por um dia.",
  },
  bite: {
    name: "Mordida",
    description:
      "Você possui uma mordida como arma natural (1d6 de dano, crítico x2, perfuração). Uma vez por rodada, depois de atacar com outra arma usando a ação agredir, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.",
  },
  reptilian: {
    name: "Reptiliano",
    description:
      "Você é uma criatura do tipo monstro, recebe visão no escuro e +1 na Defesa. Se estiver sem armadura ou roupas pesadas, recebe +5 em Furtividade.",
  },
  "cold-blooded": {
    name: "Sangue Frio",
    description:
      "Você sofre 1 ponto de dano adicional por dado de dano de frio.",
  },
});

export const raceFeatureDescriptions: FeatureDescriptions = Object.freeze({
  ...baseRaceFeatureDescriptions,
  ...threatsOfArtonRaceFeatureDescriptions,
  ...heroesOfArtonRaceFeatureDescriptions,
});
