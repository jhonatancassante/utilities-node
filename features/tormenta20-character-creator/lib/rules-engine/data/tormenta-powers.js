const entries = [
  ["anatomia-insana", "Anatomia Insana", 0],
  ["legiao-aberrante", "Legião Aberrante", 3],
  ["antenas", "Antenas", 0],
  ["armamento-aberrante", "Armamento Aberrante", 1],
  ["articulacoes-flexiveis", "Articulações Flexíveis", 0],
  ["asas-insetoides", "Asas Insetoides", 4],
  ["carapaca", "Carapaça", 0],
  ["corpo-aberrante", "Corpo Aberrante", 1],
  ["cuspir-enxame", "Cuspir Enxame", 0],
  ["dentes-afiados", "Dentes Afiados", 0],
  ["larva-explosiva", "Larva Explosiva", 0],
  ["desprezar-a-realidade", "Desprezar a Realidade", 4],
  ["empunhadura-rubra", "Empunhadura Rubra", 0],
  ["fome-de-mana", "Fome de Mana", 0],
  ["maos-membranosas", "Mãos Membranosas", 0],
  ["membros-estendidos", "Membros Estendidos", 0],
  ["membros-extras", "Membros Extras", 4],
  ["mente-aberrante", "Mente Aberrante", 0],
  ["olhos-vermelhos", "Olhos Vermelhos", 0],
  ["pele-corrompida", "Pele Corrompida", 0],
  ["sangue-acido", "Sangue Ácido", 0],
  ["visco-rubro", "Visco Rubro", 0],
];

export const tormentaPowers = Object.freeze(
  Object.fromEntries(
    entries.map(([id, name, minimumPowers]) => [
      id,
      {
        id,
        name,
        category: "tormenta",
        requirements: minimumPowers
          ? { minPowers: minimumPowers }
          : {},
      },
    ]),
  ),
);
