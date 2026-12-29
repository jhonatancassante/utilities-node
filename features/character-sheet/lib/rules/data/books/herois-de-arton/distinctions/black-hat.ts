import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Chapéu-preto (Heróis de Arton, pp. 145–147). Texto parafraseado.
export const blackHat: DistinctionSource = {
  id: "black-hat",
  name: "Chapéu-preto",
  sourcePage: 145,
  summary:
    "Bandido amaldiçoado por um passado terrível, que renega a lei e a civilização e domina o medo em cada gesto.",
  admission:
    "O candidato testemunha pelo menos três atos de maldade marcantes, ao menos um deles ligado diretamente a ele (algo que lhe causou perda ou que ele mesmo causou, até por boas intenções). Também sofre perdas: abre mão de relações benéficas (expulso de uma guilda, deserdado) e recebe um ferimento que o torne assustador ou prejudique uma habilidade importante. Por fim, renega todo laço com organizações ou entidades justas ou bondosas, incluindo divindades e grupos de aventureiros dedicados a boas causas.",
  mark: {
    id: "that-cursed-hat",
    name: "Esse Maldito Chapéu",
    description:
      "Você recebe um “chapéu preto”, item que representa sua maldição: sempre visível, reconhecível como sinistro e que reaparece em você na cena seguinte se for perdido, roubado ou destruído (nem Purificação o separa permanentemente). Você recebe +2 em Intimidação e na CD de seus efeitos de medo, mas sofre –2 em Adestramento, Atuação e Diplomacia. A critério do mestre, uma jornada de redenção pode livrá-lo da maldição, fazendo-o perder a distinção e seus poderes.",
    effects: {
      skillBonuses: {
        intimidation: 2,
        animalHandling: -2,
        performance: -2,
        diplomacy: -2,
      },
    },
  },
  powers: [
    [
      "chapeu-preto-coracao-duro",
      "Coração Duro",
      {
        all: [
          {
            any: [{ trainedSkill: "fight" }, { trainedSkill: "aim" }],
          },
          { power: "presenca-aterradora" },
        ],
      },
      "Você recebe +2 em rolagens de dano com armas e imunidade a medo (ou +2 em Vontade, se já for imune a medo). Não elimina fobias raciais, como o medo de altura dos minotauros.",
    ],
    [
      "chapeu-preto-bala-nas-costas",
      "Bala nas Costas",
      {
        all: [
          { power: "chapeu-preto-coracao-duro" },
          { distinctionPowers: 3, distinctionId: "black-hat" },
        ],
      },
      "Sempre que atacar um oponente pela primeira vez na cena, você pode gastar 1 PM para receber +10 na margem de ameaça desse ataque.",
    ],
    [
      "chapeu-preto-congelar-o-inferno",
      "Congelar o Inferno",
      {
        all: [
          { power: "chapeu-preto-coracao-duro" },
          { distinctionPowers: 3, distinctionId: "black-hat" },
        ],
      },
      "Quando usa um efeito de medo, você pode gastar 2 PM para ignorar quaisquer imunidades a medo e a efeitos mentais dos alvos.",
    ],
    [
      "chapeu-preto-dance",
      "Dance!",
      { power: "chapeu-preto-coracao-duro" },
      "Quando faz um teste de Intimidação, você pode gastar 2 PM para fazer uma demonstração de habilidade com sua arma como parte do teste. Se fizer isso, recebe um bônus no teste igual ao atributo-chave de ataque com a arma que está usando.",
    ],
    [
      "chapeu-preto-olhos-de-chumbo",
      "Olhos de Chumbo",
      { power: "chapeu-preto-coracao-duro" },
      "Você projeta uma aura de medo com 9m de raio. Criaturas à sua escolha nessa aura sofrem –2 em rolagens de dano e na Defesa; a penalidade aumenta em –1 para cada dois outros poderes da distinção. Exige ser procurado pelas autoridades por um crime (o sistema não confere isso).",
    ],
    [
      "chapeu-preto-rapido-ou-morto",
      "Rápido ou Morto",
      {
        all: [
          { trainedSkill: "initiative" },
          { power: "chapeu-preto-coracao-duro" },
        ],
      },
      "Você recebe +2 em Iniciativa e +3m em seu deslocamento. Esses bônus aumentam em +1 e +1,5m, respectivamente, para cada dois outros poderes da distinção.",
    ],
    [
      "chapeu-preto-tiro-a-traicao",
      "Tiro à Traição",
      { power: "chapeu-preto-coracao-duro" },
      "O dano de seus ataques com armas contra alvos desprevenidos ou sob alguma condição de medo aumenta em um passo. Exige ter feito pelo menos três acertos críticos em alvos desprevenidos (o sistema não confere isso).",
    ],
  ],
};
