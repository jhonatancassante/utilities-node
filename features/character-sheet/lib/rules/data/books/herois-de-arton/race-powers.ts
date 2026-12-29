import type { RacePower } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Presentes de Magia e de Caos do duende (Heróis de Arton, pp. 9–11). O duende
// escolhe três na criação e, uma vez por patamar, pode escolher um presente no
// lugar de um poder de classe. Todos são mágicos; a CD é Carisma.
//
// `effect`: o que o motor calcula (bônus de perícia, voo). `grantedSpells`: as
// magias que o presente permite lançar, por opção quando depende dela. Efeitos
// de ação, cena ou rolagem ficam só no texto.
const GIFT_PAGE = 9;

const entry = (
  id: string,
  name: string,
  description: string,
  extra: Partial<RacePower> = {},
): [id: string, power: RacePower] => [
  id,
  {
    id,
    raceId: "duende",
    name,
    description,
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage: GIFT_PAGE,
    ...extra,
  },
];

export const ELEMENTAL_AFFINITIES: Readonly<
  Record<
    string,
    { id: string; name: string; description: string; spells: string[] }
  >
> = Object.freeze({
  water: {
    id: "water",
    name: "Água",
    description:
      "Você recebe deslocamento de natação igual ao seu deslocamento base e pode lançar Criar Elementos (apenas água) e Névoa.",
    spells: ["criar-elementos", "nevoa"],
  },
  fire: {
    id: "fire",
    name: "Fogo",
    description:
      "Você recebe redução de fogo 5 e pode lançar Criar Elementos (apenas fogo) e Explosão de Chamas.",
    spells: ["criar-elementos", "explosao-de-chamas"],
  },
  plant: {
    id: "plant",
    name: "Vegetação",
    description:
      "Você pode atravessar terrenos difíceis naturais sem sofrer redução em seu deslocamento e pode lançar Armamento da Natureza e Controlar Plantas.",
    spells: ["armamento-da-natureza", "controlar-plantas"],
  },
});

export const DUENDE_CURSE_EFFECTS: Readonly<Record<string, string>> =
  Object.freeze({
    "profound-apathy":
      "Apatia Profunda: a criatura fica alquebrada e frustrada.",
    "jelly-heart":
      "Coração de Geleia: a criatura fica abalada e, na primeira vez que tentar uma ação hostil em cada cena, repete o teste de resistência; se falhar, não consegue e perde a ação.",
    "sudden-aging": "Envelhecimento Súbito: a criatura fica fraca e lenta.",
    "summer-madness":
      "Loucura do Verão: no início de cada cena, a criatura repete o teste de resistência; se falhar, fica confusa.",
    "thousand-warts":
      "Mil Verrugas: a vítima sofre –2 em Carisma e, na primeira vez em cada cena que outra criatura inicie o turno em alcance curto dela, essa criatura faz um teste de Vontade; se falhar, a atitude dela piora em uma categoria.",
    "ruin-of-the-body":
      "Ruína do Corpo: a criatura fica fatigada e vulnerável.",
  });

export const DUENDE_WILD_FORMS: readonly string[] = Object.freeze([
  "agile",
  "ferocious",
  "resistant",
  "sneaky",
  "swift",
]);

