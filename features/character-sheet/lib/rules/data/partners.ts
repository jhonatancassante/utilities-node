// Parceiros e montarias (Tormenta20, pp. 260–263), mais os de cada suplemento.
// Parceiros não têm ficha nem turno: cada um dá um bônus ao personagem que
// ajudam, conforme o tipo e o poder (iniciante, veterano ou mestre).
import type { SkillBonuses } from "./skills.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";
import { threatsPartners } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/partners.ts";
import { atlasPartners } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/partners.ts";
import { godsPartners } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/partners.ts";
import { heroesPartners } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/partners.ts";

export type PartnerLevel = "beginner" | "veteran" | "master";
export type PartnerKind = "type" | "special" | "mount" | "group";

export type PartnerEffects = {
  defense?: number;
  savingThrows?: number;
  skills?: SkillBonuses;
};

export type PartnerRequirement = {
  classId?: string;
  deity?: string;
  divineStatus?: boolean;
  paladinDeity?: boolean;
};

type PartnerSkillChoice = { count: number; bonus: number };

export type Partner = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage: number;
  kind: PartnerKind;
  // Só a origem ou o poder que o concede dá este parceiro.
  originOnly?: boolean;
  description?: string;
  size?: string;
  baseType?: string;
  levels: Readonly<Record<string, string>> & Record<PartnerLevel, string>;
  effects?: Readonly<Record<string, PartnerEffects>>;
  skillChoices?: Record<PartnerLevel, PartnerSkillChoice> & {
    excludedSkills: string[];
  };
  requirement?: PartnerRequirement;
  requirementText?: string;
};

// Parceiro sem a fonte, que cada livro acrescenta à lista inteira.
export type PartnerEntry = Omit<Partner, "source">;

export const PARTNER_LEVELS: readonly string[] = Object.freeze([
  "beginner",
  "veteran",
  "master",
]);

export const PARTNER_LEVEL_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
    beginner: "Iniciante",
    veteran: "Veterano",
    master: "Mestre",
  });

export const PARTNER_KIND_LABELS: Readonly<Record<PartnerKind, string>> =
  Object.freeze({
    type: "Tipo de parceiro",
    special: "Parceiro especial",
    mount: "Montaria",
    group: "Capangas",
  });

