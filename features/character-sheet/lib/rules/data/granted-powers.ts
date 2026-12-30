import type { AttributeId } from "./attributes.ts";
import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { Power } from "./general-powers.ts";
import { godsOfArtonGrantedPowerEntries } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/granted-powers.ts";
import { minorGrantedPowerEntries } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/minor-deities.ts";
import { minorGodsGrantedPowerEntries } from "@/features/character-sheet/lib/rules/data/books/deuses-menores/minor-deities.ts";
import {
  SOURCE_BASE_BOOK,
  SOURCE_GODS_OF_ARTON,
  SOURCE_MINOR_GODS,
} from "./sources.ts";

export type GrantedPower = Power & {
  requirements: Requirement;
  keyAttribute: AttributeId;
  grantedSpells?: string[];
  spellAttribute?: AttributeId;
  mutuallyExclusiveWith?: string[];
  minorDeity?: boolean;
};

// Poder concedido como os livros o listam.
export type GrantedPowerEntry = [
  id: string,
  name: string,
  deities: string[],
  description: string,
  extras?: GrantedPowerExtras,
  sourcePage?: number,
];

type GrantedPowerExtras = {
  grantedSpells?: string[];
  spellAttribute?: AttributeId;
  minor?: boolean;
};

// Poder já montado, antes de os deuses virarem pré-requisito.
type GrantedPowerDraft = Omit<GrantedPower, "requirements"> & {
  deities: string[];
  additionalRequirement?: Requirement | null;
};

