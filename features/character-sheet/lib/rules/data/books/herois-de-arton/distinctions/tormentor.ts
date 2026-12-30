import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Algoz da Tormenta (Heróis de Arton, pp. 109–111). Texto parafraseado.
// Vilão: o livro avisa que não é uma distinção para heróis comuns.
export const tormentor: DistinctionSource = {
  id: "tormentor",
  name: "Algoz da Tormenta",
  sourcePage: 109,
  summary:
    "Artoniano corrompido que se entregou de corpo e alma a um Lorde da Tormenta. É uma distinção de vilão, não de herói.",
  admission:
    "O candidato entra em uma área de Tormenta e tem contato físico com um Lorde, que pode aceitá-lo ou destroçá-lo. Aceito, ele comete um ato irremediável contra algo ou alguém que ama, cumpre tarefas do Lorde (assassinatos, roubos, rituais profanos) e, no teste final, recebe a chance de trair o Lorde. Aceitando ou não, tudo se revela uma conspiração dos Lordes para mostrar a pequenez dos artonianos, e o candidato emerge transformado, sem boa parte da individualidade e da sanidade.",
  mark: {
    id: "servant-and-master",
    name: "Servo e Senhor",
    description:
      "Você se torna imune à Insanidade da Tormenta e a efeitos de medo e mentais, exceto aqueles causados pelo lekael a quem serve.",
    effects: {},
  },
  powers: [
    [
      "algoz-lar-infernal",
      "Lar Infernal",
      { minPowers: 2 },
      "Você se torna imune aos efeitos de áreas de Tormenta (Tormenta20, p. 319). Além disso, nessas áreas você recebe +5 em testes de perícia e seu descanso conta como luxuoso. Conta como poder da Tormenta (o motor não o soma aos poderes da Tormenta).",
    ],
    [
      "algoz-abracar-anticriacao",
      "Abraçar Anticriação",
      {
        all: [{ power: "algoz-general-rubro" }, { minLevel: 17 }],
      },
      "Seu tipo muda para monstro (lefeu) e você recebe todas as habilidades lefeu (Tormenta20, p. 315) — sua Insanidade da Tormenta causa perda de 1d6 PM para cada poder da distinção que você possui (atributo-chave Sabedoria). Conta como poder da Tormenta.",
    ],
    [
      "algoz-ataque-corrupto",
      "Ataque Corrupto",
      {
        all: [
          { any: [{ trainedSkill: "fight" }, { trainedSkill: "aim" }] },
          { power: "algoz-lar-infernal" },
        ],
      },
      "Seus ataques recebem o benefício de matéria vermelha (Tormenta20, p. 167), cumulativo com melhorias de material especial (incluindo a própria matéria vermelha), mas seus efeitos nocivos não o afetam. Para cada dois outros poderes da distinção que você possui, o dano extra causado por este poder aumenta em +1d6. Conta como poder da Tormenta.",
    ],
    [
      "algoz-desprezo-profano",
      "Desprezo Profano",
      {
        all: [{ trainedSkill: "will" }, { power: "algoz-ataque-corrupto" }],
      },
      "Você recebe resistência a magia +1 para cada poder da distinção e pode lançar Dissipar Magia, substituindo o teste de Misticismo por Vontade. Esta não é uma habilidade mágica e provém de seu desprezo pela Criação (veja “Magias Simuladas”, p. 44). Pré-requisito não verificado pelo sistema: não ser devoto (exceto de Aharadak). Conta como poder da Tormenta.",
    ],
    [
      "algoz-general-rubro",
      "General Rubro",
      { all: [{ power: "algoz-desprezo-profano" }, { minLevel: 11 }] },
      "Lefeu de ND menor do que o seu nível são prestativos a você, enquanto criaturas tocadas pela Tormenta (lefou, pessoas com poderes da Tormenta, cultistas, devotos de Aharadak etc.) capazes de percebê-lo ficam enfeitiçadas (Vontade CD Sab +2 para cada poder da Tormenta evita). Além disso, se você já possuir um parceiro fornecido por outra habilidade, ele se torna também um parceiro aberrante iniciante (veja p. 66). Conta como poder da Tormenta.",
    ],
  ],
};
