const arcaneSpells = [
  [
    1,
    "abjuration",
    ["Alarme", "Armadura Arcana", "Resistência a Energia", "Tranca Arcana"],
  ],
  [
    1,
    "divination",
    ["Aviso", "Compreensão", "Concentração de Combate", "Visão Mística"],
  ],
  [
    1,
    "conjuration",
    ["Área Escorregadia", "Conjurar Monstro", "Névoa", "Teia"],
  ],
  [1, "enchantment", ["Adaga Mental", "Enfeitiçar", "Hipnotismo", "Sono"]],
  [
    1,
    "evocation",
    ["Explosão de Chamas", "Luz", "Seta Infalível de Talude", "Toque Chocante"],
  ],
  [
    1,
    "illusion",
    [
      "Criar Ilusão",
      "Disfarce Ilusório",
      "Imagem Espelhada",
      "Leque Cromático",
    ],
  ],
  [
    1,
    "necromancy",
    [
      "Amedrontar",
      "Escuridão",
      "Raio do Enfraquecimento",
      "Vitalidade Fantasma",
    ],
  ],
  [
    1,
    "transmutation",
    ["Arma Mágica", "Primor Atlético", "Queda Suave", "Transmutar Objetos"],
  ],
  [
    2,
    "abjuration",
    ["Campo de Força", "Dissipar Magia", "Refúgio", "Runa de Proteção"],
  ],
  [2, "divination", ["Ligação Telepática", "Localização", "Mapear"]],
  [
    2,
    "conjuration",
    [
      "Amarras Etéreas",
      "Montaria Arcana",
      "Salto Dimensional",
      "Servos Invisíveis",
    ],
  ],
  [
    2,
    "enchantment",
    ["Desespero Esmagador", "Marca da Obediência", "Sussurros Insanos"],
  ],
  [
    2,
    "evocation",
    ["Bola de Fogo", "Flecha Ácida", "Relâmpago", "Sopro das Uivantes"],
  ],
  [
    2,
    "illusion",
    [
      "Aparência Perfeita",
      "Camuflagem Ilusória",
      "Esculpir Sons",
      "Invisibilidade",
    ],
  ],
  [
    2,
    "necromancy",
    ["Conjurar Mortos-Vivos", "Crânio Voador de Vladislav", "Toque Vampírico"],
  ],
  [2, "transmutation", ["Alterar Tamanho", "Metamorfose", "Velocidade"]],
  [
    3,
    "abjuration",
    ["Âncora Dimensional", "Dificultar Detecção", "Globo de Invulnerabilidade"],
  ],
  [3, "divination", ["Contato Extraplanar", "Lendas e Histórias", "Vidência"]],
  [
    3,
    "conjuration",
    ["Convocação Instantânea", "Enxame Rubro de Ichabod", "Teletransporte"],
  ],
  [
    3,
    "enchantment",
    ["Imobilizar", "Selo de Mana", "Alterar Memória", "Marionete"],
  ],
  [
    3,
    "evocation",
    [
      "Erupção Glacial",
      "Lança Ígnea de Aleph",
      "Muralha Elemental",
      "Raio Polar",
      "Relâmpago Flamejante de Reynard",
      "Talho Invisível de Edauros",
    ],
  ],
  [
    3,
    "illusion",
    [
      "Ilusão Lacerante",
      "Manto de Sombras",
      "Miragem",
      "Duplicata Ilusória",
      "Explosão Caleidoscópica",
    ],
  ],
  [
    3,
    "necromancy",
    [
      "Ferver Sangue",
      "Servo Morto-Vivo",
      "Tentáculos de Trevas",
      "Assassino Fantasmagórico",
      "Muralha de Ossos",
    ],
  ],
  [
    3,
    "transmutation",
    [
      "Pele de Pedra",
      "Telecinesia",
      "Transformação de Guerra",
      "Voo",
      "Animar Objetos",
      "Controlar a Gravidade",
      "Desintegrar",
      "Forma Etérea",
    ],
  ],
  [4, "abjuration", ["Campo Antimagia", "Libertação"]],
  [4, "divination", ["Sonho", "Visão da Verdade"]],
  [
    4,
    "conjuration",
    ["Conjurar Elemental", "Mão Poderosa de Talude", "Viagem Planar"],
  ],
  [5, "abjuration", ["Aprisionamento", "Engenho de Mana", "Invulnerabilidade"]],
  [5, "divination", ["Alterar Destino", "Projetar Consciência"]],
  [5, "conjuration", ["Buraco Negro", "Chuva de Meteoros", "Semiplano"]],
  [5, "enchantment", ["Legião", "Palavra Primordial", "Possessão"]],
  [
    5,
    "evocation",
    ["Barragem Elemental de Vectorius", "Deflagração de Mana", "Mata-Dragão"],
  ],
  [5, "illusion", ["Réquiem", "Sombra Assassina"]],
  [5, "necromancy", ["Roubar a Alma", "Toque da Morte"]],
  [5, "transmutation", ["Controlar o Tempo", "Desejo"]],
];

