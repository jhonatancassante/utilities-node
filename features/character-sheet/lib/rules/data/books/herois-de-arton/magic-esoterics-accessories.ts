import type {
  EquipmentItem,
  ItemEffects,
  ItemRow,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Esotéricos e acessórios mágicos específicos (Tabelas 3-11 e 3-12, pp. 262–268).
// [id, nome, categoria, preço, espaços, página]. `grade` é a classe do item.
const heroesMagicEsotericsAccessoriesRows: ItemRow[] = [
  ["cajado-das-mares", "Cajado das Marés", "magic-esoteric", 27000, null, 262],
  ["calice-sagrado", "Cálice Sagrado", "magic-esoteric", 150000, null, 262],
  [
    "relogio-do-arcanista",
    "Relógio do Arcanista",
    "magic-esoteric",
    60000,
    null,
    262,
  ],
  ["varinha-milenar", "Varinha Milenar", "magic-esoteric", 200000, null, 262],
  [
    "algibeira-mordedora",
    "Algibeira Mordedora",
    "magic-accessory",
    1000,
    null,
    263,
  ],
  [
    "algibeira-provedora",
    "Algibeira Provedora",
    "magic-accessory",
    6000,
    null,
    263,
  ],
  [
    "ampulheta-da-harmonia-temporal",
    "Ampulheta da Harmonia Temporal",
    "magic-accessory",
    10500,
    null,
    263,
  ],
  [
    "amuleto-da-visao-eterea",
    "Amuleto da Visão Etérea",
    "magic-accessory",
    3000,
    null,
    263,
  ],
  [
    "amuleto-do-amparo",
    "Amuleto do Amparo",
    "magic-accessory",
    10500,
    null,
    263,
  ],
  [
    "anel-da-beleza-ilusoria",
    "Anel da Beleza Ilusória",
    "magic-accessory",
    21000,
    null,
    263,
  ],
  [
    "anel-da-chama-dancante",
    "Anel da Chama Dançante",
    "magic-accessory",
    30000,
    null,
    263,
  ],
  [
    "anel-da-protecao-mental",
    "Anel da Proteção Mental",
    "magic-accessory",
    9000,
    null,
    263,
  ],
  [
    "anel-do-pacto-oneroso",
    "Anel do Pacto Oneroso",
    "magic-accessory",
    15000,
    null,
    263,
  ],
  [
    "bastao-da-grande-harmonia",
    "Bastão da Grande Harmonia",
    "magic-accessory",
    25500,
    null,
    263,
  ],
  [
    "bastao-do-sonhador",
    "Bastão do Sonhador",
    "magic-accessory",
    21000,
    null,
    263,
  ],
  ["berco-das-fadas", "Berço das Fadas", "magic-accessory", 9000, null, 263],
  [
    "botas-do-andarilho-das-sombras",
    "Botas do Andarilho das Sombras",
    "magic-accessory",
    15000,
    null,
    263,
  ],
  [
    "bracadeiras-da-forca-do-colosso",
    "Braçadeiras da Força do Colosso",
    "magic-accessory",
    120000,
    null,
    264,
  ],
  [
    "bracelete-do-coracao-vivaz",
    "Bracelete do Coração Vivaz",
    "magic-accessory",
    27000,
    null,
    264,
  ],
  [
    "braceletes-da-amizade-intensa",
    "Braceletes da Amizade Intensa",
    "magic-accessory",
    36000,
    null,
    264,
  ],
  [
    "caixa-dos-ecos-perdidos",
    "Caixa dos Ecos Perdidos",
    "magic-accessory",
    10500,
    null,
    264,
  ],
  ["calice-das-mares", "Cálice das Marés", "magic-accessory", 15000, null, 264],
  ["capa-nebulosa", "Capa Nebulosa", "magic-accessory", 16500, null, 264],
  [
    "chapeu-dos-truques-infinitos",
    "Chapéu dos Truques Infinitos",
    "magic-accessory",
    9000,
    null,
    264,
  ],
  ["chapeu-pensador", "Chapéu Pensador", "magic-accessory", 30000, null, 265],
  ["chave-dos-planos", "Chave dos Planos", "magic-accessory", 60000, null, 265],
  [
    "cinto-da-desmaterializacao",
    "Cinto da Desmaterialização",
    "magic-accessory",
    60000,
    null,
    265,
  ],
  [
    "cinto-da-flecha-veloz",
    "Cinto da Flecha Veloz",
    "magic-accessory",
    30000,
    null,
    265,
  ],
  [
    "cinto-da-leveza-graciosa",
    "Cinto da Leveza Graciosa",
    "magic-accessory",
    9000,
    null,
    265,
  ],
  [
    "cinto-dos-caminhos-cruzados",
    "Cinto dos Caminhos Cruzados",
    "magic-accessory",
    15000,
    null,
    265,
  ],
  [
    "cinturao-do-trobo",
    "Cinturão do Trobo",
    "magic-accessory",
    3000,
    null,
    265,
  ],
  [
    "colar-da-furia-monstruosa",
    "Colar da Fúria Monstruosa",
    "magic-accessory",
    21000,
    null,
    265,
  ],
  [
    "colar-da-perseveranca",
    "Colar da Perseverança",
    "magic-accessory",
    10500,
    null,
    265,
  ],
  ["colar-do-tirano", "Colar do Tirano", "magic-accessory", 10500, null, 266],
  [
    "colar-das-bolas-de-fogo",
    "Colar das Bolas de Fogo",
    "magic-accessory",
    12000,
    null,
    266,
  ],
  [
    "coracao-do-inverno",
    "Coração do Inverno",
    "magic-accessory",
    45000,
    null,
    266,
  ],
  [
    "corda-da-resignacao",
    "Corda da Resignação",
    "magic-accessory",
    7500,
    null,
    266,
  ],
  [
    "coroa-da-floresta-sussurrante",
    "Coroa da Floresta Sussurrante",
    "magic-accessory",
    21000,
    null,
    266,
  ],
  [
    "coroa-da-majestade-distorcida",
    "Coroa da Majestade Distorcida",
    "magic-accessory",
    25500,
    null,
    266,
  ],
  [
    "cristal-da-voz-silenciosa",
    "Cristal da Voz Silenciosa",
    "magic-accessory",
    9000,
    null,
    267,
  ],
  [
    "cristal-do-tempo-celere",
    "Cristal do Tempo Célere",
    "magic-accessory",
    9000,
    null,
    267,
  ],
  [
    "elixir-da-eternidade",
    "Elixir da Eternidade",
    "magic-accessory",
    3000,
    null,
    267,
  ],
  [
    "elixir-da-mente-dividida",
    "Elixir da Mente Dividida",
    "magic-accessory",
    1500,
    null,
    267,
  ],
  [
    "espelho-da-verdade",
    "Espelho da Verdade",
    "magic-accessory",
    21000,
    null,
    267,
  ],
  [
    "espelho-do-outro-lado",
    "Espelho do Outro Lado",
    "magic-accessory",
    18000,
    null,
    267,
  ],
  [
    "frigideira-do-chef-anao",
    "Frigideira do Chef Anão",
    "magic-accessory",
    24000,
    null,
    267,
  ],
  [
    "gaiola-dos-arcanos",
    "Gaiola dos Arcanos",
    "magic-accessory",
    6000,
    null,
    267,
  ],
  [
    "gema-da-profanacao",
    "Gema da Profanação",
    "magic-accessory",
    30000,
    null,
    267,
  ],
  [
    "gema-da-purificacao",
    "Gema da Purificação",
    "magic-accessory",
    18000,
    null,
    267,
  ],
  [
    "gema-da-santificacao",
    "Gema da Santificação",
    "magic-accessory",
    24000,
    null,
    267,
  ],
  [
    "instrumentos-da-celeridade",
    "Instrumentos da Celeridade",
    "magic-accessory",
    22500,
    null,
    267,
  ],
  [
    "lampada-da-ilusao-impecavel",
    "Lâmpada da Ilusão Impecável",
    "magic-accessory",
    6000,
    null,
    267,
  ],
  [
    "mascara-da-raposa",
    "Máscara da Raposa",
    "magic-accessory",
    18000,
    null,
    267,
  ],
  [
    "mascara-do-predador",
    "Máscara do Predador",
    "magic-accessory",
    22500,
    null,
    267,
  ],
  [
    "monoculo-da-franqueza",
    "Monóculo da Franqueza",
    "magic-accessory",
    4500,
    null,
    267,
  ],
  [
    "ocarina-da-melodia-distante",
    "Ocarina da Melodia Distante",
    "magic-accessory",
    9000,
    null,
    267,
  ],
  [
    "oculos-da-revelacao",
    "Óculos da Revelação",
    "magic-accessory",
    10500,
    null,
    267,
  ],
  ["olhos-do-corvo", "Olhos do Corvo", "magic-accessory", 9000, null, 267],
  [
    "papiro-das-estrelas",
    "Papiro das Estrelas",
    "magic-accessory",
    1500,
    null,
    268,
  ],
  [
    "pedra-da-passagem",
    "Pedra da Passagem",
    "magic-accessory",
    15000,
    null,
    268,
  ],
  ["pena-da-criacao", "Pena da Criação", "magic-accessory", 6000, null, 268],
  [
    "pergaminho-da-verdade-cosmica",
    "Pergaminho da Verdade Cósmica",
    "magic-accessory",
    9000,
    null,
    268,
  ],
  [
    "perola-da-nulificacao-magica",
    "Pérola da Nulificação Mágica",
    "magic-accessory",
    3000,
    null,
    268,
  ],
  [
    "pingente-da-dor-partilhada",
    "Pingente da Dor Partilhada",
    "magic-accessory",
    15000,
    null,
    268,
  ],
  [
    "saco-dos-ventos-silenciosos",
    "Saco dos Ventos Silenciosos",
    "magic-accessory",
    3000,
    null,
    268,
  ],
  [
    "sandalias-de-valkaria",
    "Sandálias de Valkaria",
    "magic-accessory",
    12000,
    null,
    268,
  ],
  [
    "tomo-da-tecnica-definitiva",
    "Tomo da Técnica Definitiva",
    "magic-accessory",
    30000,
    null,
    268,
  ],
  [
    "tomo-dos-companheiros",
    "Tomo dos Companheiros",
    "magic-accessory",
    45000,
    null,
    268,
  ],
];

const heroesMagicEsotericsAccessoriesEffects: Record<string, ItemEffects> = {
  "cajado-das-mares": {
    grade: "medium",
    effect:
      "Item mágico média. Cajado arcano glacial de coral azul. Deslocamento de natação 9m (+3m se já possui). Ação de movimento e 2 PM: redemoinho que empurra inimigos adjacentes 4,5m (Ref CD Int evita).",
  },
  "calice-sagrado": {
    grade: "major",
    effect:
      "Item mágico maior. Cálice consagrado a uma divindade, luxuoso ou humilde. O custo de suas magias divinas diminui –2 PM e seus efeitos variáveis aumentam +1 por dado.",
  },
  "relogio-do-arcanista": {
    grade: "major",
    effect:
      "Item mágico maior. Relógio de bolso de prata. Ao lançar magia arcana com execução de movimento, padrão ou completa, +4 PM a lançam como ação livre (com Magia Acelerada, o custo desse poder diminui –2 PM).",
  },
  "varinha-milenar": {
    grade: "major",
    effect:
      "Item mágico maior. Varinha arcana ancestral. A CD das magias arcanas aumenta +4 e todos os dados de dano delas sobem um passo. Se um inimigo passa na resistência contra uma magia sua, você perde 1 PV por PM gasto nela.",
  },
  "algibeira-mordedora": {
    grade: "minor",
    effect:
      "Item mágico menor. Bolsa que vira bocarra: quem tenta punga contra você sofre 6d6 de corte e fica agarrado (soltar-se: ação padrão e Acrobacia CD do item; você o libera com uma palavra de comando, ação livre).",
  },
  "algibeira-provedora": {
    grade: "minor",
    effect:
      "Item mágico menor. Ligada ao Reino de Nimb. Ação completa e 1d20: com 6 ou mais, você acha um item mundano não superior de até 1 espaço (dura até você se afastar 9m ou procurar outro); com 5 ou menos, a algibeira perde os poderes por 1 dia; com 1 natural, morde (4d6 de corte) e some.",
  },
  "ampulheta-da-harmonia-temporal": {
    grade: "medium",
    effect:
      "Item mágico média. Uma vez por dia, você realiza como ação completa uma tarefa que levaria de 1 minuto a 1 hora.",
  },
  "amuleto-da-visao-eterea": {
    grade: "minor",
    effect:
      "Item mágico menor. Resistência a ilusões +5 e você lança Visão Mística (se já conhece, como ação livre).",
  },
  "amuleto-do-amparo": {
    grade: "medium",
    effect:
      "Item mágico média. Ao ajudar em um teste, o bônus fornecido aumenta em +2.",
  },
  "anel-da-beleza-ilusoria": {
    grade: "medium",
    effect:
      "Item mágico média. +5 em perícias baseadas em Carisma, exceto Intimidação, e você lança Enfeitiçar (se já pode, custo –1 PM).",
  },
  "anel-da-chama-dancante": {
    grade: "major",
    effect:
      "Item mágico maior. Chama viva (um pequeno elemental) que atua como parceiro vigilante veterano e permite lançar Controlar Fogo (se já pode, custo –1 PM).",
  },
  "anel-da-protecao-mental": {
    grade: "minor",
    effect: "Item mágico menor. Resistência a efeitos mentais +5.",
  },
  "anel-do-pacto-oneroso": {
    grade: "medium",
    effect:
      "Item mágico média. Lança uma magia divina de até 4º círculo à escolha, sem custo em PM; a cada uso, uma penitência ou busca do mestre. Não pode lançar nova magia até cumprir a penitência anterior.",
  },
  "bastao-da-grande-harmonia": {
    grade: "medium",
    effect:
      "Item mágico média. Ação padrão e 3 PM: pulso tranquilizante em raio de 9m; criaturas que falham em Vontade (CD Sab) largam as armas e ficam pasmas por 1 rodada (uma vez por cena). Você lança Guardião Divino (se já pode, custo –1 PM).",
  },
  "bastao-do-sonhador": {
    grade: "medium",
    effect:
      "Item mágico média. Você lança Sonho. Se já pode, uma vez por mês entrega um item à pessoa ou rouba um item dela (Vontade oposto); ao sair do sonho, o item está com você.",
  },
  "berco-das-fadas": {
    grade: "minor",
    effect:
      "Item mágico menor. Saco de dormir que dá descanso confortável mesmo ao relento e, dentro dele, o efeito de Suporte Ambiental.",
  },
  "botas-do-andarilho-das-sombras": {
    grade: "medium",
    effect:
      "Item mágico média. +5 em Furtividade em ambientes urbanos ou escuros. Uma vez por dia, você lança Salto Dimensional, se houver no destino uma sombra grande o bastante.",
  },
  "bracadeiras-da-forca-do-colosso": {
    grade: "major",
    effect:
      "Item mágico maior. +4 em Força (após um dia de uso). Uma vez por cena, 5 PM aumentam o bônus para +8 por 1 rodada.",
  },
  "bracelete-do-coracao-vivaz": {
    grade: "medium",
    effect:
      "Item mágico média. +10 PV (após um dia de uso). Ao ser reduzido a 0 PV ou menos, 2 PM curam 2d8+2 PV por luz.",
  },
  "braceletes-da-amizade-intensa": {
    grade: "major",
    effect:
      "Item mágico maior. Par de braceletes: usuários se comunicam por telepatia em alcance médio (veem, ouvem e sentem o mesmo), sentem direção e distância do outro, e cura ou efeito benéfico mágico em um afeta o outro se em alcance curto. O preço é pelo par.",
  },
  "caixa-dos-ecos-perdidos": {
    grade: "medium",
    effect:
      "Item mágico média. 3 PM dão +10 em um teste de perícia baseada em Inteligência que, a critério do mestre, se relacione a um evento passado.",
  },
  "calice-das-mares": {
    grade: "medium",
    effect:
      "Item mágico média. Você lança Controlar Água (se já pode, custo –1 PM).",
  },
  "capa-nebulosa": {
    grade: "medium",
    effect:
      "Item mágico média. Camuflagem leve por escuridão ou neblina se torna total.",
  },
  "chapeu-dos-truques-infinitos": {
    grade: "minor",
    effect:
      "Item mágico menor. Você lança livremente a versão truque de qualquer magia de 1º círculo que a ofereça, mesmo sem conhecê-la.",
  },
  "chapeu-pensador": {
    grade: "major",
    effect:
      "Item mágico maior. Você recebe a habilidade Engenhosidade (Tormenta20, p. 68); se já a possui, o bônus dela aumenta em +2.",
  },
  "chave-dos-planos": {
    grade: "major",
    effect:
      "Item mágico maior. Inserida em uma porta comum, permite lançar Teletransporte ou Viagem Planar sem componente material, se houver uma porta no local de chegada.",
  },
  "cinto-da-desmaterializacao": {
    grade: "major",
    effect: "Item mágico maior. Você lança Forma Etérea, apenas em você mesmo.",
  },
  "cinto-da-flecha-veloz": {
    grade: "major",
    effect:
      "Item mágico maior. Você recebe Ataque Extra (Tormenta20, p. 66), só com armas de disparo; se já o possui, o custo para usá-lo com essas armas diminui –1 PM.",
  },
  "cinto-da-leveza-graciosa": {
    grade: "minor",
    slot: "worn",
    skillBonuses: {
      acrobatics: 5,
    },
    effect:
      "Item mágico menor. +5 em Acrobacia e efeito básico de Queda Suave permanente.",
  },
  "cinto-dos-caminhos-cruzados": {
    grade: "medium",
    effect:
      "Item mágico média. Uma vez por cena, ação de movimento e 3 PM trocam você de lugar com um aliado em alcance curto (teletransporte).",
  },
  "cinturao-do-trobo": {
    grade: "minor",
    effect:
      "Item mágico menor. +5 em Atletismo para erguer peso e +5 espaços de capacidade de carga.",
  },
  "colar-da-furia-monstruosa": {
    grade: "medium",
    effect:
      "Item mágico média. Você recebe a habilidade Fúria do bárbaro; se já a possui, os bônus em ataque e dano aumentam em +1.",
  },
  "colar-da-perseveranca": {
    grade: "medium",
    slot: "worn",
    skillBonuses: {
      will: 5,
    },
    effect:
      "Item mágico média. +5 em Vontade e +2 em todos os testes estendidos.",
  },
  "colar-do-tirano": {
    grade: "medium",
    effect:
      "Item mágico média. Conectado a coleiras (tipicamente 1d8) de escravos. Uma vez por rodada, causa 2d8+2 de eletricidade a um escravo encoleirado; remover a coleira à força causa o mesmo dano (só Dissipar Magia as destranca); dano ou efeito nocivo em você afeta todos os escravos encoleirados.",
  },
  "colar-das-bolas-de-fogo": {
    grade: "medium",
    effect:
      "Item mágico média. Cinco rubis (1d4+1 se achado em tesouro). Redução de fogo 10 e você lança Bola de Fogo (CD Int ou Car; se já pode, ganha 2 PM para aprimoramentos). Ao lançá-la, ação de movimento para quebrar um rubi: CD +2 e dados de dano +1 passo. Sem rubis, o colar perde os poderes.",
  },
  "coracao-do-inverno": {
    grade: "major",
    effect:
      "Item mágico maior. Cristal gélido. Empunhando-o, você lança Raio Polar (CD Int ou Car; se já pode, os dados de dano sobem um passo). Em aposento pequeno fechado, deixa o interior abaixo de –10ºC.",
  },
  "corda-da-resignacao": {
    grade: "minor",
    effect:
      "Item mágico menor. Quem é amarrado com ela tem a CD de Acrobacia para escapar aumentada em +20 e fica alquebrado e esmorecido.",
  },
  "coroa-da-floresta-sussurrante": {
    grade: "medium",
    effect:
      "Item mágico média. Considerado sob efeito de Voz Divina; lança Acalmar Animal e Controlar Plantas (CD Sab; se já pode, como ação de movimento).",
  },
  "coroa-da-majestade-distorcida": {
    grade: "medium",
    effect:
      "Item mágico média. +1 em Carisma (após um dia de uso); lança Comando (CD Car) como ação de movimento com +2 na CD. Quem passa uma vez no teste de resistência não pode mais ser afetado.",
  },
  "cristal-da-voz-silenciosa": {
    grade: "minor",
    effect:
      "Item mágico menor. Pingente: você fala com voz mágica audível só para quem escolher, em alcance curto, e lança magias sem precisar falar.",
  },
  "cristal-do-tempo-celere": {
    grade: "minor",
    effect:
      "Item mágico menor. Ao ser quebrado, permite um intervalo entre aventuras de 1 dia. Uso único.",
  },
  "elixir-da-eternidade": {
    grade: "minor",
    effect:
      "Item mágico menor. Ao ingerir, até o fim da aventura: resistência a trevas +5, imunidade a envelhecimento mágico e, com idades variadas (p. 288), ignora as complicações de idade.",
  },
  "elixir-da-mente-dividida": {
    grade: "minor",
    effect:
      "Item mágico menor. Até o fim da cena, uma ação de movimento e uma padrão adicionais por rodada (não cumulativo com outras ações adicionais mágicas), mas –5 em testes de perícia (exceto reações) e condição ruim para lançar magias. Ao fim, você fica fatigado por 1 dia.",
  },
  "espelho-da-verdade": {
    grade: "medium",
    effect:
      "Item mágico média. Mostra a forma verdadeira de quem se reflete (como Visão da Verdade). Usado para Vidência, aumenta a CD em +5 e estende Visão da Verdade ao alvo observado.",
  },
  "espelho-do-outro-lado": {
    grade: "medium",
    effect:
      "Item mágico média. Uma vez por aventura, converse com seu reflexo e role 1d10–3: positivo, você recebe esse número em d6 de auxílio (gaste até 2d6 por teste de perícia); negativo, o mestre recebe esse número em d6 para impor como penalidade em seus testes de perícia.",
  },
  "frigideira-do-chef-anao": {
    grade: "medium",
    effect:
      "Item mágico média. Instrumento de Ofício (cozinheiro) com +5 nessa perícia. Pode ser usada como maça maciça formidável de adamante ou, em emergência, como escudo pesado defensor de adamante (duas mãos).",
  },
  "gaiola-dos-arcanos": {
    grade: "minor",
    effect:
      "Item mágico menor. Quando uma criatura usa habilidade mágica em raio de 9m, o cristal suga 1 PM por círculo da magia (2 PM para outras habilidades mágicas). Efeitos de várias gaiolas se acumulam.",
  },
  "gema-da-profanacao": {
    grade: "major",
    effect:
      "Item mágico maior. Abençoada por divindades malignas: o custo das suas habilidades mágicas que causam dano de trevas diminui –2 PM.",
  },
  "gema-da-purificacao": {
    grade: "medium",
    effect:
      "Item mágico média. Você lança Purificação (se for devoto de divindade que canaliza energia positiva e/ou já conhecer a magia, custo –1 PM, cumulativo).",
  },
  "gema-da-santificacao": {
    grade: "medium",
    effect:
      "Item mágico média. A área em alcance curto conta como sob Consagrar. Se for devoto de divindade benigna (Azgher, Khalmyr, Lena etc.), você também paga PM para ativar os aprimoramentos por uma cena.",
  },
  "instrumentos-da-celeridade": {
    grade: "medium",
    effect:
      "Item mágico média. Existe um para cada Ofício; conta como instrumentos aprimorados do Ofício e permite fabricar um item adicional da mesma categoria e tempo, pagando custo e fazendo teste de cada item.",
  },
  "lampada-da-ilusao-impecavel": {
    grade: "minor",
    effect:
      "Item mágico menor. Você lança Criar Ilusão, só efeitos visuais (CD Int; se já pode, ganha 2 PM para aprimoramentos), com +5 na CD para resistir.",
  },
  "mascara-da-raposa": {
    grade: "medium",
    effect:
      "Item mágico média. Você lança Imagem Espelhada (se já pode, como ação de movimento e custo –1 PM).",
  },
  "mascara-do-predador": {
    grade: "medium",
    effect:
      "Item mágico média. +5 em Investigação para procurar e em Sobrevivência para rastrear. Você recebe Marca da Presa; se já a possui, o custo diminui –1 PM.",
  },
  "monoculo-da-franqueza": {
    grade: "minor",
    effect:
      "Item mágico menor. Observando alguém em alcance curto, você lê superficialmente a mente: +10 em Intuição para perceber mentiras.",
  },
  "ocarina-da-melodia-distante": {
    grade: "minor",
    effect:
      "Item mágico menor. +2 em Atuação; com um bardo, +5 e o alcance das Músicas aumenta em um passo.",
  },
  "oculos-da-revelacao": {
    grade: "medium",
    effect:
      "Item mágico média. Ao invocar o poder das lentes, você lança Lendas e Histórias.",
  },
  "olhos-do-corvo": {
    grade: "minor",
    effect:
      "Item mágico menor. Venda: você fica cego em ambientes iluminados, mas em escuridão leve ou total (mundana ou mágica) enxerga normalmente e fica imune a cego e ofuscado.",
  },
  "papiro-das-estrelas": {
    grade: "minor",
    effect:
      "Item mágico menor. Mapa celeste mágico: +5 em Sobrevivência para orientar-se e rastrear e em Percepção para evitar ser surpreendido nos ermos.",
  },
  "pedra-da-passagem": {
    grade: "medium",
    effect:
      "Item mágico média. Ação padrão e 3 PM: segurada contra superfície sólida não mágica com RD 8 ou menos, abre uma abertura de tamanho Médio. Não afeta seres vivos, golens, osteon, armadilhas ou qualquer coisa além de portas e paredes.",
  },
  "pena-da-criacao": {
    grade: "minor",
    effect:
      "Item mágico menor. Instrumentos de Ofício (escriba) aprimorados. Uma vez por cena, ação completa e Ofício (escriba) CD 10: lança o efeito básico de Conjurar Monstro sem PM; +1 PM para aprimoramentos a cada 5 pontos acima da CD. Funciona mesmo sem treinamento.",
  },
  "pergaminho-da-verdade-cosmica": {
    grade: "minor",
    effect:
      "Item mágico menor. Abri-lo exige Vontade CD 40 (sem sucesso automático ou escolher 10). Falha: debilidade de Rogar Maldição, permanente. Sucesso: você lança Intervenção Divina para qualquer divindade, sem PM. Uso único.",
  },
  "perola-da-nulificacao-magica": {
    grade: "minor",
    effect:
      "Item mágico menor. Ação de movimento: efeito básico de Campo Antimagia ao seu redor, duração de cena. Uso único.",
  },
  "pingente-da-dor-partilhada": {
    grade: "medium",
    effect:
      "Item mágico média. Quando um aliado em alcance curto se fere, 2 PM: ele não sofre o dano e você perde PV iguais ao dano (após RD e outras reduções).",
  },
  "saco-dos-ventos-silenciosos": {
    grade: "minor",
    effect:
      "Item mágico menor. Você lança Criar Elementos (só ar), Queda Suave e Suporte Ambiental (só calor); se já pode, o custo diminui –1 PM.",
  },
  "sandalias-de-valkaria": {
    grade: "medium",
    effect:
      "Item mágico média. Ignora terreno difícil, caminha sobre líquidos (como Libertação) e +5 em Acrobacia em terreno escorregadio e em Atletismo para escalar.",
  },
  "tomo-da-tecnica-definitiva": {
    grade: "major",
    effect:
      "Item mágico maior. Estudar exige uma ação entre aventuras: seu Golpe Pessoal recebe novos efeitos de até 2 PM no total, sem contar no limite nem aumentar o custo; podem ser alterados ao reconstruir o golpe (só um Golpe Pessoal).",
  },
  "tomo-dos-companheiros": {
    grade: "major",
    effect:
      "Item mágico maior. Ação completa e 3 PM: convoca um parceiro veterano de um tipo à escolha, em espaço adjacente, até o fim do dia ou até convocar outro.",
  },
};

export const heroesMagicEsotericsAccessories: readonly EquipmentItem[] =
  Object.freeze(
    heroesMagicEsotericsAccessoriesRows.map(
      ([id, name, category, price, spaces, sourcePage]) => ({
        id,
        name,
        source: SOURCE_HEROES_OF_ARTON,
        sourcePage,
        category,
        price,
        // O livro não indica espaços; acessórios e esotéricos ocupam 1 (p. 334).
        spaces: spaces ?? 1,
        ...heroesMagicEsotericsAccessoriesEffects[id],
      }),
    ),
  );
