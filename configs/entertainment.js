export const ENTERTAINMENT_BASE_PATH = "/entertainment";

const entertainmentAppsList = [
  {
    slug: "pokemon-pocket",
    title: "Coleção do Pokémon TCG Pocket",
    description:
      "Acompanhe as cartas que você já tem e as que faltam em cada coleção do Pokémon TCG Pocket.",
    icon: "fa-layer-group",
    href: "/entertainment/pokemon-pocket",
    requiredFeature: "read:pocket_collection",
  },
  {
    slug: "tormenta20-character-creator",
    title: "Criador de Personagens de Tormenta20",
    description:
      "Monte uma ficha de personagem de Tormenta20 com escolhas e cálculos validados pelas regras da edição Jogo do Ano.",
    icon: "fa-dragon",
    href: "/entertainment/tormenta20-character-creator",
  },
  {
    slug: "mtg-adventure-creator",
    title: "Criador de Aventuras de Magic",
    description:
      "Transforme cinco cartas aleatórias de Magic: The Gathering no ponto de partida de uma aventura de RPG.",
    icon: "fa-hat-wizard",
    href: "/entertainment/mtg-adventure-creator",
  },
];

// Ordem alfabética pelo título (pt-BR), independente da ordem de declaração.
export const entertainmentApps = Object.freeze(
  [...entertainmentAppsList]
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
    .map((app) => Object.freeze({ ...app })),
);

export function getVisibleEntertainmentApps(user) {
  return entertainmentApps.filter(
    (app) =>
      !app.requiredFeature || user?.features?.includes(app.requiredFeature),
  );
}

export function getEntertainmentAppBySlug(slug) {
  return entertainmentApps.find((app) => app.slug === slug);
}
