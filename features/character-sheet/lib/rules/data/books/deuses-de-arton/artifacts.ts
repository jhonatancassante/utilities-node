import type {
  EquipmentItem,
  ItemEffects,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Artefatos Divinos (Deuses de Arton, pp. 246–249). São itens únicos, sem
// preço. Só o que vale sempre para quem os usa é calculado (bônus em testes de
// resistência da Holy Avenger). O restante depende de condição (ser digno, ter
// perícias treinadas, ser o Rei das Tribos), de ação ou de cena, e fica no
// texto, como nos itens litúrgicos.
const rows: [
  id: string,
  name: string,
  kind: string,
  sourcePage: number,
  effect: string,
  mechanics?: ItemEffects,
][] = [
  [
    "laughing-armor",
    "Armadura Risonha",
    "armor",
    246,
    "Armadura completa guardiã reluzente, de caos puro, associada a Nimb. Não restringe os movimentos (o usuário é considerado sem armadura e sob efeito de Libertação). Toda criatura em alcance curto que faça um teste rola 2d20 e usa o pior resultado; devotos de Nimb, de Hyninn e criaturas especialmente caóticas usam o melhor. Pode vir com um escudo pesado guardião refletor, cujo encanto não gasta PM.",
    {},
  ],
  [
    "chalice-of-the-gods",
    "Cálice dos Deuses",
    "accessory",
    247,
    "Transforma qualquer líquido nele despejado em versão límpida, potável e mágica. Quem bebe recebe por 24 horas +5 em todos os testes e rolagens de dano, 50 PV temporários, 20 PM temporários e imunidade a medo, sem poder encerrar ou suprimir. Em troca, fica imprudente: não pode usar Furtividade, preparar ações nem escolher 10 ou 20 em testes.",
    {},
  ],
  [
    "holy-avenger",
    "Holy Avenger",
    "weapon",
    247,
    "Espada bastarda que dá +10 em ataque e causa +4d12 de dano de essência. O usuário recebe +5 em testes de resistência e pode gastar uma ação padrão para lançar Dissipar Magia (só o efeito básico, com teste de Luta no lugar de Misticismo). Ao atacar, pode gastar 20 PM: se atingir, o alvo é destruído sem teste de resistência, até um deus maior em seu reino divino.",
    {
      slot: "held",
      hands: 1,
      skillBonuses: { fortitude: 5, reflexes: 5, will: 5 },
    },
  ],
  [
    "rhumnam",
    "Rhumnam, a Espada-Pistola",
    "weapon",
    248,
    "Espada-calibre aumentada pungente defensora magnífica; energética no modo corpo a corpo e caçadora no modo pistola. Artefato inteligente (nível 20; Ego 40, Int 3, Sab 5, Car 4, 31 PM; Conhecimento +19, Intuição +21, Percepção +21; Compreensão, Círculo da Justiça e Visão Mística, CD 25; fala todos os idiomas e tem percepção às cegas, médio). Nas mãos de alguém indigno vira uma espada-calibre aumentada mundana que causa pesadelos (Vontade CD 49). Com um portador digno, ele fica imune a magias arcanas e causa dano dobrado ao acertar alvos malignos ou culpados de crimes graves.",
    {},
  ],
  [
    "rector-robe",
    "Toga do Reitor",
    "accessory",
    249,
    "Conta como robe místico aprimorado com +10 na Defesa, +5 em testes de resistência e redução 20 a ácido, eletricidade, essência, fogo, frio, luz, psíquico e trevas. Magias de até 3º círculo que a têm como alvo não surtem efeito e dão PM temporários iguais ao custo. Ao lançar uma magia, o usuário recebe +5 PM para aprimoramentos nela. Só funciona para quem é treinado em Conhecimento e Misticismo e pode lançar magias arcanas de 4º círculo ou superior; para os demais é apenas um robe místico aprimorado mundano.",
    {},
  ],
  [
    "purple-union-crown",
    "Coroa da União Púrpura",
    "accessory",
    249,
    "Artefato mortal dos Ermos Púrpuras, que só funciona para o Rei das Tribos. Dá a habilidade Fúria do bárbaro (ou –1 PM no custo e +2 nos bônus), treinamento em Diplomacia, Enganação e Intimidação, o poder Comandar com +2 no bônus, atitude melhor dos Ermos Púrpuras e, por ação de movimento e 2 PM, invoca 2d6+1 capangas guerreiros púrpuras (Defesa 17, 1 PV, 1d8+5 de dano). Perde todos os benefícios se o rei trair seus princípios.",
    { slot: "worn" },
  ],
];

export const divineArtifacts: readonly EquipmentItem[] = Object.freeze(
  rows.map(([id, name, kind, sourcePage, effect, mechanics]) => ({
    id,
    name,
    source: SOURCE_GODS_OF_ARTON,
    sourcePage,
    category: "artifact",
    kind,
    price: 0,
    spaces: 1,
    effect,
    ...mechanics,
  })),
);
