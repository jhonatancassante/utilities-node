import type { Armor } from "@/features/character-sheet/lib/rules/data/armors.ts";
import type { Weapon } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import type {
  EquipmentItem,
  ItemEffects,
  ItemRow,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Armas, armaduras e escudos mágicos específicos (Tabelas 3-9 e 3-10, pp. 257–260).
// [id, nome, categoria, preço, espaços, página]. `grade` é a classe do item.
const heroesMagicWeaponsArmorsRows: ItemRow[] = [
  ["adaga-da-bruma", "Adaga da Bruma", "magic-weapon", 27000, null, 257],
  ["arco-das-sombras", "Arco das Sombras", "magic-weapon", 27000, null, 257],
  [
    "arco-do-crepusculo",
    "Arco do Crepúsculo",
    "magic-weapon",
    22500,
    null,
    257,
  ],
  ["azagaia-fantasma", "Azagaia Fantasma", "magic-weapon", 30000, null, 257],
  ["besta-estelar", "Besta Estelar", "magic-weapon", 30000, null, 257],
  ["clava-de-lava", "Clava de Lava", "magic-weapon", 45000, null, 257],
  [
    "espada-da-tempestade",
    "Espada da Tempestade",
    "magic-weapon",
    45000,
    null,
    257,
  ],
  [
    "espada-do-guardiao",
    "Espada do Guardião",
    "magic-weapon",
    54000,
    null,
    257,
  ],
  ["espada-solar", "Espada Solar", "magic-weapon", 45000, null, 257],
  [
    "florete-do-vendaval",
    "Florete do Vendaval",
    "magic-weapon",
    27000,
    null,
    258,
  ],
  ["lanca-da-fenix", "Lança da Fênix", "magic-weapon", 100000, null, 258],
  [
    "machado-da-natureza",
    "Machado da Natureza",
    "magic-weapon",
    22500,
    null,
    258,
  ],
  ["machado-do-abismo", "Machado do Abismo", "magic-weapon", 36000, null, 258],
  ["machado-do-vulcao", "Machado do Vulcão", "magic-weapon", 54000, null, 258],
  ["martelo-da-terra", "Martelo da Terra", "magic-weapon", 33000, null, 258],
  ["martelo-do-tita", "Martelo do Titã", "magic-weapon", 22500, null, 258],
  [
    "punhal-das-profundezas",
    "Punhal das Profundezas",
    "magic-weapon",
    36000,
    null,
    258,
  ],
  [
    "armadura-das-sombras-profundas",
    "Armadura das Sombras Profundas",
    "magic-armor",
    40500,
    null,
    259,
  ],
  [
    "armadura-do-dragao-anciao",
    "Armadura do Dragão Ancião",
    "magic-armor",
    100000,
    null,
    259,
  ],
  [
    "armadura-do-inverno-perene",
    "Armadura do Inverno Perene",
    "magic-armor",
    40500,
    null,
    259,
  ],
  [
    "cota-da-serpente-marinha",
    "Cota da Serpente Marinha",
    "magic-armor",
    27000,
    null,
    259,
  ],
  [
    "couraca-do-guardiao-celeste",
    "Couraça do Guardião Celeste",
    "magic-armor",
    54000,
    null,
    259,
  ],
  [
    "escudo-da-luz-estelar",
    "Escudo da Luz Estelar",
    "magic-shield",
    27000,
    null,
    260,
  ],
  [
    "escudo-da-ira-vulcanica",
    "Escudo da Ira Vulcânica",
    "magic-shield",
    54000,
    null,
    260,
  ],
  [
    "escudo-da-natureza-viva",
    "Escudo da Natureza Viva",
    "magic-shield",
    27000,
    null,
    260,
  ],
  ["escudo-do-grifo", "Escudo do Grifo", "magic-shield", 27000, null, 260],
  ["escudo-do-trovao", "Escudo do Trovão", "magic-shield", 54000, null, 260],
];

const heroesMagicWeaponsArmorsEffects: Record<string, ItemEffects> = {
  "adaga-da-bruma": {
    grade: "medium",
    effect:
      "Item mágico média. Adaga formidável sempre envolta em névoa suave. Ao acertar, 2 PM tornam você invisível por 1 rodada.",
  },
  "arco-das-sombras": {
    grade: "medium",
    effect:
      "Item mágico média. Arco curto sombrio de madeira negra, do Reino de Tenebra. Ao atacar, 2 PM: se acertar, o alvo fica cego por 1 rodada (Fort CD Des evita).",
  },
  "arco-do-crepusculo": {
    grade: "medium",
    effect:
      "Item mágico média. Arco longo formidável que muda de cor conforme o sol se põe. Ao atacar, 1 PM: se acertar, o alvo fica ofuscado por 1d4 rodadas.",
  },
  "azagaia-fantasma": {
    grade: "major",
    effect:
      "Item mágico maior. Azagaia caçadora transparente como cristal. Ao arremessá-la, 1 PM faz com que ignore a RD do alvo; ela volta para você no fim do turno.",
  },
  "besta-estelar": {
    grade: "major",
    effect:
      "Item mágico maior. Besta leve cravejada de gemas formidável. 3 PM disparam um projétil sem dano que emite luzes coloridas: inimigos em raio de 9m do impacto ficam fascinados por 1d4 rodadas (Von CD Des evita).",
  },
  "clava-de-lava": {
    grade: "major",
    effect:
      "Item mágico maior. Clava maciça flamejante formidável de madeira escura. Ao acertar, 1 PM aumenta o dano de fogo para +3d6.",
  },
  "espada-da-tempestade": {
    grade: "major",
    effect:
      "Item mágico maior. Espada longa precisa formidável trovejante. Em um acerto crítico, 2 PM estendem o atordoamento do encanto trovejante a todas as criaturas a sua escolha em alcance curto.",
  },
  "espada-do-guardiao": {
    grade: "major",
    effect:
      "Item mágico maior. Espada longa defensora formidável com inscrições rúnicas. Uma vez por rodada, 3 PM criam uma barreira que dá RD 10 a você e aliados em raio de 6m por 1 rodada.",
  },
  "espada-solar": {
    grade: "major",
    effect:
      "Item mágico maior. Espada bastarda magnífica de luz dourada. 3 PM emitem um clarão que cega todos os inimigos em alcance curto por 1 rodada (Ref CD For ou Des evita).",
  },
  "florete-do-vendaval": {
    grade: "medium",
    effect:
      "Item mágico média. Florete leve formidável de mitral. 3 PM dão deslocamento de voo 12m por 2 rodadas, com +5 na Defesa contra ataques à distância.",
  },
  "lanca-da-fenix": {
    grade: "major",
    effect:
      "Item mágico maior. Lança flamejante magnífica. Ao reduzir um inimigo a 0 PV, você recupera 10 PV. Uma vez por cena, se for reduzido a 0 PV, 5 PM o fazem renascer com metade dos PV e causam 10d6 de fogo em criaturas em raio de 9m.",
  },
  "machado-da-natureza": {
    grade: "medium",
    effect:
      "Item mágico média. Machado de batalha preciso formidável coberto de musgo. Em acerto crítico, você recupera 1d12+1 PV.",
  },
  "machado-do-abismo": {
    grade: "major",
    effect:
      "Item mágico maior. Machado de batalha macabro formidável de lâmina dupla. Ação de movimento e 3 PM: criaturas a sua escolha em raio de 9m sofrem 4d8 de essência e ficam abaladas por 1 rodada (Vontade CD For ou Des reduz à metade e evita a condição).",
  },
  "machado-do-vulcao": {
    grade: "major",
    effect:
      "Item mágico maior. Machado de guerra maciço flamejante formidável. Ação de movimento e 3 PM: detonação em quadrado de 3m em alcance médio, 3d10 de fogo e em chamas (Ref CD For ou Des reduz à metade e evita a condição).",
  },
  "martelo-da-terra": {
    grade: "major",
    effect:
      "Item mágico maior. Martelo de guerra cravejado de gemas formidável de adamante. Ação de movimento e 3 PM: rachadura em linha de 18m; criaturas tragadas (1,5m de profundidade) ficam caídas e vulneráveis até saírem (ação completa; Ref CD For ou Des evita).",
  },
  "martelo-do-tita": {
    grade: "medium",
    effect:
      "Item mágico média. Martelo de guerra formidável de rochas negras. Em acerto crítico, 2 PM empurram o alvo 6m para trás.",
  },
  "punhal-das-profundezas": {
    grade: "major",
    effect:
      "Item mágico maior. Adaga formidável curva de material úmido, com cheiro de sal. Ao atacar, 1 PM causa +3d6 de dano de ácido.",
  },
  "armadura-das-sombras-profundas": {
    grade: "major",
    effect:
      "Item mágico maior. Cota de malha sob medida defensora sombria, negra e translúcida. Redução de luz 10 e você lança Invisibilidade (se já conhece, custo –1 PM).",
  },
  "armadura-do-dragao-anciao": {
    grade: "major",
    effect:
      "Item mágico maior. Armadura completa guardiã invulnerável de escamas douradas. Redução de eletricidade, fogo e frio 10. Com menos da metade dos PV, você pode rugir como um item assustador (Tormenta20, p. 338).",
  },
  "armadura-do-inverno-perene": {
    grade: "major",
    effect:
      "Item mágico maior. Couraça defensora gélida de gelo eterno. A habilidade do encanto gélido dá 20 PV (em vez de 10) e você lança Área Escorregadia (CD Sab) como ação de movimento, na forma de gelo (se já conhece, custo –1 PM).",
  },
  "cota-da-serpente-marinha": {
    grade: "medium",
    effect:
      "Item mágico média. Cota de malha ajustada guardiã de escamas de monstros marinhos. Deslocamento de natação 12m e você lança Sopro das Uivantes (CD Sab; se já conhece, custo –1 PM).",
  },
  "couraca-do-guardiao-celeste": {
    grade: "major",
    effect:
      "Item mágico maior. Couraça banhada a ouro defensora protetora com asas douradas. +1 em Carisma (após um dia de uso) e suas curas de luz curam +1 PV por dado.",
  },
  "escudo-da-luz-estelar": {
    grade: "medium",
    effect:
      "Item mágico média. Escudo leve defensor de cristal. +5 em Percepção e você lança Luz com os aprimoramentos de um arcanista de seu nível (CD Int; se já conhece, custo –1 PM).",
  },
  "escudo-da-ira-vulcanica": {
    grade: "major",
    effect:
      "Item mágico maior. Escudo pesado guardião de rocha vulcânica. Redução de fogo 10 e você lança Explosão de Chamas como ação de movimento (Ref CD Car; se já pode, a área é dobrada).",
  },
  "escudo-da-natureza-viva": {
    grade: "medium",
    effect:
      "Item mágico média. Escudo leve defensor de madeira Tollon viva. +2 em Fortitude e você lança Curar Ferimentos (CD Sab; se já conhece, custo –1 PM).",
  },
  "escudo-do-grifo": {
    grade: "medium",
    effect:
      "Item mágico média. Escudo pesado defensor em forma de asa. Redução de dano 10 contra ataques à distância e você lança Sopro das Uivantes (CD Sab; se já conhece, custo –1 PM).",
  },
  "escudo-do-trovao": {
    grade: "major",
    effect:
      "Item mágico maior. Escudo pesado guardião de mitral. Ao sofrer dano corpo a corpo, 2 PM liberam um estrondo sônico que empurra inimigos adjacentes 3m (Fort CD Car evita).",
  },
};

export const heroesMagicWeaponsArmors: readonly EquipmentItem[] = Object.freeze(
  heroesMagicWeaponsArmorsRows.map(
    ([id, name, category, price, spaces, sourcePage]) => ({
      id,
      name,
      source: SOURCE_HEROES_OF_ARTON,
      sourcePage,
      category,
      price,
      spaces,
      ...heroesMagicWeaponsArmorsEffects[id],
    }),
  ),
);

// Base de cada peça no catálogo e números que o nome do item já embute
// (encantos e melhorias): [id, item base, ataque, dano, Defesa total, penalidade
// total, extras]. Só entra o que vale sempre; o restante fica no texto.
const heroesMagicGearStats: Record<
  string,
  [
    baseId: string,
    // Ataque e dano da arma, ou Defesa e penalidade da armadura.
    first: number,
    second: number,
    extra?: Partial<
      Pick<
        Armor,
        | "defenseBonus"
        | "skillBonuses"
        | "attributeBonuses"
        | "damageReduction"
        | "damageReductionByType"
        | "spaces"
      >
    >,
  ]
> = {
  "adaga-da-bruma": ["dagger", 2, 2],
  "arco-das-sombras": ["shortbow", 0, 0],
  "arco-do-crepusculo": ["longbow", 2, 2],
  "azagaia-fantasma": ["javelin", 0, 0],
  "besta-estelar": ["light-crossbow", 2, 2],
  "clava-de-lava": ["club", 2, 2],
  "espada-da-tempestade": ["longsword", 2, 2],
  "espada-do-guardiao": ["longsword", 2, 2, { defenseBonus: 2 }],
  "espada-solar": ["bastard-sword", 4, 4],
  "florete-do-vendaval": ["rapier", 2, 2],
  "lanca-da-fenix": ["spear", 4, 4],
  "machado-da-natureza": ["battleaxe", 2, 2],
  "machado-do-abismo": [
    "battleaxe",
    2,
    2,
    { skillBonuses: { intimidation: 2, diplomacy: -2 } },
  ],
  "machado-do-vulcao": ["greataxe", 2, 2],
  "martelo-da-terra": ["warhammer", 2, 2],
  "martelo-do-tita": ["warhammer", 2, 2],
  "punhal-das-profundezas": ["dagger", 2, 2],
  "armadura-das-sombras-profundas": [
    "chainmail",
    8,
    0,
    { skillBonuses: { stealth: 5 } },
  ],
  "armadura-do-dragao-anciao": [
    "full-plate",
    14,
    -5,
    {
      damageReduction: 5,
      damageReductionByType: { electricity: 10, fire: 10, cold: 10 },
    },
  ],
  "armadura-do-inverno-perene": [
    "breastplate",
    7,
    -4,
    { damageReductionByType: { cold: 10, fire: 5 } },
  ],
  "cota-da-serpente-marinha": ["chainmail", 10, -1],
  "couraca-do-guardiao-celeste": [
    "breastplate",
    7,
    -4,
    {
      skillBonuses: { diplomacy: 2, fortitude: 2, reflexes: 2, will: 2 },
      attributeBonuses: { charisma: 1 },
    },
  ],
  "escudo-da-luz-estelar": [
    "light-shield",
    3,
    -1,
    { skillBonuses: { perception: 5 } },
  ],
  "escudo-da-ira-vulcanica": [
    "heavy-shield",
    6,
    -2,
    { damageReductionByType: { fire: 10 } },
  ],
  "escudo-da-natureza-viva": [
    "light-shield",
    3,
    -1,
    { skillBonuses: { fortitude: 2 } },
  ],
  "escudo-do-grifo": ["heavy-shield", 4, -2],
  "escudo-do-trovao": ["heavy-shield", 6, 0, { spaces: 1 }],
};

// Campos do item geral que não valem para armas e armaduras do catálogo.
function gearFields(row: EquipmentItem) {
  return Object.fromEntries(
    Object.entries(row).filter(
      ([key]) => !["category", "spaces"].includes(key),
    ),
  );
}

export function buildHeroesMagicWeapons(
  baseWeapons: readonly Weapon[],
): Weapon[] {
  const byId = new Map(baseWeapons.map((weapon) => [weapon.id, weapon]));

  return heroesMagicWeaponsArmors
    .filter(({ category }) => category === "magic-weapon")
    .map((row) => {
      // Toda peça da tabela tem a sua linha de valores.
      const [baseId, attack, damage, extra = {}] =
        heroesMagicGearStats[row.id]!;
      const base = byId.get(baseId);

      if (!base) {
        throw new Error(`Arma base não encontrada: ${baseId}.`);
      }
      return {
        ...base,
        ...gearFields(row),
        baseId,
        grade: row.grade,
        magic: true,
        specific: true,
        attackBonus: attack || undefined,
        damageBonus: damage || undefined,
        ...extra,
        sourcePage: row.sourcePage,
        spaces: base.spaces,
      };
    });
}

export function buildHeroesMagicArmors(baseArmors: readonly Armor[]): Armor[] {
  const byId = new Map(baseArmors.map((armor) => [armor.id, armor]));

  return heroesMagicWeaponsArmors
    .filter(({ category }) => category !== "magic-weapon")
    .map((row) => {
      const [baseId, defense, penalty, extra = {}] =
        heroesMagicGearStats[row.id]!;
      const base = byId.get(baseId);

      if (!base) {
        throw new Error(`Armadura base não encontrada: ${baseId}.`);
      }
      const { savingThrowBonuses, ...baseFields } = base;

      return {
        ...baseFields,
        ...(savingThrowBonuses ? { savingThrowBonuses } : {}),
        ...gearFields(row),
        baseId,
        category: base.category,
        grade: row.grade,
        magic: true,
        specific: true,
        defenseBonus: defense,
        armorPenalty: penalty,
        spaces: base.spaces,
        ...extra,
        sourcePage: row.sourcePage,
      };
    });
}
