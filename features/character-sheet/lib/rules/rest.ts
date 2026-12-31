import { getCharacterTier } from "@/features/character-sheet/lib/rules/progression-validation.ts";
import { CHARACTER_TIERS } from "@/features/character-sheet/lib/rules/constants.ts";
import type { Vitals } from "@/features/character-sheet/lib/vitals.ts";

// Recuperação com uma noite de sono (p. 106): metade do nível, o nível, o dobro ou
// o triplo, conforme onde se dorme.
export const REST_CONDITIONS = [
  { id: "bad", label: "Ruim (ao relento, sem acampamento)" },
  { id: "normal", label: "Normal (acampamento ou estalagem comum)" },
  { id: "comfortable", label: "Confortável (quarto privativo)" },
  { id: "luxurious", label: "Luxuosa (as melhores estalagens)" },
] as const;

export type RestConditionId = (typeof REST_CONDITIONS)[number]["id"];

const NORMAL = 1;
const COMFORTABLE = 2;
const LUXURIOUS = 3;

// Pratos especiais: só um por dia (p. 162).
export const REST_FOODS = [
  {
    id: "adventurer-meal",
    label: "Prato do aventureiro",
    hitPoints: 1,
    mana: 0,
  },
  { id: "fish-soup", label: "Sopa de peixe", hitPoints: 0, mana: 1 },
  { id: "gorlogg-stew", label: "Gorlogg ensopado", hitPoints: 1, mana: 1 },
] as const;

export type RestContext = {
  level: number;
  abilities: readonly string[];
  deityId?: string;
  ageComplications?: readonly string[];
  // Itens e encantos do inventário.
  itemIds: readonly string[];
};

type Resource = "hitPoints" | "mana";

type RestRule = {
  id: string;
  label: string;
  when?: (context: RestContext) => boolean;
  // Depende da noite: o jogador liga. Sem isto, vale sempre.
  choice?: "on" | "off";
  // Muda a categoria do descanso (0 a 3).
  adjust?: (category: number, resource: Resource) => number;
  // Pontos por nível a mais.
  perLevel?: (context: RestContext) => Partial<Record<Resource, number>>;
  // Não recupera nada.
  blocks?: readonly Resource[];
};

const has =
  (...ids: string[]) =>
  ({ abilities }: RestContext) =>
    ids.some((id) => abilities.includes(id));
const carries =
  (id: string) =>
  ({ itemIds }: RestContext) =>
    itemIds.includes(id);
const atLeast = (minimum: number) => (category: number) =>
  Math.max(minimum, category);
const better = (category: number) => Math.min(LUXURIOUS, category + 1);

// Quem não dorme recupera sempre como em condição normal, sem bônus nem comida.
const isUnaffected = has(
  "artificial-creature",
  "price-of-undeath",
  "yidishan-mechanical-hybrid",
);

// Aplicadas nesta ordem.
const restRules: readonly RestRule[] = [
  {
    id: "descanso-natural",
    label: "Descanso Natural: ao relento conta como confortável",
    when: has("descanso-natural"),
    adjust: (category) => (category === 0 ? COMFORTABLE : category),
  },
  {
    id: "berco-das-fadas",
    label: "Dormiu no Berço das Fadas",
    when: carries("berco-das-fadas"),
    choice: "on",
    adjust: atLeast(COMFORTABLE),
  },
  { id: "stoic", label: "Estoico", when: has("stoic"), adjust: better },
  { id: "page", label: "Pajem", when: has("page"), adjust: better },
  {
    id: "dadiva-paroquia",
    label: "Paróquia",
    when: has("dadiva-paroquia"),
    adjust: better,
  },
  {
    id: "cozy",
    label: "Dormiu com a roupa Aconchegante",
    when: carries("cozy"),
    choice: "on",
    adjust: better,
  },
  {
    id: "nightgown",
    label: "Dormiu só de camisolão",
    when: carries("nightgown"),
    choice: "off",
    adjust: (category) => (category === COMFORTABLE ? LUXURIOUS : category),
  },
  {
    id: "heritage-vitalia",
    label: "Herança de Vitalia",
    when: has("heritage-vitalia"),
    adjust: (category, resource) =>
      resource === "hitPoints" ? better(category) : category,
  },
  {
    id: "sono-reparador",
    label: "Sono Reparador nos PV",
    when: has("sono-reparador"),
    choice: "off",
    adjust: (category, resource) =>
      resource === "hitPoints" && category >= NORMAL
        ? better(category)
        : category,
  },
  {
    id: "sono-reparador-pm",
    label: "Sono Reparador nos PM",
    when: has("sono-reparador"),
    choice: "off",
    adjust: (category, resource) =>
      resource === "mana" && category >= NORMAL ? better(category) : category,
  },
  {
    id: "bad-sleep",
    label: "Sono ruim (idade)",
    when: ({ ageComplications }) =>
      Boolean(ageComplications?.includes("bad-sleep")),
    adjust: (category) => category - 1,
  },
  {
    id: "minimum",
    label: "Recupera pelo menos o seu nível",
    when: has(
      "street-rat",
      "rustic-life",
      "cria-da-favela",
      "corvo-atras-das-linhas-inimigas",
    ),
    adjust: atLeast(NORMAL),
  },
  {
    id: "voracis-jungle-queen",
    label: "Rainha da Selva",
    when: has("voracis-jungle-queen"),
    perLevel: () => ({ hitPoints: 1 }),
  },
  {
    id: "prolonged-care",
    label: "Recebeu cuidados prolongados (Cura, CD 15)",
    choice: "off",
    perLevel: (context) => ({
      hitPoints: has("chassis-sucata")(context) ? 2 : 1,
    }),
  },
  {
    id: "campfire-story",
    label: "Ouviu as histórias de um bardo",
    choice: "off",
    perLevel: () => ({ mana: 1 }),
  },
  {
    id: "without-water",
    label: "Mais de um dia sem contato com água",
    when: has(
      "amphibious-transformation",
      "sea-elf-water-dependence",
      "chassis-barro",
    ),
    choice: "off",
    blocks: ["mana"],
  },
  {
    id: "large-community",
    label: "Dormiu em comunidade maior que uma aldeia",
    when: ({ deityId }) => deityId === "allihanna" || deityId === "ur",
    choice: "off",
    blocks: ["hitPoints", "mana"],
  },
];