const entries: [
  id: string,
  name: string,
  deities: string[],
  additionalRequirement?: Requirement,
][] = [
  ["afinidade-com-a-tormenta", "Afinidade com a Tormenta", ["aharadak"]],
  ["almejar-o-impossivel", "Almejar o Impossível", ["valkaria", "thwor"]],
  ["anfibio", "Anfíbio", ["oceano"]],
  ["apostar-com-o-trapaceiro", "Apostar com o Trapaceiro", ["hyninn"]],
  ["armas-da-ambicao", "Armas da Ambição", ["valkaria"]],
  ["arsenal-das-profundezas", "Arsenal das Profundezas", ["oceano"]],
  ["astucia-da-serpente", "Astúcia da Serpente", ["sszzaas"]],
  ["ataque-piedoso", "Ataque Piedoso", ["lena", "thyatis"]],
  ["aura-de-medo", "Aura de Medo", ["kallyadranoch"]],
  ["aura-de-paz", "Aura de Paz", ["marah"]],
  ["aura-restauradora", "Aura Restauradora", ["lena"]],
  ["bencao-do-mana", "Bênção do Mana", ["wynna"]],
  ["caricia-sombria", "Carícia Sombria", ["tenebra"]],
  ["centelha-magica", "Centelha Mágica", ["wynna"]],
  ["compreender-os-ermos", "Compreender os Ermos", ["allihanna"]],
  ["conhecimento-enciclopedico", "Conhecimento Enciclopédico", ["tannaToh"]],
  ["conjurar-arma", "Conjurar Arma", ["arsenal"]],
  [
    "coragem-total",
    "Coragem Total",
    ["arsenal", "khalmyr", "linwu", "valkaria"],
  ],
  ["cura-gentil", "Cura Gentil", ["lena"]],
  ["curandeira-perfeita", "Curandeira Perfeita", ["lena"]],
  ["dedo-verde", "Dedo Verde", ["allihanna"]],
  ["descanso-natural", "Descanso Natural", ["allihanna"]],
  ["dom-da-esperanca", "Dom da Esperança", ["marah"]],
  [
    "dom-da-imortalidade",
    "Dom da Imortalidade",
    ["thyatis"],
    { classId: "paladin" },
  ],
  ["dom-da-profecia", "Dom da Profecia", ["thyatis"]],
  [
    "dom-da-ressurreicao",
    "Dom da Ressurreição",
    ["thyatis"],
    { any: [{ classId: "cleric" }, { classId: "friar" }] },
  ],
  ["dom-da-verdade", "Dom da Verdade", ["khalmyr"]],
  ["escamas-draconicas", "Escamas Dracônicas", ["kallyadranoch"]],
  ["escudo-magico", "Escudo Mágico", ["wynna"]],
  ["espada-justiceira", "Espada Justiceira", ["khalmyr"]],
  ["espada-solar", "Espada Solar", ["azgher"]],
  ["extase-da-loucura", "Êxtase da Loucura", ["aharadak", "nimb"]],
  ["familiar-ofidico", "Familiar Ofídico", ["sszzaas"]],
  ["farsa-do-fingidor", "Farsa do Fingidor", ["hyninn"]],
  ["fe-guerreira", "Fé Guerreira", ["arsenal"]],
  ["forma-de-macaco", "Forma de Macaco", ["hyninn"]],
  ["fulgor-solar", "Fulgor Solar", ["azgher"]],
  ["furia-divina", "Fúria Divina", ["thwor"]],
  ["golpista-divino", "Golpista Divino", ["hyninn"]],
  ["habitante-do-deserto", "Habitante do Deserto", ["azgher"]],
  ["inimigo-de-tenebra", "Inimigo de Tenebra", ["azgher"]],
  ["kiai-divino", "Kiai Divino", ["linwu"]],
  ["liberdade-divina", "Liberdade Divina", ["valkaria"]],
  ["manto-da-penumbra", "Manto da Penumbra", ["tenebra"]],
  ["mente-analitica", "Mente Analítica", ["tannaToh"]],
  ["mente-vazia", "Mente Vazia", ["linwu"]],
  ["mestre-dos-mares", "Mestre dos Mares", ["oceano"]],
  ["olhar-amedrontador", "Olhar Amedrontador", ["megalokk", "thwor"]],
  ["palavras-de-bondade", "Palavras de Bondade", ["marah"]],
  ["percepcao-temporal", "Percepção Temporal", ["aharadak"]],
  ["pesquisa-abencoada", "Pesquisa Abençoada", ["tannaToh"]],
  ["poder-oculto", "Poder Oculto", ["nimb"]],
  ["presas-primordiais", "Presas Primordiais", ["kallyadranoch", "megalokk"]],
  ["presas-venenosas", "Presas Venenosas", ["sszzaas"]],
  ["rejeicao-divina", "Rejeição Divina", ["aharadak"]],
  ["reparar-injustica", "Reparar Injustiça", ["khalmyr"]],
  ["sangue-de-ferro", "Sangue de Ferro", ["arsenal"]],
  ["sangue-ofidico", "Sangue Ofídico", ["sszzaas"]],
  ["servos-do-dragao", "Servos do Dragão", ["kallyadranoch"]],
  ["sopro-do-mar", "Sopro do Mar", ["oceano"]],
  ["sorte-dos-loucos", "Sorte dos Loucos", ["nimb"]],
  ["talento-artistico", "Talento Artístico", ["marah"]],
  [
    "teurgista-mistico",
    "Teurgista Místico",
    ["wynna"],
    { classFeature: "spellcasting" },
  ],
  ["tradicao-de-lin-wu", "Tradição de Lin-Wu", ["linwu"]],
  ["transmissao-da-loucura", "Transmissão da Loucura", ["nimb"]],
  ["tropas-duyshidakk", "Tropas Duyshidakk", ["thwor"]],
  ["urro-divino", "Urro Divino", ["megalokk"]],
  ["visao-nas-trevas", "Visão nas Trevas", ["tenebra"]],
  ["voz-da-civilizacao", "Voz da Civilização", ["tannaToh"]],
  ["voz-da-natureza", "Voz da Natureza", ["allihanna"]],
  ["voz-dos-monstros", "Voz dos Monstros", ["megalokk"]],
  ["zumbificar", "Zumbificar", ["tenebra"]],
];

