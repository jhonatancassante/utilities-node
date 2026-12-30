// Capangas (grupos que contam como parceiro) de Heróis de Arton, p. 241.
// Cada nível é cumulativo em relação ao anterior; `effects` traz só o que muda
// números da ficha (Defesa, testes de resistência e perícias). O restante fica
// descritivo em `levels`.
import type {
  Partner,
  PartnerEntry,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

export const heroesPartners: Partner[] = (
  [
    {
      id: "bando-duyshidakk",
      name: "Bando duyshidakk",
      kind: "group",
      description: "Um grupo de combatentes duyshidakk.",
      sourcePage: 241,
      levels: {
        beginner:
          "Cinco duyshidakk (deslocamento 9m, Defesa 15, dano 1d6+1 de corte cada).",
        veteran: "O grupo aumenta para seis duyshidakk.",
        master:
          "O grupo aumenta para sete duyshidakk e o dano deles se torna 2d4+2.",
      },
    },
    {
      id: "esqueletos-animados",
      name: "Esqueletos animados",
      kind: "group",
      description:
        "Um punhado de esqueletos de várias criaturas, reanimados como mortos-vivos sem mente.",
      sourcePage: 241,
      levels: {
        beginner:
          "Quatro esqueletos (deslocamento 9m, Defesa 18, dano 1d6+1 de corte cada).",
        veteran:
          "O grupo aumenta para cinco esqueletos, com redução de corte, frio e perfuração 5.",
        master:
          "O grupo aumenta para seis esqueletos e o dano deles se torna 1d8+2.",
      },
    },
    {
      id: "pelotao-de-infantaria",
      name: "Pelotão de infantaria",
      kind: "group",
      description:
        "Um grupo de soldados com treinamento e equipamento básicos.",
      sourcePage: 241,
      levels: {
        beginner:
          "Quatro infantes (deslocamento 9m, Defesa 16, dano 2d4+1 de corte cada).",
        veteran: "O grupo aumenta para cinco infantes.",
        master:
          "O grupo aumenta para seis infantes e a Defesa deles aumenta para 18.",
      },
    },
    {
      id: "tripulacao",
      name: "Tripulação",
      kind: "group",
      description:
        "Uma equipe de tripulantes acostumados a operar embarcações e a lutar em sua defesa.",
      sourcePage: 241,
      levels: {
        beginner:
          "Quatro tripulantes (deslocamento 9m, Defesa 14, dano 1d6 de corte cada); fornecem +1 em Pilotagem.",
        veteran:
          "A equipe aumenta para cinco tripulantes e o bônus em Pilotagem aumenta para +2.",
        master:
          "A equipe aumenta para seis tripulantes, o dano deles se torna 1d8 e o bônus em Pilotagem aumenta para +5.",
      },
      effects: {
        beginner: {
          skills: {
            piloting: 1,
          },
        },
        veteran: {
          skills: {
            piloting: 2,
          },
        },
        master: {
          skills: {
            piloting: 5,
          },
        },
      },
    },
    {
      id: "turba-de-camponeses",
      name: "Turba de camponeses",
      kind: "group",
      description:
        "Um grupo de camponeses, numerosos mas sem treinamento ou equipamento.",
      sourcePage: 241,
      levels: {
        beginner:
          "Seis camponeses (deslocamento 9m, Defesa 10, dano 1d6 de perfuração cada).",
        veteran: "O grupo aumenta para oito camponeses.",
        master:
          "O grupo aumenta para dez camponeses e o dano deles se torna 1d6+1.",
      },
    },
    {
      id: "unidade-de-arqueiros",
      name: "Unidade de arqueiros",
      kind: "group",
      description:
        "Um grupamento de arqueiros com treinamento e equipamento básicos; ao contrário de outros capangas, causam dano a inimigos em alcance curto que não tenham cobertura.",
      sourcePage: 241,
      levels: {
        beginner:
          "Quatro arqueiros (deslocamento 9m, Defesa 14, dano 1d6 de perfuração cada).",
        veteran: "O grupo aumenta para cinco arqueiros.",
        master:
          "O grupo aumenta para seis arqueiros e o dano deles se torna 1d8.",
      },
    },
  ] satisfies PartnerEntry[] as PartnerEntry[]
).map((entry) => ({ ...entry, source: SOURCE_HEROES_OF_ARTON }));
