import type { ItemImprovement } from "@/features/character-sheet/lib/rules/data/item-improvements.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Novas melhorias de itens superiores (Tabela 3-5, p. 240; textos na p. 239).
const heroesImprovement = (improvement: ItemImprovement): ItemImprovement => ({
  source: SOURCE_HEROES_OF_ARTON,
  sourcePage: 239,
  ...improvement,
});

export const heroesOfArtonItemImprovements: readonly ItemImprovement[] =
  Object.freeze([
    heroesImprovement({
      id: "ballistic",
      name: "Balístico",
      categories: ["shield"],
      requires: ["reinforced"],
      effect: { shieldBulletDamage: "2d6" },
      effectDescription:
        "Mecanismo com espaço para 2 balas: ao atacar com o escudo, você pode gastar uma bala para causar +2d6 de dano. Recarregar é uma ação completa; exige Reforçado.",
    }),
    heroesImprovement({
      id: "crested",
      name: "Brasonado",
      categories: ["tool", "clothing"],
      incompatible: ["discreet"],
      effect: { substituteDiplomacy: true },
      effectDescription:
        "Brasão de grife bem visível: no primeiro teste de Diplomacia para mudar atitude em uma cena, você pode usar outra perícia em que o item dê bônus (só com quem admira ostentação). Não pode ser discreto.",
    }),
    heroesImprovement({
      id: "dazzling",
      name: "Deslumbrante",
      categories: ["armor", "clothing"],
      requiresAnyOf: ["gold-plated", "gem-studded"],
      effect: { charismaAbilityDc: 1 },
      effectDescription:
        "A CD de suas habilidades baseadas em Carisma aumenta em +1. Só armaduras e vestuário; exige Banhado a Ouro ou Cravejado de Gemas.",
    }),
    heroesImprovement({
      id: "barbed",
      name: "Farpada",
      categories: ["weapon"],
      requires: ["cruel"],
      effect: { criticalBleeding: true },
      effectDescription:
        "Quem sofre um acerto crítico da arma fica sangrando e sofre –5 em Constituição para remover a condição até o fim da cena. Só armas de corte ou perfuração; exige Cruel.",
    }),
    heroesImprovement({
      id: "phosphorus",
      name: "Fósforo",
      categories: ["ammunition"],
      effect: { damageSteps: -1, dazzles: true },
      effectDescription:
        "O dano da munição diminui em um passo, mas ao atingir o alvo ele fica ofuscado por 1 rodada.",
    }),
    heroesImprovement({
      id: "guard",
      name: "Guarda",
      categories: ["weapon"],
      effect: { defenseBonus: 1, maneuverBonus: 1 },
      effectDescription:
        "Fornece +1 na Defesa e em testes contra manobras. Só armas corpo a corpo.",
    }),
    heroesImprovement({
      id: "incendiary",
      name: "Incendiária",
      categories: ["ammunition"],
      effect: { fireDamage: 1, burnsOnMargin: 5 },
      effectDescription:
        "A munição causa +1 de dano de fogo e, se acertar por 5 ou mais, deixa o alvo em chamas.",
    }),
    heroesImprovement({
      id: "injector",
      name: "Injetora",
      categories: ["armor", "shield"],
      effect: { injectedDoses: 1 },
      effectDescription:
        "Mecanismo para 1 dose de preparado ou poção: ação de movimento para ingeri-la; carregar é uma ação completa e gasta a dose.",
    }),
    heroesImprovement({
      id: "potentiator",
      name: "Potencializador",
      categories: ["esoteric"],
      requires: ["mana-channeler"],
      effect: { spellManaLimit: 2 },
      effectDescription:
        "Aumenta em +2 o máximo de PM que você pode gastar em magias; exige Canalizador.",
    }),
    heroesImprovement({
      id: "pressurized",
      name: "Pressurizada",
      categories: ["weapon"],
      effect: { pressureAttackBonus: 2, pressureDamageBonus: 2 },
      effectDescription:
        "Ação completa para pressurizar; ao atacar, você pode descarregar a pressão para +2 no ataque e no dano. Só armas corpo a corpo de impacto e armas de fogo.",
    }),
    heroesImprovement({
      id: "prudent",
      name: "Prudente",
      categories: ["armor", "shield"],
      effect: { criticalFailureReroll: 1 },
      effectDescription:
        "Com a regra opcional Falhas Críticas (p. 300), uma vez por dia você rola duas vezes na Tabela 4-6 e escolhe o resultado.",
    }),
    heroesImprovement({
      id: "used",
      name: "Usado",
      categories: ["tool", "clothing"],
      effect: { rerollNaturalOne: true },
      effectDescription:
        "Uma vez por dia, rola de novo um 1 natural em teste de perícia com o item. Não pode ser aplicada por um artesão: só se adquire comprando de segunda mão.",
    }),
  ]);
