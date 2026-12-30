import type { Armor } from "@/features/character-sheet/lib/rules/data/armors.ts";
import type { Weapon } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import type { EquipmentItem } from "@/features/character-sheet/lib/rules/data/items.ts";
import {
  SOURCE_GODS_OF_ARTON,
  SOURCE_THREATS_OF_ARTON,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

// Novos itens mágicos e artefatos de Ameaças de Arton (pp. 402–403). Só o que
// vale sempre entra na ficha; o resto fica no texto. Também inclui a Armadura
// dos Neladriel Muhir (Deuses de Arton, p. 281).
const accessoryRows: (Omit<EquipmentItem, "source" | "category" | "spaces"> & {
  artifact?: boolean;
})[] = [
  {
    id: "chifre-de-unicornio",
    name: "Chifre de Unicórnio",
    price: 120000,
    sourcePage: 402,
    effect:
      "Acessório maior. Empunhando o chifre, você lança Curar Ferimentos e Purificação (custo –1 PM se já conhece, cumulativo) e, uma vez, Segunda Chance, quando ele perde todos os poderes. Também pode ser empunhado como espada curta formidável. Não pode ser fabricado; só se obtém de um unicórnio morto (muitos devotos de Allihanna e Marah condenam isso).",
  },
  {
    id: "fragmento-de-filactério",
    name: "Fragmento de Filactério",
    price: 90000,
    sourcePage: 402,
    slot: "held",
    mana: 20,
    effect:
      "Acessório maior. Conta como costela de lich poderosa: +20 PM (somente após um dia de uso). Só se obtém de um filactério estilhaçado.",
  },
  {
    id: "pilao-conspurcado",
    name: "Pilão Conspurcado",
    price: 21000,
    sourcePage: 403,
    slot: "held",
    effect:
      "Acessório médio. Conta como costela de lich: o custo das magias de encantamento e necromancia lançadas por ele diminui em –1 PM e a CD para resistir a elas aumenta em +2.",
  },
  {
    id: "amuleto-do-abutre",
    name: "Amuleto do Abutre",
    price: 0,
    sourcePage: 403,
    slot: "worn",
    mana: 50,
    artifact: true,
    effect:
      "Artefato. +50 PM (somente após um dia de uso), +5 na CD para resistir às suas magias arcanas e a habilidade Conhecimento Sequestrado (CD Int). Funciona como segundo filactério de Ferren Asloth: no início de cada dia de uso, teste de Vontade (CD 20 + 1 por dia); três falhas destroem a alma do portador.",
  },
];

export const threatsOfArtonMagicItems: readonly EquipmentItem[] = Object.freeze(
  accessoryRows.map(({ artifact, ...row }) => ({
    ...row,
    source: SOURCE_THREATS_OF_ARTON,
    category: artifact ? "magic-artifact" : "magic-accessory",
    spaces: 1,
  })),
);

// [id, nome, base, preço, página, ataque, dano, efeito, extras]
const weaponRows: [
  id: string,
  name: string,
  baseId: string,
  price: number,
  sourcePage: number,
  attack: number,
  damage: number,
  effect: string,
][] = [
  [
    "pistola-demoniaca",
    "Pistola Demoníaca",
    "pistol",
    72250,
    403,
    2,
    2,
    "Arma específica média. Pistola ameaçadora formidável profana, sempre carregada e sem necessidade de munição; só pode ser obtida em pacto com um demônio da pólvora. Uma vez por dia, o portador sofre o impulso de atirar em uma criatura inteligente aleatória à vista (Vontade CD 25 resiste).",
  ],
  [
    "uyzrrak-dakthra",
    "Uyzrrak Da’ukthra",
    "greataxe",
    78050,
    403,
    4,
    6,
    "Arma específica média. Machado de guerra magnífico aumentado atroz de adamante. Empunhado por um duyshidakk, causa +2d8 de dano contra quem não for duyshidakk e recebe um encanto adicional conforme o elemento do círculo intermediário do Akzath mais próximo.",
  ],
  [
    "rompedor-da-realidade",
    "Rompedor da Realidade",
    "greataxe",
    0,
    403,
    4,
    6,
    "Artefato lefeu. Machado de guerra gigante atroz pungente anticriatura (não lefeu) magnífico de matéria vermelha: ignora redução de dano, fortificação e imunidade a críticos; a criatura atingida perde 1 ponto cumulativo de um atributo aleatório (Fortitude CD For evita). Um não lefeu que o empunhe fica debilitado até o fim da cena.",
  ],
];

export function buildThreatsOfArtonMagicWeapons(
  baseWeapons: readonly Weapon[],
): Weapon[] {
  const byId = new Map(baseWeapons.map((weapon) => [weapon.id, weapon]));

  return weaponRows.map(
    ([id, name, baseId, price, sourcePage, attack, damage, effect]) => {
      const base = byId.get(baseId);

      if (!base) {
        throw new Error(`Arma base não encontrada: ${baseId}.`);
      }

      return {
        ...base,
        id,
        name,
        baseId,
        source: SOURCE_THREATS_OF_ARTON,
        sourcePage,
        price,
        magic: true,
        specific: true,
        attackBonus: attack,
        damageBonus: damage,
        effect,
      };
    },
  );
}

const armorRows: (Partial<Armor> & { id: string; base: string })[] = [
  {
    id: "grilhao-de-descrenca",
    name: "Grilhão de Descrença",
    base: "full-plate",
    source: SOURCE_THREATS_OF_ARTON,
    price: 24000,
    sourcePage: 402,
    defenseBonus: 11,
    armorPenalty: -6,
    savingThrowBonuses: { fortitude: 1, reflexes: 1, will: 1 },
    effect:
      "Armadura específica menor. Armadura completa reforçada e selada com forte maldição divina: uma vez vestida, não pode ser retirada, e quem chegar a 0 PV com ela não pode ser ressuscitado e vira um guerreiro perpétuo. Não pode ser fabricada.",
  },
  {
    id: "armadura-dos-neladriel-muhir",
    name: "Armadura dos Neladriel Muhir",
    base: "half-plate",
    source: SOURCE_GODS_OF_ARTON,
    price: 65000,
    sourcePage: 281,
    defenseBonus: 13,
    armorPenalty: -3,
    spaces: 4,
    maxDexterityInDefense: Infinity,
    effect:
      "Armadura específica maior. Meia armadura reforçada guardiã de mitral que conta como armadura leve para aplicar a Destreza na Defesa e para habilidades que não funcionam com armadura pesada (como Escaramuça e Evasão).",
  },
];

export function buildThreatsOfArtonMagicArmors(
  baseArmors: readonly Armor[],
): Armor[] {
  const byId = new Map(baseArmors.map((armor) => [armor.id, armor]));

  return armorRows.map(({ base: baseId, ...row }) => {
    const base = byId.get(baseId);

    if (!base) {
      throw new Error(`Armadura base não encontrada: ${baseId}.`);
    }
    return { ...base, ...row, baseId, magic: true, specific: true };
  });
}
