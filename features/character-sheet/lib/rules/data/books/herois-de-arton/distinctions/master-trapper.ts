import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { sneakAttackAtLeast } from "./helper.ts";
// Armadilheiro Mestre (Heróis de Arton, pp. 115–117). Texto parafraseado.
export const masterTrapper: DistinctionSource = {
  id: "master-trapper",
  name: "Armadilheiro Mestre",
  sourcePage: 115,
  summary:
    "Especialista em fabricar, esconder e usar armadilhas complexas e letais.",
  admission:
    "Reunir conhecimento específico sobre armadilhas (com um armadilheiro veterano, um engenhoqueiro ou artesão habilidoso, ou em bibliotecas de má reputação). Depois invadir sozinho uma masmorra grande, cheia de armadilhas complexas, encontrando e desarmando todas pelo conhecimento (sem magia, força bruta ou sorte). Por fim, preparar uma área com no mínimo dez armadilhas e atrair ao menos cinco intrusos hostis, que devem ser mortos, capturados ou afugentados por elas.",
  mark: {
    id: "experienced-trapper",
    name: "Armadilheiro Experiente",
    description:
      "Você recebe +2 em testes de perícia relacionados a armadilhas, incluindo testes para encontrar, desarmar e resistir a seus efeitos. Além disso, sempre que desarma uma armadilha que não seja sua, você recupera 1 PM.",
    effects: {},
  },
  powers: [
    [
      "armadilheiro-armadilha-instantanea",
      "Armadilha Instantânea",
      {
        all: [{ trainedSkill: "thievery" }, { trainedSkill: "craft-artisan" }],
      },
      "Escolha duas armadilhas entre as de armadilheiro e as de caçador (a escolha não pode ser mudada). Você pode prepará-las conforme as regras de Armadilhas (Tormenta20, p. 51), mas não precisa estar em um ambiente propício (usa seus próprios materiais) e pode usar Inteligência como atributo-chave da CD para encontrar, desarmar e evitar essas armadilhas. A cada novo poder da distinção, você pode escolher uma nova armadilha. As armadilhas de armadilheiro são: Atordoante (4d8 de impacto e atordoado por 1 rodada, Fort CD Int evita a condição), Barril de Óleo (vulnerável a fogo), Buraco Portátil (fosso de 6m, 4d6 de impacto), Constrangedora (pasmo por 1 rodada e frustrado), Fumaça (camuflagem), Luz (cego por 1d4 rodadas), Mola (empurra 9m e derruba), Mina (4d6 de impacto, empurra 3m) e Substância Enervante.",
    ],
    [
      "armadilheiro-armadilha-distante",
      "Armadilha Distante",
      {
        all: [
          { attribute: "dexterity", minimum: 1 },
          { power: "armadilheiro-armadilha-instantanea" },
        ],
      },
      "Quando prepara uma armadilha, você pode gastar 1 PM para preparar essa armadilha em qualquer espaço desocupado em alcance curto.",
    ],
    [
      "armadilheiro-armadilha-furtiva",
      "Armadilha Furtiva",
      {
        all: [
          { power: "armadilheiro-armadilha-instantanea" },
          sneakAttackAtLeast(1),
        ],
      },
      "A CD para encontrar, desarmar e resistir às suas armadilhas aumenta em +5 e você adiciona o dano de seu Ataque Furtivo ao dano que elas causam. Este poder não funciona contra criaturas que não fiquem desprevenidas ou surpreendidas. Exige Ataque Furtivo.",
    ],
    [
      "armadilheiro-armadilha-recarregavel",
      "Armadilha Recarregável",
      { power: "armadilheiro-armadilha-instantanea" },
      "Quando uma de suas armadilhas em alcance médio é disparada, você pode gastar 1 PM. Se fizer isso, a armadilha é rearmada automaticamente no início do seu próximo turno.",
    ],
    [
      "armadilheiro-aumentar-complexidade",
      "Aumentar Complexidade",
      { power: "armadilheiro-armadilha-instantanea" },
      "Você soma sua Inteligência no dano e na CD de suas armadilhas (cumulativo) e elas passam a ocupar uma área de 4,5m de lado. Além disso, se você estiver em alcance médio de uma de suas armadilhas, pode dispará-la como uma ação livre.",
    ],
    [
      "armadilheiro-tripla-ameaca",
      "Tripla Ameaça",
      { power: "armadilheiro-aumentar-complexidade" },
      "Você pode gastar 10 PM para preparar até 3 armadilhas ao mesmo tempo. Cada uma aparece em um ponto diferente em alcance curto.",
    ],
  ],
};
