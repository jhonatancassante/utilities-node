import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Guerreiro Mágico (Heróis de Arton, pp. 169–171). Texto parafraseado.
export const spellsword: DistinctionSource = {
  id: "spellsword",
  name: "Guerreiro Mágico",
  sourcePage: 169,
  summary:
    "Arcanista que une magia, armadura e armas em um único estilo de combate.",
  admission:
    "O candidato deve ser, em separado, um arcanista experiente e um guerreiro capaz (ter apenas as capacidades de um bardo ou um golpe pessoal com magia não basta). Então procura uma instituição de ensino que forme guerreiros mágicos (Academia Arcana, Wynlla ou Ubani), cumpre os requisitos de entrada e faz um curso básico de um mês, extremamente intenso. Menos de um quarto dos alunos passa de primeira; quem falha fica mais um mês, até ser aprovado. Quem desiste nunca se torna guerreiro mágico.",
  mark: {
    id: "arcane-weapon",
    name: "Arma Arcana",
    description:
      "Quando lança uma magia empunhando uma arma corpo a corpo, você recebe +2 na rolagem de dano da magia e pode usar a mão que empunha a arma para executar os gestos dela.",
    effects: {},
  },
  powers: [
    [
      "guerreiro-magico-estilo-de-combate-arcano",
      "Estilo de Combate Arcano",
      {
        all: [{ classFeature: "spellcasting" }, { trainedSkill: "fight" }],
      },
      "Escolha um estilo entre Encouraçado Místico e Dançarino Marcial (a escolha não muda). Encouraçado Místico: você lança magias arcanas vestindo armaduras sem testes de Misticismo e recebe +1 em testes de resistência se estiver de armadura. Dançarino Marcial: +1 na Defesa e em rolagens de dano com armas. Em ambos os casos, os bônus aumentam em +1 para cada outro poder da distinção.",
    ],
    [
      "guerreiro-magico-fogo-e-aco",
      "Fogo e Aço",
      { power: "guerreiro-magico-estilo-de-combate-arcano" },
      "Quando lança uma magia, você recebe bônus em testes de ataque e rolagens de dano com armas igual ao círculo da magia lançada, até o fim do seu próximo turno.",
    ],
    [
      "guerreiro-magico-aparar-magia",
      "Aparar Magia",
      { power: "guerreiro-magico-fogo-e-aco" },
      "Uma vez por rodada, quando falha em um teste de resistência contra uma habilidade mágica, você pode gastar 2 PM para fazer um teste de ataque e usar o resultado como o teste de resistência. Se o ataque superar a CD do efeito por 10 ou mais, você o evita totalmente e o reflete contra a fonte, que passa a ser afetada em seu lugar (outros alvos ou o resto da área não são afetados).",
    ],
    [
      "guerreiro-magico-ataque-arcano",
      "Ataque Arcano",
      { power: "guerreiro-magico-fogo-e-aco" },
      "Uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar 2 PM para desferir um ataque arcano. Se acertar, pode lançar como ação livre uma magia que tenha como alvo uma criatura ou que afete uma área, tendo como alvo ou centro da área a criatura atingida. Apenas magias com execução de movimento ou padrão podem ser lançadas assim.",
    ],
    [
      "guerreiro-magico-preparacao-veloz",
      "Preparação Veloz",
      { power: "guerreiro-magico-fogo-e-aco" },
      "Na primeira rodada de um combate, você pode lançar uma magia com alcance pessoal como ação livre.",
    ],
  ],
};
