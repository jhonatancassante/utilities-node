import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Sombra de Tenebra (pp. 121–123). Texto parafraseado.
export const shadowOfTenebra: DistinctionSource = {
  id: "shadow-of-tenebra",
  name: "Sombra de Tenebra",
  sourcePage: 121,
  summary:
    "Infiltrador, assassino e espião sagrado, escolhido pela própria Tenebra para servir na calada da noite.",
  admission:
    "O candidato é escolhido pela deusa (sempre um devoto que já domina furtividade e técnicas de assassinato). Tenebra o contacta em sonho e lhe passa uma ou mais missões, que devem ser cumpridas inteiramente na calada da noite, sem que ele seja tocado pelo sol; uma falha impede para sempre de tentar de novo. Depois, em novo sonho, ela revela o nome de um templo longe de qualquer claridade: o candidato viaja até lá sozinho, sem luz do sol, e medita no escuro até a deusa se revelar e lhe fazer uma proposta, que ninguém nunca recusou.",
  mark: {
    id: "threat-of-shadows",
    name: "Ameaça das Sombras",
    description:
      "Se estiver em uma área de escuridão, você pode usar a habilidade Ataque Furtivo +1d6. Se já possui a habilidade, o bônus é cumulativo.",
    effects: {},
  },
  powers: [
    [
      "sombra-caminhar-nas-trevas",
      "Caminhar nas Trevas",
      {
        all: [
          { trainedSkill: "acrobatics" },
          { trainedSkill: "stealth" },
          { power: "passo-sombrio" },
        ],
      },
      "Você aprende e pode lançar Manto de Sombras (se aprender de novo, o custo diminui em –1 PM). A cada dois outros poderes da distinção, a ação para lançá-la diminui em um passo (padrão para movimento, movimento para livre). Exige enxergar no escuro.",
    ],
    [
      "sombra-clone-sombrio",
      "Clone Sombrio",
      {
        all: [
          { trainedSkill: "mysticism" },
          { power: "sombra-miragem-de-sombras" },
        ],
      },
      "Com ação padrão e 3 PM você cria um clone de sombras em espaço livre em alcance curto: criatura com suas características, mas com Evasão, imune a efeitos mentais e 1 PV. No início dos seus turnos ele pode se movimentar uma vez; uma vez por rodada, com ação de movimento, causa 1d6 de dano de frio por poder da distinção a uma criatura adjacente ou executa uma manobra. A cada dois outros poderes, pode pagar +3 PM por um clone adicional.",
    ],
    [
      "sombra-forma-de-sombra",
      "Forma de Sombra",
      {
        all: [{ power: "sombra-sombra-espreitadora" }],
      },
      "Exige Ataque Furtivo (concedido pela Marca da Distinção). Sob efeito de Manto de Sombras, você causa +1 de dano por dado de dano de trevas. Ao atacar, pode gastar 1 PM para cobrir a arma de sombras: o ataque pode afetar criatura normal e, se for ataque furtivo, o dano extra vira dano de trevas.",
    ],
    [
      "sombra-miragem-de-sombras",
      "Miragem de Sombras",
      { power: "sombra-caminhar-nas-trevas" },
      "Você aprende a magia Criar Ilusões (CD Int). Com três outros poderes da distinção, ela ganha o aprimoramento +2 PM: as ilusões emanam uma aura de 3m que dá camuflagem leve por escuridão a criaturas adjacentes.",
    ],
    [
      "sombra-moldar-sombra",
      "Moldar Sombra",
      { power: "sombra-miragem-de-sombras" },
      "Com ação de movimento e 2 PM você cria uma arma corpo a corpo ou de arremesso com a qual é proficiente, ou uma ferramenta, que surge na mão e dura até o fim da cena ou 1 rodada sem ser empunhada. Armas causam dano de trevas; ferramentas dão +1 nos testes (+1 a cada dois outros poderes da distinção).",
    ],
    [
      "sombra-sombra-espreitadora",
      "Sombra Espreitadora",
      {
        all: [
          { power: "sombra-caminhar-nas-trevas" },
          { power: "passo-sombrio" },
        ],
      },
      "Ao usar Passo Sombrio para alcançar um espaço adjacente a uma criatura, você pode fazer Acrobacia oposta à Percepção ou Reflexos dela: se passar, ela fica desprevenida contra seu próximo ataque, que causa +1 de dano de trevas por dado de dano.",
    ],
  ],
};
