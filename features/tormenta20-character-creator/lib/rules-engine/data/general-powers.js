const entries = [
  [
    "acuidade-com-arma",
    "Acuidade com Arma",
    "combat",
    { attribute: "dexterity", minimum: 1 },
  ],
  [
    "arma-secundaria-grande",
    "Arma Secundária Grande",
    "combat",
    { power: "estilo-de-duas-armas" },
  ],
  [
    "arremesso-potente",
    "Arremesso Potente",
    "combat",
    {
      all: [
        { attribute: "strength", minimum: 1 },
        { power: "estilo-de-arremesso" },
      ],
    },
  ],
  [
    "arremesso-multiplo",
    "Arremesso Múltiplo",
    "combat",
    {
      all: [
        { attribute: "dexterity", minimum: 1 },
        { power: "estilo-de-arremesso" },
      ],
    },
  ],
  [
    "ataque-com-escudo",
    "Ataque com Escudo",
    "combat",
    { power: "estilo-de-arma-e-escudo" },
  ],
  [
    "ataque-pesado",
    "Ataque Pesado",
    "combat",
    { power: "estilo-de-duas-maos" },
  ],
  [
    "ataque-poderoso",
    "Ataque Poderoso",
    "combat",
    { attribute: "strength", minimum: 1 },
  ],
  [
    "ataque-preciso",
    "Ataque Preciso",
    "combat",
    { power: "estilo-de-uma-arma" },
  ],
  [
    "bloqueio-com-escudo",
    "Bloqueio com Escudo",
    "combat",
    { power: "estilo-de-arma-e-escudo" },
  ],
  ["carga-de-cavalaria", "Carga de Cavalaria", "combat", { power: "ginete" }],
  [
    "combate-defensivo",
    "Combate Defensivo",
    "combat",
    { attribute: "intelligence", minimum: 1 },
  ],
  [
    "derrubar-aprimorado",
    "Derrubar Aprimorado",
    "combat",
    { power: "combate-defensivo" },
  ],
  [
    "desarmar-aprimorado",
    "Desarmar Aprimorado",
    "combat",
    { power: "combate-defensivo" },
  ],
  [
    "disparo-preciso",
    "Disparo Preciso",
    "combat",
    { any: [{ power: "estilo-de-disparo" }, { power: "estilo-de-arremesso" }] },
  ],
  [
    "disparo-rapido",
    "Disparo Rápido",
    "combat",
    {
      all: [
        { attribute: "dexterity", minimum: 1 },
        { power: "estilo-de-disparo" },
      ],
    },
  ],
  [
    "empunhadura-poderosa",
    "Empunhadura Poderosa",
    "combat",
    { attribute: "strength", minimum: 3 },
  ],
  ["encouracado", "Encouraçado", "combat", { proficiency: "heavy-armor" }],
  ["esquiva", "Esquiva", "combat", { attribute: "dexterity", minimum: 1 }],
  ["estilo-desarmado", "Estilo Desarmado", "combat", { trainedSkill: "fight" }],
  [
    "estilo-de-arma-e-escudo",
    "Estilo de Arma e Escudo",
    "combat",
    { proficiency: "shields" },
  ],
  [
    "estilo-de-arma-longa",
    "Estilo de Arma Longa",
    "combat",
    { all: [{ attribute: "strength", minimum: 1 }, { trainedSkill: "fight" }] },
  ],
  [
    "estilo-de-arremesso",
    "Estilo de Arremesso",
    "combat",
    { trainedSkill: "aim" },
  ],
  ["estilo-de-disparo", "Estilo de Disparo", "combat", { trainedSkill: "aim" }],
  [
    "estilo-de-duas-armas",
    "Estilo de Duas Armas",
    "combat",
    {
      all: [{ attribute: "dexterity", minimum: 2 }, { trainedSkill: "fight" }],
    },
  ],
  [
    "estilo-de-duas-maos",
    "Estilo de Duas Mãos",
    "combat",
    { all: [{ attribute: "strength", minimum: 2 }, { trainedSkill: "fight" }] },
  ],
  [
    "estilo-de-uma-arma",
    "Estilo de Uma Arma",
    "combat",
    { trainedSkill: "fight" },
  ],
  [
    "finta-aprimorada",
    "Finta Aprimorada",
    "combat",
    { trainedSkill: "deception" },
  ],
  ["foco-em-arma", "Foco em Arma", "combat", { proficiency: "chosen-weapon" }],
  ["ginete", "Ginete", "combat", { trainedSkill: "ride" }],
  [
    "inexpugnavel",
    "Inexpugnável",
    "combat",
    { all: [{ power: "encouracado" }, { minLevel: 6 }] },
  ],
  [
    "fanatico",
    "Fanático",
    "combat",
    { all: [{ power: "encouracado" }, { minLevel: 12 }] },
  ],
  [
    "mira-apurada",
    "Mira Apurada",
    "combat",
    {
      all: [{ attribute: "wisdom", minimum: 1 }, { power: "disparo-preciso" }],
    },
  ],
  ["piqueiro", "Piqueiro", "combat", { power: "estilo-de-arma-longa" }],
  [
    "presenca-aterradora",
    "Presença Aterradora",
    "combat",
    { trainedSkill: "intimidation" },
  ],
  ["proficiencia", "Proficiência", "combat", {}],
  ["quebrar-aprimorado", "Quebrar Aprimorado", "combat", {}],
  [
    "reflexos-de-combate",
    "Reflexos de Combate",
    "combat",
    { attribute: "dexterity", minimum: 1 },
  ],
  ["saque-rapido", "Saque Rápido", "combat", { trainedSkill: "initiative" }],
  ["trespassar", "Trespassar", "combat", {}],
  [
    "vitalidade",
    "Vitalidade",
    "combat",
    { attribute: "constitution", minimum: 1 },
  ],
  [
    "acrobatico",
    "Acrobático",
    "destiny",
    { attribute: "dexterity", minimum: 2 },
  ],
  ["ao-sabor-do-destino", "Ao Sabor do Destino", "destiny", { minLevel: 6 }],
  [
    "aparencia-inofensiva",
    "Aparência Inofensiva",
    "destiny",
    { attribute: "charisma", minimum: 1 },
  ],
  ["atletico", "Atlético", "destiny", { attribute: "strength", minimum: 2 }],
  ["atraente", "Atraente", "destiny", { attribute: "charisma", minimum: 1 }],
  ["comandar", "Comandar", "destiny", { attribute: "charisma", minimum: 1 }],
  [
    "costas-largas",
    "Costas Largas",
    "destiny",
    {
      all: [
        { attribute: "constitution", minimum: 1 },
        { attribute: "strength", minimum: 1 },
      ],
    },
  ],
  [
    "foco-em-pericia",
    "Foco em Perícia",
    "destiny",
    { trainedSkill: "chosen-skill" },
  ],
  [
    "inventario-organizado",
    "Inventário Organizado",
    "destiny",
    { attribute: "intelligence", minimum: 1 },
  ],
  [
    "investigador",
    "Investigador",
    "destiny",
    { attribute: "intelligence", minimum: 1 },
  ],
  ["lobo-solitario", "Lobo Solitário", "destiny", {}],
  [
    "medicina",
    "Medicina",
    "destiny",
    {
      all: [{ attribute: "wisdom", minimum: 1 }, { trainedSkill: "medicine" }],
    },
  ],
  [
    "parceiro",
    "Parceiro",
    "destiny",
    {
      all: [
        { minLevel: 5 },
        {
          any: [
            { trainedSkill: "animalHandling" },
            { trainedSkill: "diplomacy" },
          ],
        },
      ],
    },
  ],
  [
    "sentidos-agucados",
    "Sentidos Aguçados",
    "destiny",
    {
      all: [
        { attribute: "wisdom", minimum: 1 },
        { trainedSkill: "perception" },
      ],
    },
  ],
  ["sortudo", "Sortudo", "destiny", {}],
  ["surto-heroico", "Surto Heroico", "destiny", {}],
  ["torcida", "Torcida", "destiny", { attribute: "charisma", minimum: 1 }],
  ["treinamento-em-pericia", "Treinamento em Perícia", "destiny", {}],
  ["veneficio", "Venefício", "destiny", { trainedSkill: "craft-alchemist" }],
  [
    "vontade-de-ferro",
    "Vontade de Ferro",
    "destiny",
    { attribute: "wisdom", minimum: 1 },
  ],
  [
    "celebrar-ritual",
    "Celebrar Ritual",
    "magic",
    {
      all: [
        { minLevel: 8 },
        { any: [{ trainedSkill: "mysticism" }, { trainedSkill: "religion" }] },
      ],
    },
  ],
  [
    "escrever-pergaminho",
    "Escrever Pergaminho",
    "magic",
    {
      all: [{ trainedSkill: "craft-scribe" }, { classFeature: "spellcasting" }],
    },
  ],
  ["foco-em-magia", "Foco em Magia", "magic", { classFeature: "spellcasting" }],
  ["magia-acelerada", "Magia Acelerada", "magic", { spellCircle: 2 }],
  [
    "magia-ampliada",
    "Magia Ampliada",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "magia-discreta",
    "Magia Discreta",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "magia-ilimitada",
    "Magia Ilimitada",
    "magic",
    { classFeature: "spellcasting" },
  ],
  [
    "preparar-pocao",
    "Preparar Poção",
    "magic",
    {
      all: [
        { trainedSkill: "craft-alchemist" },
        { classFeature: "spellcasting" },
      ],
    },
  ],
];

// Exceções expressas no livro v1.2: cada repetição exige uma escolha diferente.
// Exceções expressas no livro v1.2: cada repetição exige uma escolha diferente.
const repeatablePowerIds = new Set([
  "foco-em-arma",
  "foco-em-pericia",
  "foco-em-magia",
  "proficiencia",
  "treinamento-em-pericia",
]);

export const generalPowers = Object.freeze(
  Object.fromEntries(
    entries.map(([id, name, category, requirements]) => [
      id,
      {
        id,
        name,
        category,
        requirements,
        repeatable: repeatablePowerIds.has(id),
      },
    ]),
  ),
);