const divineSpells = [
  [
    1,
    "abjuration",
    [
      "Escudo da Fé",
      "Proteção Divina",
      "Resistência a Energia",
      "Santuário",
      "Suporte Ambiental",
    ],
  ],
  [
    1,
    "divination",
    ["Aviso", "Compreensão", "Detectar Ameaças", "Orientação", "Visão Mística"],
  ],
  [
    1,
    "conjuration",
    ["Arma Espiritual", "Caminhos da Natureza", "Criar Elementos", "Névoa"],
  ],
  [1, "enchantment", ["Acalmar Animal", "Bênção", "Comando", "Tranquilidade"]],
  [1, "evocation", ["Consagrar", "Curar Ferimentos", "Despedaçar", "Luz"]],
  [
    1,
    "necromancy",
    ["Escuridão", "Infligir Ferimentos", "Perdição", "Profanar"],
  ],
  [
    1,
    "transmutation",
    [
      "Abençoar Alimentos",
      "Arma Mágica",
      "Armamento da Natureza",
      "Controlar Plantas",
    ],
  ],
  [
    2,
    "abjuration",
    [
      "Círculo da Justiça",
      "Dissipar Magia",
      "Runa de Proteção",
      "Vestimenta da Fé",
    ],
  ],
  [
    2,
    "divination",
    [
      "Augúrio",
      "Condição",
      "Globo da Verdade de Gwen",
      "Mente Divina",
      "Voz Divina",
    ],
  ],
  [2, "conjuration", ["Enxame de Pestes", "Soco de Arsenal"]],
  [2, "enchantment", ["Aliado Animal", "Marca da Obediência", "Oração"]],
  [
    2,
    "evocation",
    ["Controlar Fogo", "Purificação", "Raio Solar", "Tempestade Divina"],
  ],
  [2, "illusion", ["Silêncio"]],
  [
    2,
    "necromancy",
    ["Conjurar Mortos-Vivos", "Miasma Mefítico", "Rogar Maldição"],
  ],
  [2, "transmutation", ["Controlar Madeira", "Físico Divino"]],
  [3, "abjuration", ["Banimento", "Proteção contra Magia"]],
  [
    3,
    "divination",
    ["Comunhão com a Natureza", "Lendas e Histórias", "Vidência"],
  ],
  [3, "conjuration", ["Servo Divino", "Viagem Arbórea"]],
  [
    3,
    "enchantment",
    [
      "Despertar Consciência",
      "Heroísmo",
      "Imobilizar",
      "Missão Divina",
      "Selo de Mana",
    ],
  ],
  [
    3,
    "evocation",
    ["Coluna de Chamas", "Dispersar as Trevas", "Sopro da Salvação"],
  ],
  [3, "illusion", ["Manto de Sombras"]],
  [3, "necromancy", ["Anular a Luz", "Poeira da Podridão", "Servo Morto-Vivo"]],
  [
    3,
    "transmutation",
    ["Controlar Água", "Controlar Terra", "Pele de Pedra", "Potência Divina"],
  ],
  [4, "abjuration", ["Cúpula de Repulsão", "Libertação"]],
  [4, "divination", ["Premonição", "Visão da Verdade"]],
  [4, "conjuration", ["Guardião Divino", "Viagem Planar"]],
  [4, "enchantment", ["Conceder Milagre"]],
  [
    4,
    "evocation",
    [
      "Círculo da Restauração",
      "Cólera de Azgher",
      "Manto do Cruzado",
      "Terremoto",
    ],
  ],
  [5, "abjuration", ["Aura Divina", "Invulnerabilidade", "Lágrimas de Wynna"]],
  [5, "divination", ["Projetar Consciência"]],
  [5, "conjuration", ["Buraco Negro", "Intervenção Divina"]],
  [5, "enchantment", ["Palavra Primordial"]],
  [5, "evocation", ["Fúria do Panteão", "Segunda Chance"]],
  [5, "necromancy", ["Reanimação Impura", "Roubar a Alma", "Toque da Morte"]],
];

function createSpellEntries(type, entries) {
  return entries.flatMap(([circle, school, names]) =>
    names.map((name) => ({
      id: name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      name,
      type,
      circle,
      school,
    })),
  );
}

export const spells = Object.freeze([
  ...createSpellEntries("arcane", arcaneSpells),
  ...createSpellEntries("divine", divineSpells),
]);

export function getAvailableSpells({ type, maximumCircle, schools = [] }) {
  if (!["arcane", "divine"].includes(type)) {
    throw new Error("Tipo de magia inválido.");
  }

  if (
    !Number.isInteger(maximumCircle) ||
    maximumCircle < 1 ||
    maximumCircle > 5
  ) {
    throw new Error("O círculo máximo deve estar entre 1 e 5.");
  }

  return spells.filter(
    (spell) =>
      spell.type === type &&
      spell.circle <= maximumCircle &&
      (schools.length === 0 || schools.includes(spell.school)),
  );
}