const grantedPowerDescriptions: Record<string, string> = {
  "afinidade-com-a-tormenta":
    "Concede +10 nos testes de resistência contra efeitos da Tormenta, criaturas da Tormenta e devotos de Aharadak. O primeiro poder da Tormenta escolhido não provoca perda de Carisma.",
  "almejar-o-impossivel":
    "Quando faz um teste de perícia, um resultado de 19 ou mais no dado sempre é um sucesso, independentemente do valor a ser alcançado.",
  anfibio:
    "Permite respirar debaixo d'água e concede deslocamento de natação igual ao deslocamento terrestre.",
  "apostar-com-o-trapaceiro":
    "Ao fazer um teste de perícia, você pode gastar 1 PM para apostar com Hyninn: o mestre rola 1d20 em segredo e você escolhe entre seu próprio resultado e o resultado oculto, que então é revelado.",
  "armas-da-ambicao":
    "Concede +1 nos testes de ataque e na margem de ameaça com armas nas quais você é proficiente.",
  "arsenal-das-profundezas":
    "Concede +2 nas rolagens de dano com azagaias, lanças e tridentes e aumenta em +1 o multiplicador de crítico dessas armas.",
  "astucia-da-serpente":
    "Concede +2 nos testes de Enganação, Furtividade e Intuição.",
  "ataque-piedoso":
    "Permite que ataques com armas corpo a corpo causem dano não letal sem a penalidade de –5 no teste de ataque.",
  "aura-de-medo":
    "Ao gastar 2 PM, cria uma aura de medo de 9 metros de raio até o fim da cena. Inimigos que entrarem nela devem passar em um teste de Vontade contra CD baseada em Carisma ou ficam abalados até o fim da cena; quem passar fica imune a essa aura por um dia.",
  "aura-de-paz":
    "Ao gastar 2 PM, cria uma aura de paz de 9 metros de raio durante uma cena. Um inimigo na área que tente realizar uma ação hostil contra você deve passar em um teste de Vontade contra CD baseada em Carisma ou perde a ação; quem passar fica imune ao efeito por um dia.",
  "aura-restauradora":
    "Efeitos de cura usados por você ou seus aliados em um raio de 9 metros restauram 1 PV adicional por dado de cura.",
  "bencao-do-mana": "Concede 1 PM adicional a cada nível ímpar de personagem.",
  "caricia-sombria":
    "Como ação padrão e gastando 1 PM, envolve sua mão em energia negativa e toca uma criatura em alcance corpo a corpo, causando 2d6 de dano de trevas. Fortitude contra CD baseada em Sabedoria reduz o dano à metade; você recupera PV iguais à metade do dano causado. Também permite aprender Toque Vampírico como magia divina, com custo reduzido em 1 PM.",
  "centelha-magica":
    "Escolha uma magia arcana ou divina de 1º círculo: você a aprende e pode lançá-la.",
  "compreender-os-ermos":
    "Concede +2 em Sobrevivência e permite usar Sabedoria no lugar de Carisma em Adestramento.",
  "conhecimento-enciclopedico":
    "Você se torna treinado em duas perícias baseadas em Inteligência, à sua escolha.",
  "conjurar-arma":
    "Ao gastar 1 PM, invoca uma arma corpo a corpo ou de arremesso com a qual seja proficiente. Ela surge em sua mão, concede +1 nos testes de ataque e nas rolagens de dano, é considerada mágica e dura até o fim da cena. Não permite criar armas de disparo, mas permite criar 20 munições.",
  "coragem-total":
    "Concede imunidade a efeitos de medo, sejam mágicos ou não. Não elimina fobias raciais.",
  "cura-gentil":
    "Você soma seu Carisma aos pontos de vida restaurados por seus efeitos mágicos de cura.",
  "curandeira-perfeita":
    "Permite escolher 10 em testes de Cura e elimina a penalidade por usar a perícia sem uma maleta de medicamentos. Com uma maleta, recebe +2 no teste, ou +5 se ela for aprimorada.",
  "dedo-verde":
    "Você aprende e pode lançar Controlar Plantas. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "descanso-natural":
    "Para você, dormir ao relento conta como descanso confortável.",
  "dom-da-esperanca":
    "Você usa Sabedoria, em vez de Constituição, para determinar seus pontos de vida e fica imune às condições alquebrado, esmorecido e frustrado.",
  "dom-da-imortalidade":
    "Quando morre, retorna à vida após 3d6 dias, independentemente da causa da morte. Apenas paladinos podem escolher este poder; não pode ser combinado com Dom da Ressurreição.",
  "dom-da-profecia":
    "Você aprende e pode lançar Augúrio; se aprender a magia novamente, seu custo diminui em 1 PM. Também pode gastar 2 PM para receber +2 em um teste.",
  "dom-da-ressurreicao":
    "Uma vez por criatura, permite gastar uma ação completa e todos os PM disponíveis (mínimo 1) para tocar alguém morto há menos de um ano e trazê-lo de volta com 1 PV e 0 PM, reduzindo permanentemente sua Constituição em 1. Não pode ser combinado com Dom da Imortalidade e só clérigos e frades podem escolhê-lo.",
  "dom-da-verdade":
    "Ao gastar 2 PM, concede +5 em Intuição e em Percepção para perceber Enganação ou Furtividade até o fim da cena.",
  "escamas-draconicas": "Concede +2 na Defesa e nos testes de Fortitude.",
  "escudo-magico":
    "Ao lançar uma magia, você recebe Defesa adicional igual ao círculo dela até o início do seu próximo turno.",
  "espada-justiceira":
    "Ao gastar 1 PM, aumenta em um passo o dano de uma arma corpo a corpo de corte que esteja empunhando, até o fim da cena.",
  "espada-solar":
    "Ao gastar 1 PM, faz uma arma corpo a corpo de corte que esteja empunhando causar 1d6 de dano de fogo adicional até o fim da cena.",
  "extase-da-loucura":
    "Sempre que uma ou mais criaturas falham em um teste de Vontade contra uma de suas habilidades mágicas, você recebe 1 PM temporário cumulativo. O total recebido por cena não pode superar sua Sabedoria.",
  "familiar-ofidico":
    "Você recebe um familiar cobra, que não conta no seu limite de parceiros.",
  "farsa-do-fingidor":
    "Você aprende e pode lançar Criar Ilusão. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "fe-guerreira":
    "Permite usar Sabedoria no lugar de Inteligência em Guerra. Durante um combate, você pode gastar 2 PM para substituir por Guerra um teste de perícia, exceto testes de ataque.",
  "forma-de-macaco":
    "Como ação completa e gastando 2 PM, transforma-se em macaco. Fica Minúsculo, recebe +5 em Furtividade, –5 em testes de manobra e deslocamento de escalada de 9 metros. O equipamento desaparece e perde seus benefícios; a forma termina se atacar, lançar magia ou sofrer dano.",
  "fulgor-solar":
    "Concede redução de frio e trevas 5. Quando é alvo de um ataque, pode gastar 1 PM para ofuscar o atacante por uma rodada.",
  "furia-divina":
    "Ao gastar 2 PM, recebe +2 nos testes de ataque e nas rolagens de dano corpo a corpo até o fim da cena, mas não pode realizar ações que exijam paciência ou concentração. Se usar este poder em conjunto com Fúria, ela também dura uma cena e não termina se você não atacar ou for alvo de uma ação hostil.",
  "golpista-divino": "Concede +2 em Enganação, Jogatina e Ladinagem.",
  "habitante-do-deserto":
    "Concede redução de fogo 10 e permite gastar 1 PM para criar água pura e potável suficiente para um odre ou recipiente pequeno.",
  "inimigo-de-tenebra":
    "Seus ataques e habilidades causam 1d6 de dano adicional contra mortos-vivos. Efeitos de luz usados por você têm o dobro do alcance de iluminação.",
  "kiai-divino":
    "Uma vez por rodada, ao fazer um ataque corpo a corpo, você pode gastar 3 PM; se acertar, causa dano máximo sem rolar os dados.",
  "liberdade-divina":
    "Ao gastar 2 PM, você recebe imunidade a efeitos de movimento por uma rodada.",
  "manto-da-penumbra":
    "Você aprende e pode lançar Escuridão. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "mente-analitica": "Concede +2 em Intuição, Investigação e Vontade.",
  "mente-vazia": "Concede +2 em Iniciativa, Percepção e Vontade.",
  "mestre-dos-mares":
    "Permite falar com animais aquáticos como pelo efeito de Voz Divina e aprender e lançar Acalmar Animal apenas contra criaturas aquáticas. Aprender novamente a magia reduz seu custo em 1 PM.",
  "olhar-amedrontador":
    "Você aprende e pode lançar Amedrontar. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "palavras-de-bondade":
    "Você aprende e pode lançar Enfeitiçar. Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "percepcao-temporal":
    "Ao gastar 3 PM, soma sua Sabedoria, limitada pelo nível e sem acumular com efeitos semelhantes, aos ataques, à Defesa e aos testes de Reflexos até o fim da cena.",
  "pesquisa-abencoada":
    "Após uma hora consultando livros e anotações, permite repetir um teste de perícia baseado em Inteligência ou Sabedoria feito desde a cena anterior. Uma coleção particular ou biblioteca pequena concede +2 ao novo teste; uma biblioteca de templo ou universidade concede +5.",
  "poder-oculto":
    "Como ação de movimento e gastando 2 PM, invoca força, rapidez ou vigor. Role 1d6: com 1–2 recebe +2 em Força, com 3–4 +2 em Destreza e com 5–6 +2 em Constituição até o fim da cena. Pode usar novamente, mas bônus no mesmo atributo não se acumulam.",
  "presas-primordiais":
    "Ao gastar 1 PM, transforma os dentes em presas até o fim da cena, recebendo mordida natural que causa 1d6 de dano de perfuração, crítico x2. Uma vez por rodada, ao agredir com outra arma, pode gastar 1 PM para atacar também com a mordida; se já tiver mordida natural, seu dano aumenta em dois passos.",
  "presas-venenosas":
    "Como ação de movimento e gastando 1 PM, envenena uma arma corpo a corpo empunhada. O próximo acerto causa perda de 1d12 PV; o veneno termina após atingir uma criatura ou no fim da cena.",
  "rejeicao-divina": "Concede resistência a magia divina +5.",
  "reparar-injustica":
    "Uma vez por rodada, quando um oponente em alcance curto acerta você ou um aliado, permite gastar 2 PM para obrigá-lo a repetir o ataque e usar o pior resultado.",
  "sangue-de-ferro":
    "Ao gastar 3 PM, recebe +2 nas rolagens de dano e redução de dano 5 até o fim da cena.",
  "sangue-ofidico":
    "Concede resistência a veneno +5 e aumenta em +2 a CD para resistir aos venenos que você usa.",
  "servos-do-dragao":
    "Como ação completa e gastando 2 PM, invoca 2d4+1 kobolds capangas em espaços desocupados em alcance curto. Com uma ação de movimento, você os faz andar (deslocamento 9 metros); com uma ação padrão, ordena que ataquem criaturas adjacentes, causando 1d6–1 de dano de perfuração cada. Os kobolds têm Força –1, Destreza 1, Defesa 12 e 1 PV; falham automaticamente em testes de resistência e opostos. Desaparecem ao morrer ou no fim da cena e não agem sem receber ordens. Usos criativos fora de combate ficam a critério do mestre.",
  "sopro-do-mar":
    "Como ação padrão e gastando 1 PM, sopra vento marinho em um cone de 6 metros, causando 2d6 de dano de frio às criaturas na área; Reflexos contra CD baseada em Sabedoria reduz à metade. Também permite aprender Sopro das Uivantes como magia divina, com custo reduzido em 1 PM.",
  "sorte-dos-loucos":
    "Ao fazer um teste, permite gastar 1 PM para rolá-lo novamente, podendo repetir a escolha no mesmo teste. Se ainda falhar, perde 1d6 PM para cada uso deste poder naquele teste.",
  "talento-artistico": "Concede +2 em Acrobacia, Atuação e Diplomacia.",
  "teurgista-mistico":
    "Permite escolher, para cada círculo de magia aprendido, uma magia da lista oposta à sua tradição: magias divinas se você for conjurador arcano ou arcanas se for conjurador divino.",
  "tradicao-de-lin-wu":
    "Você considera a katana uma arma simples. Se já for proficiente em armas marciais, também recebe +1 na margem de ameaça com ela.",
  "transmissao-da-loucura":
    "Você aprende e pode lançar Sussurros Insanos (CD Car). Se aprender essa magia novamente, seu custo diminui em 1 PM.",
  "tropas-duyshidakk":
    "Como ação completa e gastando 2 PM, invoca 1d4+1 goblinoides capangas em espaços desocupados em alcance curto. Com uma ação de movimento, você os faz andar (deslocamento 9 metros); com uma ação padrão, ordena que ataquem criaturas adjacentes, causando 1d6+1 de dano de corte cada. Os goblinoides têm Força 1, Destreza 1, Defesa 15 e 1 PV; falham automaticamente em testes de resistência e opostos. Desaparecem ao morrer ou no fim da cena e não agem sem receber ordens. Usos criativos fora de combate ficam a critério do mestre.",
  "urro-divino":
    "Ao fazer um ataque ou lançar uma magia, permite gastar 1 PM para somar sua Constituição, mínimo +1, à rolagem de dano.",
  "visao-nas-trevas":
    "Permite enxergar perfeitamente na escuridão, inclusive em áreas criadas por magias de escuridão.",
  "voz-da-civilizacao":
    "Você permanece continuamente sob o efeito da magia Compreensão.",
  "voz-da-natureza":
    "Permite falar com animais como pelo efeito de Voz Divina e aprender e lançar Acalmar Animal apenas contra animais. Aprender novamente a magia reduz seu custo em 1 PM.",
  "voz-dos-monstros":
    "Você conhece os idiomas de todos os monstros inteligentes e pode se comunicar com monstros não inteligentes (Inteligência –4 ou menor) como se estivesse sob o efeito de Voz Divina.",
  zumbificar:
    "Como ação completa e gastando 3 PM, reanima por um dia o cadáver adjacente de uma criatura Pequena ou Média como parceiro iniciante combatente, fortão ou guardião. Ao sofrer dano, pode sacrificar o parceiro para receber apenas metade do dano, destruindo o cadáver.",
};

