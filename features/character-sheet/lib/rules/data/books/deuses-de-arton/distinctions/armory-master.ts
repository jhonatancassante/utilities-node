import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mestre de Armearia (pp. 108–111). Texto parafraseado.
export const armoryMasterInnovations: [name: string, text: string][] = [
  [
    "Câmara de Bala (arma)",
    "Qualquer arma ganha uma câmara que guarda uma bala: ao atacar corpo a corpo você pode dispará-la, causando +2d6 se acertar. Conta como arma de fogo para os poderes da distinção; recarregar é ação padrão.",
  ],
  [
    "Cano Duplo (arma)",
    "Dois canos, cada um disparado e recarregado individualmente; você pode disparar ambos como se tivesse Disparo Rápido (ou, se já o tem, sem a penalidade de ataque).",
  ],
  [
    "Cano Serrado (arma)",
    "Ataque à distância contra oponente adjacente causa um dado de dano extra do mesmo tipo; –2 em ataques contra alvos não adjacentes.",
  ],
  [
    "Empunhadura de Segurança (arma)",
    "+5 para resistir a desarmar e quebrar contra a arma (cumulativo).",
  ],
  [
    "Explosiva (munição)",
    "Se acertar, criaturas adjacentes ao alvo sofrem o dano do ataque (Reflexos CD Int reduz à metade). Exige Pólvora de Smokestone.",
  ],
  [
    "Fragmentável (munição)",
    "Ao rolar o resultado máximo em um dado de dano da arma, role um dado extra.",
  ],
  [
    "Mira Calibrável (arma)",
    "Ao usar a ação mirar, +2 em ataque e na margem de ameaça até o fim do turno. Exige Mira Telescópica.",
  ],
  [
    "Pólvora de Smokestone (munição)",
    "+1 de dano por dado (exceto dados extras).",
  ],
  [
    "Tambor (arma)",
    "Tambor giratório com 4 munições; recarregar é ação completa. Exige outra inovação.",
  ],
  [
    "Tanque Flamejante (arma)",
    "Dano de fogo e a munição se espalha em uma linha de 6m (ataque à distância comparado à Defesa de cada criatura); recarregar exige ação completa, 1 bala e 1 fogo alquímico.",
  ],
];

export const armoryMaster: DistinctionSource = {
  id: "armory-master",
  name: "Mestre de Armearia",
  sourcePage: 108,
  summary:
    "Armeiro que domina as técnicas anãs de criar e aprimorar armas de fogo, artista da forja e da pólvora.",
  admission:
    "Empregar-se em uma armearia (aprendiz, companheiro e mestre), com a Guilda dos Armeiros de Doherimm ou contatos no submundo; outras raças que não anões precisam provar o valor antes do primeiro teste. Testes: forjar uma arma de fogo (acompanhado pelo mestre); após ao menos seis meses de estudo, forjar uma arma de fogo com melhorias; após mais seis meses, forjar uma arma de fogo totalmente nova. Por fim, montar a própria armearia (pode ser itinerante) e dominar todo o processo de fabricação, uso e venda.",
  mark: {
    id: "gunpowder-mastery",
    name: "Domínio da Pólvora",
    description:
      "Você recebe +2 em testes de perícia (exceto ataque) relacionados a armas de fogo e suas munições, incluindo esconder, fabricar, identificar e negociar.",
    effects: {},
  },
  powers: [
    [
      "armaria-prata-da-casa",
      "Prata da Casa",
      { power: "ballistics" },
      "Você fabrica armas de fogo não mágicas em uma semana, em vez de um mês, e recebe +1 em ataque e dano com armas de fogo que fabricou; a cada dois outros poderes da distinção, os bônus aumentam em +1.",
    ],
    [
      "armaria-arma-de-estimacao",
      "Arma de Estimação",
      { power: "armaria-profissional-completo" },
      "Escolha uma arma de fogo que fabricou para receber uma habilidade de classe de 1º nível de outra classe, que seja ativada ao atacar ou usar agredir, ou que afete ataque e dano e possa ser usada com a arma (como Ataque Especial, Duelo ou Marca da Presa). Pode escolher Magias, mas aprende só uma magia utilizável na arma ou com ela. Você usa a habilidade como se tivesse 1 nível na classe, só com a arma escolhida. Exige ter feito três acertos críticos no mesmo combate com essa arma.",
    ],
    [
      "armaria-improvisar-o-progresso",
      "Improvisar o Progresso",
      { power: "armaria-inovacao-tecnologica" },
      "Com ação completa e 2 PM, você aplica uma melhoria (exceto material especial) em uma arma de fogo empunhada, sem custo nem teste de Ofício (armeiro); ela dura até o fim da cena. Por +2 PM aplica também uma inovação. Melhoria e inovação não contam nos limites da arma. Exige ter construído ao menos três armas com melhorias exclusivas.",
    ],
    [
      "armaria-inovacao-tecnologica",
      "Inovação Tecnológica",
      { power: "armaria-prata-da-casa" },
      `Você adiciona uma inovação a uma arma de fogo que possua e passa a fabricar armas de fogo superiores com inovações. Inovações são técnicas experimentais que só funcionam nas mãos de quem as criou (ou com os cuidados dele), sem valor comercial; uma arma tem até quatro, com CD e preço como as melhorias, apenas em armas de fogo e híbridas (modo fogo) e munições. ${armoryMasterInnovations
        .map(([name, text]) => `${name}: ${text}`)
        .join(" ")}`,
    ],
    [
      "armaria-profissional-completo",
      "Profissional Completo",
      {
        all: [{ power: "armaria-prata-da-casa" }, { power: "skill-mastery" }],
      },
      "Ao atacar com uma arma de fogo que fabricou, você pode substituir testes de Pontaria por testes de Ofício (armeiro) e usar Maestria em Perícia nesses ataques. Exige Maestria em Perícia (Ofício [armeiro]).",
    ],
  ],
};
