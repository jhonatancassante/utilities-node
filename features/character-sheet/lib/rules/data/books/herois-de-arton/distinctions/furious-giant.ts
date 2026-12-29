import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Gigante Furioso (Heróis de Arton, pp. 163–165). Texto parafraseado.
const RAGE = {
  any: [
    { classFeature: "rage-2" },
    { classFeature: "rage-3" },
    { classFeature: "rage-4" },
    { classFeature: "rage-5" },
  ],
};

export const furiousGiant: DistinctionSource = {
  id: "furious-giant",
  name: "Gigante Furioso",
  sourcePage: 163,
  summary:
    "Bárbaro que absorve a fúria dos gigantes e cresce de tamanho ao entrar em fúria, pisoteando e arremessando rochas.",
  admission:
    "O candidato ouve falar do ritual (por xamãs de Megalokk, sábios da tradição oral, ou por instinto) e derrota um gigante em combate corporal, podendo ser auxiliado, mas sendo um dos maiores responsáveis pela vitória (alternativamente, mata um monstro muito maior que ele). Então devora o coração do gigante, cru, quente e inteiro, sem vomitá-lo. Se falhar, precisa matar outro gigante e tentar de novo.",
  mark: {
    id: "scorn-the-small",
    name: "Desprezar os Pequenos",
    description:
      "Contra atacantes menores que você, você recebe redução de dano 2 por categoria de tamanho de diferença entre os dois (por exemplo, se for Enorme, recebe RD 6 contra ataques de criaturas Pequenas).",
    effects: {},
  },
  powers: [
    [
      "gigante-furioso-furia-dos-gigantes",
      "Fúria dos Gigantes",
      {
        all: [
          { attribute: "constitution", minimum: 3 },
          { trainedSkill: "fortitude" },
          RAGE,
        ],
      },
      "Quando entra em fúria, você pode gastar 2 PM para aumentar seu tamanho em uma categoria (+2 em Força e equipamento aumentado). Dura até a fúria terminar. A cada dois outros poderes da distinção, pode gastar +2 PM para aumentar uma categoria adicional (+2 em Força). Seu tamanho nunca pode ser maior que o da maior criatura que você já matou.",
    ],
    [
      "gigante-furioso-arremesso-de-rochas",
      "Arremesso de Rochas",
      { power: "gigante-furioso-furia-dos-gigantes" },
      "Em fúria, você pode gastar uma ação de movimento e 1 PM para arrancar uma rocha do chão e arremessá-la: arma de arremesso de alcance médio (1d12 impacto, crítico x2) que atinge todas as criaturas em um quadrado de 4,5m de lado. Faça um ataque à distância contra a Defesa de cada criatura e uma única rolagem de dano. Para cada categoria de tamanho acima de Médio, o dano aumenta em +1d12.",
    ],
    [
      "gigante-furioso-golpes-pesados",
      "Golpes Pesados",
      { power: "gigante-furioso-furia-dos-gigantes" },
      "Quando faz um ataque corpo a corpo em fúria, você pode gastar 1 PM. Se acertar, além do dano faz uma manobra empurrar contra o alvo como ação livre (use o resultado do ataque como teste de manobra). Se houver parede ou objeto sólido no caminho, o alvo sofre 1d12 de dano de impacto por 3m empurrados. Se usar Ataque Pesado nesse ataque para empurrar, faz uma única manobra, mas recebe +5 no teste.",
    ],
    [
      "gigante-furioso-terremoto-da-furia",
      "Terremoto da Fúria",
      { power: "gigante-furioso-furia-dos-gigantes" },
      "Em fúria, você pode gastar uma ação de movimento e 3 PM para pisotear o chão, gerando uma onda de choque em raio de 9m. Criaturas na área sofrem dano de impacto igual a 1d12 + sua Força e ficam caídas (Fortitude CD For reduz à metade e evita a condição). Para cada categoria de tamanho acima de Médio, o dano aumenta em +1d12.",
    ],
    [
      "gigante-furioso-salto-tectonico",
      "Salto Tectônico",
      {
        all: [
          { trainedSkill: "athletics" },
          { power: "gigante-furioso-terremoto-da-furia" },
        ],
      },
      "Ao usar Terremoto da Fúria, como parte da ação você pode saltar, aterrissando em um ponto em alcance médio e fortalecendo o terremoto. Faça um teste de Atletismo (CD 10). Se passar, o raio aumenta em +3m e o dano em +2d12; para cada 10 pontos em que o resultado superar a CD, o raio aumenta em mais +3m.",
    ],
  ],
};