const mutuallyExclusivePowerIds: Record<string, string[]> = {
  "dom-da-imortalidade": ["dom-da-ressurreicao"],
  "dom-da-ressurreicao": ["dom-da-imortalidade"],
};

// Pré-requisitos adicionais dos poderes de Deuses de Arton.
const godsOfArtonRequirements: Record<string, Requirement> = {
  "exaltar-honra": {
    any: [
      { classFeature: "blessed" },
      { classFeature: "saint-blessed" },
      { classFeature: "faithful-devotee" },
    ],
  },
};

// Magias que poderes do Livro Base ensinam (o texto do poder as cita).
const baseGrantedSpellIds: Record<string, string[]> = {
  "dedo-verde": ["controlar-plantas"],
  "voz-da-natureza": ["acalmar-animal"],
  "transmissao-da-loucura": ["sussurros-insanos"],
  "caricia-sombria": ["toque-vampirico"],
};

const baseGrantedSpellAttributes: Record<string, AttributeId> = {
  "transmissao-da-loucura": "charisma",
};

const baseGrantedPowers = entries.map(
  ([id, name, deities, additionalRequirement]): [string, GrantedPowerDraft] => [
    id,
    {
      id,
      name,
      source: SOURCE_BASE_BOOK,
      category: "granted",
      keyAttribute: "wisdom",
      // Todo poder da lista tem descrição.
      description: grantedPowerDescriptions[id]!,
      deities,
      additionalRequirement,
      ...(baseGrantedSpellIds[id]
        ? {
            grantedSpells: baseGrantedSpellIds[id],
            ...(baseGrantedSpellAttributes[id]
              ? { spellAttribute: baseGrantedSpellAttributes[id] }
              : {}),
          }
        : {}),
    },
  ],
);

