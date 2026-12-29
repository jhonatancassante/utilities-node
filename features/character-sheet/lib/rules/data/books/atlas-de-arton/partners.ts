// Parceiros que só existem como parte de uma origem regional do Atlas de Arton
// (Apêndice, pp. 470–479). Não aparecem na lista de escolha: a origem os
// concede (veja `ORIGIN_PARTNER_GRANTS` em `lib/rules/partners.ts`).
import type { Partner } from "@/features/character-sheet/lib/rules/data/partners.ts";
import { SOURCE_ATLAS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

export const atlasPartners: Partner[] = [
  {
    id: "alikunha-montaria",
    name: "Alikunhá (montaria)",
    kind: "mount",
    originOnly: true,
    description:
      "Elemental de terra que acompanha os ubaneri e serve de montaria (opção do quadro Alikunhá, p. 471).",
    sourcePage: 471,
    levels: {
      beginner:
        "Montaria elemental; use as regras de montaria (p. 262). Tamanho e deslocamento a critério do mestre.",
      veteran:
        "Como o iniciante; os benefícios de montaria evoluem com o mestre.",
      master:
        "Como o veterano; os benefícios de montaria evoluem com o mestre.",
    },
    source: SOURCE_ATLAS_OF_ARTON,
  },
  {
    id: "kami",
    name: "Kami",
    kind: "special",
    originOnly: true,
    description:
      "Espírito incorpóreo e invisível que acompanha quem é Um com os Kami (origem de Tamu-ra).",
    sourcePage: 479,
    levels: {
      beginner:
        "Permite ver criaturas incorpóreas invisíveis e afetar criaturas com seus ataques e habilidades como se fossem mágicos. Uma vez por rodada, 1 PM para uma ação de movimento só para manipular um objeto solto em alcance curto. Não se afasta além de alcance curto; se destruído, volta no início da próxima cena.",
      veteran: "Como o iniciante.",
      master: "Como o iniciante.",
    },
    source: SOURCE_ATLAS_OF_ARTON,
  },
];