export type RestChoices = {
  conditionId: RestConditionId;
  toggled: Readonly<Record<string, boolean>>;
  foodId: string;
  // Aliados com Conforto Familiar que dormem por perto.
  familyAllies: number;
  extraHitPoints: number;
  extraMana: number;
};

const isOn = ({ id, choice }: RestRule, { toggled }: RestChoices) =>
  !choice || (toggled[id] ?? choice === "on");

// Quanto uma noite de sono devolve, com o que entrou na conta e o que o jogador
// pode ligar.
export function calculateRest(context: RestContext, choices: RestChoices) {
  const { level } = context;
  const unaffected = isUnaffected(context);
  const available = restRules.filter(
    ({ when, adjust }) => (!when || when(context)) && !(unaffected && adjust),
  );
  const applied = available.filter((rule) => isOn(rule, choices));
  const food = unaffected
    ? undefined
    : REST_FOODS.find(({ id }) => id === choices.foodId);
  const recover = (resource: Resource, extra: number) => {
    if (applied.some(({ blocks }) => blocks?.includes(resource))) {
      return 0;
    }

    const category = applied.reduce(
      (current, { adjust }) => adjust?.(current, resource) ?? current,
      unaffected
        ? NORMAL
        : REST_CONDITIONS.findIndex(({ id }) => id === choices.conditionId),
    );
    const base =
      category > 0
        ? level * category
        : category === 0
          ? Math.floor(level / 2)
          : 1;
    const perLevel = applied.reduce(
      (sum, rule) => sum + (rule.perLevel?.(context)[resource] || 0),
      food?.[resource] || 0,
    );

    return Math.max(0, base + perLevel * level + extra);
  };
  const tier = CHARACTER_TIERS.indexOf(getCharacterTier(level)) + 1;
  // O próprio personagem também conta, se há com quem dormir (Heróis de Arton,
  // p. 93).
  const family =
    has("conforto-familiar")(context) && choices.familyAllies > 0
      ? choices.familyAllies + 1
      : 0;
  const hasQuietDay = has("aristocrata-daizenshi")(context);

  return {
    hitPoints: recover("hitPoints", choices.extraHitPoints),
    mana: recover("mana", choices.extraMana),
    temporaryHitPoints: 3 * tier * family,
    temporaryMana:
      tier * family +
      (hasQuietDay && choices.toggled["aristocrata-daizenshi"]
        ? Math.floor(level / 2)
        : 0),
    automatic: available
      .filter(({ choice }) => !choice)
      .map(({ label }) => label)
      .concat(
        unaffected ? "Recupera sempre como em condição normal, sem comida" : [],
      ),
    toggles: [
      ...available
        .filter(({ choice }) => choice)
        .map((rule) => ({
          id: rule.id,
          label: rule.label,
          checked: isOn(rule, choices),
        })),
      ...(hasQuietDay
        ? [
            {
              id: "aristocrata-daizenshi",
              label:
                "Sem testes de Enganação, Furtividade ou Ladinagem desde o último descanso",
              checked: Boolean(choices.toggled["aristocrata-daizenshi"]),
            },
          ]
        : []),
    ],
    unaffected,
    hasFamily: has("conforto-familiar")(context),
  };
}

// Os temporários e os efeitos do dia acabam (p. 106).
export const applyRest = (
  vitals: Vitals,
  rest: Pick<
    ReturnType<typeof calculateRest>,
    "hitPoints" | "mana" | "temporaryHitPoints" | "temporaryMana"
  >,
  totalMana: number,
): Vitals => ({
  hitPointsLost: Math.max(0, vitals.hitPointsLost - rest.hitPoints),
  manaLost: Math.max(0, Math.min(vitals.manaLost, totalMana) - rest.mana),
  temporaryHitPoints: rest.temporaryHitPoints,
  temporaryMana: rest.temporaryMana,
  activeEffects: [],
});
