import type { EquipmentItem } from "./items.ts";
import { SOURCE_BASE_BOOK } from "./sources.ts";

// Poções, pergaminhos e artefatos do Livro Base (Capítulo 8, pp. 341 e 346–349).
// As armas e armaduras específicas ficam em `base-magic-weapons-armors.ts`.

const potionRows: [id: string, name: string, price: number][] = [
  ["abencoar-alimentos", "Poção de Abençoar Alimentos (óleo)", 30],
  ["area-escorregadia", "Poção de Área Escorregadia (granada)", 30],
  ["arma-magica", "Poção de Arma Mágica (óleo)", 30],
  ["compreensao", "Poção de Compreensão", 30],
  ["curar-ferimentos-1", "Poção de Curar Ferimentos (2d8+2 PV)", 30],
  ["disfarce-ilusorio", "Poção de Disfarce Ilusório", 30],
  ["escuridao", "Poção de Escuridão (óleo)", 30],
  ["luz", "Poção de Luz (óleo)", 30],
  ["nevoa", "Poção de Névoa (granada)", 30],
  ["primor-atletico", "Poção de Primor Atlético", 30],
  ["protecao-divina", "Poção de Proteção Divina", 30],
  ["resistencia-a-energia", "Poção de Resistência a Energia", 30],
  ["sono", "Poção de Sono", 30],
  ["suporte-ambiental", "Poção de Suporte Ambiental", 30],
  ["tranca-arcana", "Poção de Tranca Arcana (óleo)", 30],
  ["visao-mistica", "Poção de Visão Mística", 30],
  ["vitalidade-fantasma", "Poção de Vitalidade Fantasma", 30],
  ["escudo-da-fe", "Poção de Escudo da Fé (duração cena)", 120],
  ["alterar-tamanho", "Poção de Alterar Tamanho", 270],
  ["aparencia-perfeita", "Poção de Aparência Perfeita", 270],
  ["armamento-da-natureza", "Poção de Armamento da Natureza (óleo)", 270],
  ["bola-de-fogo-1", "Poção de Bola de Fogo (granada)", 270],
  ["camuflagem-ilusoria", "Poção de Camuflagem Ilusória", 270],
  [
    "concentracao-de-combate",
    "Poção de Concentração de Combate (duração cena)",
    270,
  ],
  ["curar-ferimentos-2", "Poção de Curar Ferimentos (4d8+4 PV)", 270],
  ["fisico-divino", "Poção de Físico Divino", 270],
  ["mente-divina", "Poção de Mente Divina", 270],
  ["metamorfose", "Poção de Metamorfose", 270],
  ["purificacao", "Poção de Purificação", 270],
  ["velocidade", "Poção de Velocidade", 270],
  ["vestimenta-da-fe", "Poção de Vestimenta da Fé (óleo)", 270],
  ["voz-divina", "Poção de Voz Divina", 270],
  ["arma-magica-3", "Poção de Arma Mágica (óleo; bônus +3)", 750],
  ["curar-ferimentos-3", "Poção de Curar Ferimentos (7d8+7 PV)", 1080],
  ["fisico-divino-3", "Poção de Físico Divino (três atributos)", 1080],
  ["invisibilidade", "Poção de Invisibilidade (duração cena)", 1080],
  ["bola-de-fogo-2", "Poção de Bola de Fogo (granada; 10d6 de dano)", 1470],
  ["curar-ferimentos-4", "Poção de Curar Ferimentos (11d8+11 PV)", 3000],
];

const scrollRows: [id: string, name: string, price: number, circle: string][] =
  [
    ["pergaminho-1", "Pergaminho de 1º círculo", 30, "1º"],
    ["pergaminho-2", "Pergaminho de 2º círculo", 270, "2º"],
    ["pergaminho-3", "Pergaminho de 3º círculo", 1080, "3º"],
    ["pergaminho-4", "Pergaminho de 4º círculo", 3000, "4º"],
    ["pergaminho-5", "Pergaminho de 5º círculo", 6750, "5º"],
  ];

// Poções e pergaminhos são de uso único (ocupam meio espaço) e contêm o
// efeito de uma magia. Os preços seguem a Tabela 8-12 e T$ 30 × (PM)².
export const baseConsumableMagicItems: readonly EquipmentItem[] = Object.freeze(
  [
    ...potionRows.map(([id, name, price]) => ({
      id: `pocao-${id}`,
      name,
      source: SOURCE_BASE_BOOK,
      sourcePage: 341,
      category: "magic-potion",
      price,
      spaces: 0.5,
      effect:
        "Item mágico de uso único: bebê-la (ação padrão) gera o efeito da magia e a poção se esgota. Óleos afetam objetos e granadas afetam área em alcance curto.",
    })),
    ...scrollRows.map(([id, name, price, circle]) => ({
      id,
      name,
      source: SOURCE_BASE_BOOK,
      sourcePage: 341,
      category: "magic-scroll",
      price,
      spaces: 0.5,
      effect: `Item mágico de uso único com uma magia de ${circle} círculo à escolha. Ler em voz alta exige ação padrão (ou a ação da magia, a maior); é preciso conhecer a magia ou passar em Misticismo (CD 20 + custo em PM).`,
    })),
  ],
);

const artifactRows: [
  id: string,
  name: string,
  sourcePage: number,
  effect: string,
][] = [
  [
    "joia-da-alma",
    "Joia da Alma",
    347,
    "Artefato. Gema indestrutível de vinte faces. Quem a toca recupera todas as memórias da vida; portá-la dá +3 em Inteligência (após um dia de uso) e, para magos, reduz a 0 PM o custo das magias arcanas (aprimoramentos ainda são pagos). Empunhá-la exige Vontade (CD 25), repetido todo dia com CD +1 cumulativa; falhas causam atordoamento, frustração, esmorecimento e, por fim, perda da sanidade.",
  ],
  [
    "baralho-do-caos",
    "Baralho do Caos",
    347,
    "Artefato. Dá +10 em Jogatina (vira –10 se o usuário abusar da sorte). Ao dizer “Eu aposto tudo”, saca de uma a quatro cartas na tabela de 22 cartas (Abismo, Amigo, Anel, Árvore, Coração, Crânio, Donzela, Fogo, Gema, Lua, Martelo, Noite, Presas, Servo, Sol, Tentáculo, Tolo, Trono, Vizir, Nada, Vazio, Curinga); depois some. Efeitos conforme o livro (p. 347–348).",
  ],
  [
    "olho-de-sszzaas",
    "Olho de Sszzaas",
    348,
    "Artefato. Cajado que permite lançar qualquer magia que o portador conheça ou tenha ouvido falar, sem gastar PM (aprimoramentos são pagos), com teste de Misticismo (CD 20 + custo em PM). Falhas indicam que Sszzaas está no controle.",
  ],
  [
    "rubis-da-virtude",
    "Rubis da Virtude",
    349,
    "Artefato. Cada rubi incrustado no corpo (Cura CD 25) dá um nível de experiência em uma classe que o portador já possua, redução de dano 2 e +1 em testes de resistência, cumulativos entre si, e dificulta adivinhações contra o portador.",
  ],
];

export const baseMagicArtifacts: readonly EquipmentItem[] = Object.freeze(
  artifactRows.map(([id, name, sourcePage, effect]) => ({
    id,
    name,
    source: SOURCE_BASE_BOOK,
    sourcePage,
    category: "magic-artifact",
    price: 0,
    spaces: 1,
    effect,
  })),
);