const basePartners: Partner[] = (
  [
    {
      id: "animal-de-estimacao",
      name: "Animal de estimação",
      kind: "special",
      originOnly: true,
      description:
        "Animal de estimação do poder Amigo Especial (origem Amigo dos Animais).",
      sourcePage: 85,
      levels: {
        beginner: "+2 em uma perícia escolhida (exceto Luta ou Pontaria).",
        veteran: "Como o iniciante.",
        master: "Como o iniciante.",
      },
      skillChoices: {
        beginner: { count: 1, bonus: 2 },
        veteran: { count: 1, bonus: 2 },
        master: { count: 1, bonus: 2 },
        excludedSkills: ["fight", "aim"],
      },
    },
    {
      id: "adepto",
      name: "Adepto",
      kind: "type",
      description: "Um conjurador capaz de ajudá-lo a lançar suas magias.",
      sourcePage: 261,
      levels: {
        beginner: "Custo das magias de 1º círculo diminui –1 PM.",
        veteran: "Também reduz o custo das magias de 2º círculo.",
        master:
          "Como acima, e a redução se torna cumulativa com outras reduções.",
      },
    },
    {
      id: "ajudante",
      name: "Ajudante",
      kind: "type",
      description:
        "Um bardo, nobre ou sábio que ajuda com palavras firmes ou encorajadoras (não fornece bônus em Luta ou Pontaria).",
      sourcePage: 261,
      levels: {
        beginner: "+2 em duas perícias.",
        veteran: "+2 em três perícias.",
        master: "+4 em três perícias.",
      },
      skillChoices: {
        beginner: {
          count: 2,
          bonus: 2,
        },
        veteran: {
          count: 3,
          bonus: 2,
        },
        master: {
          count: 3,
          bonus: 4,
        },
        excludedSkills: ["fight", "aim"],
      },
    },
    {
      id: "assassino",
      name: "Assassino",
      kind: "type",
      description: "Um ladino ou outro tipo furtivo e letal.",
      sourcePage: 261,
      levels: {
        beginner: "Pode usar Ataque Furtivo +1d6 (cumulativo com o seu).",
        veteran:
          "Além disso, fornece bônus por flanquear contra um inimigo por rodada.",
        master: "Ataque Furtivo muda para +2d6.",
      },
    },
    {
      id: "atirador",
      name: "Atirador",
      kind: "type",
      description: "Um arqueiro, besteiro ou outro combatente à distância.",
      sourcePage: 261,
      levels: {
        beginner: "1×/rodada, +1d6 em 1 rolagem de dano à distância.",
        veteran: "Muda para +1d10.",
        master: "Muda para +2d8.",
      },
    },
    {
      id: "combatente",
      name: "Combatente",
      kind: "type",
      description: "Um bucaneiro, guerreiro, paladino ou animal de caça.",
      sourcePage: 261,
      levels: {
        beginner: "+2 em testes de ataque.",
        veteran: "Muda para +3 em testes de ataque.",
        master:
          "Muda para +4 em testes de ataque e, 1×/rodada, pode gastar 5 PM para fazer um ataque extra.",
      },
    },
    {
      id: "destruidor",
      name: "Destruidor",
      kind: "type",
      description: "Um arcanista ou inventor.",
      sourcePage: 261,
      levels: {
        beginner:
          "1×/rodada, como ação livre, pode gastar 1 PM para causar 2d6 de dano de ácido, eletricidade, fogo ou frio (conforme o parceiro) em um alvo em alcance curto.",
        veteran: "Como acima, e pode gastar 2 PM para causar 4d6.",
        master:
          "Como acima, e pode gastar 4 PM para causar 6d6 em área de 6m de raio em alcance médio.",
      },
    },
    {
      id: "fortao",
      name: "Fortão",
      kind: "type",
      description:
        "Um bárbaro, lutador ou outro tipo que bate primeiro e pensa depois.",
      sourcePage: 261,
      levels: {
        beginner: "1×/rodada, +1d8 em 1 rolagem de dano corpo a corpo.",
        veteran: "Muda para +1d12.",
        master: "Muda para +3d6.",
      },
    },
    {
      id: "guardiao",
      name: "Guardião",
      kind: "type",
      description:
        "Um cavaleiro, cão de guarda ou outro NPC cuja função primária é proteger.",
      sourcePage: 261,
      levels: {
        beginner: "+2 na Defesa.",
        veteran: "Muda para +3.",
        master: "Muda para +4 na Defesa e +2 em testes de resistência.",
      },
      effects: {
        beginner: {
          defense: 2,
        },
        veteran: {
          defense: 3,
        },
        master: {
          defense: 4,
          savingThrows: 2,
        },
      },
    },
    {
      id: "magivocador",
      name: "Magivocador",
      kind: "type",
      description: "Um conjurador especializado em magias ofensivas.",
      sourcePage: 261,
      levels: {
        beginner: "O dano das suas magias aumenta em +1 dado do mesmo tipo.",
        veteran:
          "Como acima, e a CD para resistir às suas magias aumenta em +1.",
        master: "Dobra os bônus (+2 dados de dano e +2 na CD).",
      },
    },
    {
      id: "medico",
      name: "Médico",
      kind: "type",
      description:
        "Um clérigo, druida, herbalista ou outro NPC com capacidades curativas.",
      sourcePage: 261,
      levels: {
        beginner:
          "1×/rodada, pode gastar 1 PM para curar 1d8+1 PV de uma criatura adjacente.",
        veteran:
          "Como acima, e pode gastar 3 PM para curar 3d8+3 PV ou remover uma condição prejudicial (como abalado ou fatigado).",
        master: "Como acima, e pode gastar 5 PM para curar 6d8+6 PV.",
      },
    },
    {
      id: "perseguidor",
      name: "Perseguidor",
      kind: "type",
      description:
        "Um caçador, animal farejador ou outro especialista em localizar alvos.",
      sourcePage: 261,
      levels: {
        beginner: "+2 em Percepção e Sobrevivência.",
        veteran: "Pode usar Sentidos Aguçados.",
        master: "Pode usar Percepção às Cegas.",
      },
      effects: {
        beginner: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        veteran: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        master: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
      },
    },
    {
      id: "vigilante",
      name: "Vigilante",
      kind: "type",
      description: "Um vigia ou animal de guarda, sempre atento aos arredores.",
      sourcePage: 261,
      levels: {
        beginner: "+2 em Percepção e Iniciativa.",
        veteran: "Pode usar Esquiva Sobrenatural.",
        master: "Pode usar Olhos nas Costas.",
      },
      effects: {
        beginner: {
          skills: {
            perception: 2,
            initiative: 2,
          },
        },
        veteran: {
          skills: {
            perception: 2,
            initiative: 2,
          },
        },
        master: {
          skills: {
            perception: 2,
            initiative: 2,
          },
        },
      },
    },
    {
      id: "cavalo",
      name: "Cavalo",
      kind: "mount",
      size: "Grande",
      description:
        "A montaria mais comum do Reinado (também vale para pôneis, de tamanho Médio).",
      sourcePage: 262,
      levels: {
        beginner:
          "Deslocamento 12m e ação de movimento extra (só deslocamento).",
        veteran: "Deslocamento 15m e +2 em ataques corpo a corpo.",
        master: "Segunda ação de movimento extra (só deslocamento).",
      },
    },
    {
      id: "cao-de-caca",
      name: "Cão de caça",
      kind: "mount",
      size: "Médio ou Pequeno",
      description: "Montaria comum para personagens Pequenos ou Minúsculos.",
      sourcePage: 262,
      levels: {
        beginner:
          "Deslocamento 9m, pode usar faro e ação de movimento extra (só deslocamento).",
        veteran: "Deslocamento 12m e +2 na Defesa.",
        master:
          "1×/rodada, ao acertar um ataque corpo a corpo, pode fazer a manobra derrubar como ação livre.",
      },
      effects: {
        veteran: {
          defense: 2,
        },
        master: {
          defense: 2,
        },
      },
    },
    {
      id: "lobo-das-cavernas",
      name: "Lobo-das-cavernas",
      kind: "mount",
      size: "Grande",
      description:
        "Usado como montaria por goblinoides e aventureiros selvagens (também vale para lobos comuns, de tamanho Médio).",
      sourcePage: 263,
      levels: {
        beginner:
          "Deslocamento 12m e ação de movimento extra (só deslocamento).",
        veteran:
          "Deslocamento 15m e, 1×/rodada, +1d8 em 1 rolagem de dano corpo a corpo.",
        master:
          "1×/rodada, ao acertar um ataque corpo a corpo, pode fazer a manobra derrubar como ação livre.",
      },
    },
    {
      id: "grifo",
      name: "Grifo",
      kind: "mount",
      size: "Grande",
      description: "Fera majestosa muito cobiçada por heróis.",
      sourcePage: 263,
      levels: {
        beginner:
          "1×/rodada, +1d8 em 1 rolagem de dano corpo a corpo (um grifo iniciante é filhote e não serve de montaria).",
        veteran: "Pode ser usado como montaria: deslocamento de voo 18m.",
        master: "Ação de movimento extra (só deslocamento).",
      },
    },
    {
      id: "gorlogg",
      name: "Gorlogg",
      kind: "mount",
      size: "Grande",
      description: "Besta primitiva usada como montaria pelos mais selvagens.",
      sourcePage: 263,
      levels: {
        beginner:
          "Deslocamento 12m e, 1×/rodada, +1d6 em 1 rolagem de dano corpo a corpo.",
        veteran: "O bônus de dano muda para +1d10.",
        master: "Deslocamento 15m e o bônus de dano muda para +2d8.",
      },
    },
    {
      id: "trobo",
      name: "Trobo",
      kind: "mount",
      size: "Grande",
      description: "Animal de carga e tração que também serve de montaria.",
      sourcePage: 263,
      levels: {
        beginner:
          "Deslocamento 9m, ação de movimento extra (só deslocamento) e +1 em testes de resistência.",
        veteran: "Deslocamento 12m e +2 em testes de resistência.",
        master: "+5 em testes de resistência.",
      },
      effects: {
        beginner: {
          savingThrows: 1,
        },
        veteran: {
          savingThrows: 2,
        },
        master: {
          savingThrows: 5,
        },
      },
    },
  ] satisfies PartnerEntry[] as PartnerEntry[]
).map((entry) => ({
  ...entry,
  source: SOURCE_BASE_BOOK,
}));

export const partnerList: readonly Partner[] = Object.freeze([
  ...basePartners,
  ...atlasPartners,
  ...threatsPartners,
  ...godsPartners,
  ...heroesPartners,
]);

export const partners: Readonly<Record<string, Partner>> = Object.freeze(
  Object.fromEntries(partnerList.map((entry) => [entry.id, entry])),
);