const godsOfArtonGrantedPowers = [
  ...godsOfArtonGrantedPowerEntries,
  ...minorGrantedPowerEntries.map((entry): GrantedPowerEntry => [
    ...entry,
    { minor: true },
  ]),
].map(
  ([id, name, deities, description, extras = {}]): [
    string,
    GrantedPowerDraft,
  ] => [
    id,
    {
      id,
      name,
      source: SOURCE_GODS_OF_ARTON,
      category: "granted",
      ...(extras.minor ? { minorDeity: true } : {}),
      keyAttribute: "wisdom",
      description,
      deities,
      additionalRequirement: godsOfArtonRequirements[id] || null,
      ...(extras.grantedSpells
        ? {
            grantedSpells: extras.grantedSpells,
            ...(extras.spellAttribute
              ? { spellAttribute: extras.spellAttribute }
              : {}),
          }
        : {}),
    },
  ],
);

const minorGodsGrantedPowers = minorGodsGrantedPowerEntries.map(
  ([id, name, deities, description, extras, sourcePage]): [
    string,
    GrantedPowerDraft,
  ] => [
    id,
    {
      id,
      name,
      source: SOURCE_MINOR_GODS,
      sourcePage,
      category: "granted",
      minorDeity: true,
      keyAttribute: "wisdom",
      description,
      deities,
      additionalRequirement: null,
      ...(extras.grantedSpells
        ? {
            grantedSpells: extras.grantedSpells,
            ...(extras.spellAttribute
              ? { spellAttribute: extras.spellAttribute }
              : {}),
          }
        : {}),
    },
  ],
);

function buildRequirements({
  deities,
  additionalRequirement,
}: Pick<GrantedPowerDraft, "deities" | "additionalRequirement">): Requirement {
  const deityRequirement = { any: deities.map((deity) => ({ deity })) };

  return additionalRequirement
    ? { all: [deityRequirement, additionalRequirement] }
    : deityRequirement;
}

export const grantedPowers: Readonly<Record<string, GrantedPower>> =
  Object.freeze(
    Object.fromEntries(
      [
        ...baseGrantedPowers,
        ...godsOfArtonGrantedPowers,
        ...minorGodsGrantedPowers,
      ].map(([id, { deities, additionalRequirement, ...power }]) => [
        id,
        {
          ...power,
          requirements: buildRequirements({ deities, additionalRequirement }),
          ...(mutuallyExclusivePowerIds[id]
            ? { mutuallyExclusiveWith: mutuallyExclusivePowerIds[id] }
            : {}),
        },
      ]),
    ),
  );