export const heroesOfArtonRacePowers: Readonly<Record<string, RacePower>> =
  Object.freeze(
    Object.fromEntries([
      entry(
        "elemental-affinity",
        "Afinidade Elemental",
        "Você tem ligação com um elemento do mundo natural (água, fogo ou vegetação) e recebe o benefício e as magias do elemento (atributo-chave Carisma). Se aprender uma delas de novo, o custo diminui em –1 PM.",
        {
          options: [
            {
              key: "element",
              kind: "choice",
              label: "Elemento",
              values: Object.keys(ELEMENTAL_AFFINITIES),
              labels: Object.fromEntries(
                Object.values(ELEMENTAL_AFFINITIES).map(({ id, name }) => [
                  id,
                  name,
                ]),
              ),
            },
          ],
        },
      ),
      entry(
        "enchant-objects",
        "Encantar Objetos",
        "Com uma ação de movimento e 3 PM, você toca um item e coloca nele um encanto pertinente à sua escolha (por exemplo, um encanto de arma em uma arma). O encanto não pode ter pré-requisitos e dura até o fim da cena ou até você usar este poder de novo.",
      ),
      entry(
        "enchant",
        "Enfeitiçar",
        "Você pode lançar Enfeitiçar e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um arcanista de seu nível.",
        { grantedSpells: ["enfeiticar"] },
      ),
      entry(
        "invisibility",
        "Invisibilidade",
        "Você pode lançar Invisibilidade e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um arcanista de seu nível.",
        { grantedSpells: ["invisibilidade"] },
      ),
      entry(
        "nature-tongue",
        "Língua da Natureza",
        "Você recebe +2 em Adestramento e Sobrevivência e pode falar com animais e plantas (como o efeito da magia Voz Divina).",
        { effect: { skillBonuses: { animalHandling: 2, survival: 2 } } },
      ),
      entry(
        "curse",
        "Maldição",
        "Com uma ação padrão e 3 PM, você amaldiçoa uma criatura em alcance curto, que faz um teste de resistência (Fortitude ou Vontade, à sua escolha); se falhar, sofre o efeito escolhido; se passar, fica imune a este presente por um dia. A maldição é permanente, mas você pode cancelá-la como ação livre e só mantém uma por vez; Purificação com o aprimoramento de +7 PM a cura. As escolhas não podem ser mudadas.",
        {
          options: [
            {
              key: "save",
              kind: "choice",
              label: "Teste de resistência",
              values: ["fortitude", "will"],
              labels: { fortitude: "Fortitude", will: "Vontade" },
            },
            {
              key: "effect",
              kind: "choice",
              label: "Efeito da maldição",
              values: Object.keys(DUENDE_CURSE_EFFECTS),
              labels: Object.fromEntries(
                Object.entries(DUENDE_CURSE_EFFECTS).map(([id, text]) => [
                  id,
                  text.split(":")[0]!,
                ]),
              ),
            },
          ],
        },
      ),
      entry(
        "more-there-than-here",
        "Mais Lá do que Aqui",
        "Com uma ação padrão e 2 PM, você faz seu corpo, exceto por uma parte (como a cabeça ou uma cauda), desaparecer pela cena. Nesse estado recebe camuflagem leve e +5 em Furtividade.",
      ),
      entry(
        "animal-metamorphosis",
        "Metamorfose Animal",
        "Escolha uma forma selvagem do druida (Tormenta20, p. 63). Com uma ação completa e 3 PM, você assume essa forma, com todos os modificadores. Diferente do druida, pode falar e lançar magias na forma selvagem, mas só assume a forma escolhida e apenas na versão básica.",
        {
          options: [
            {
              key: "form",
              kind: "choice",
              label: "Forma selvagem",
              values: DUENDE_WILD_FORMS,
              labels: {
                agile: "Ágil",
                ferocious: "Feroz",
                resistant: "Resistente",
                sneaky: "Sorrateira",
                swift: "Veloz",
              },
            },
          ],
        },
      ),
      entry(
        "prophetic-dreams",
        "Sonhos Proféticos",
        "Uma vez por cena, você gasta 3 PM para ter uma visão. Role 1d20: até o fim da cena, pode substituir o resultado do d20 de um teste realizado por uma criatura em alcance curto pelo dado que rolou.",
      ),
      entry(
        "speed-of-thought",
        "Velocidade do Pensamento",
        "No seu primeiro turno em cada cena, você pode gastar 2 PM para realizar uma ação padrão adicional. Se fizer isso, você pula seu turno na segunda rodada.",
      ),
      entry(
        "fey-sight",
        "Visão Feérica",
        "Você recebe visão na penumbra e está permanentemente sob efeito da magia Visão Mística com o aprimoramento de enxergar criaturas e objetos invisíveis.",
      ),
      entry(
        "flight",
        "Voo",
        "Você possui asas ou outra fonte de voo mágico. Flutua 1,5 m acima do chão com deslocamento igual ao base +3 m, ignorando terreno difícil e ficando imune a dano por queda (a menos que inconsciente). Também pode voar, o que é cansativo: gasta 1 PM por rodada para voar com deslocamento igual ao base +6 m.",
        { effect: { flight: { movementBonus: 6, costPerRound: 1 } } },
      ),
    ]),
  );
