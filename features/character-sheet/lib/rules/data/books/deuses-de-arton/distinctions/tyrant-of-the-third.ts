import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Tirano do Terceiro (pp. 139–141). Texto parafraseado.
export const tyrantOfTheThird: DistinctionSource = {
  id: "tyrant-of-the-third",
  name: "Tirano do Terceiro",
  sourcePage: 139,
  summary:
    "Cavaleiro de dragão devoto de Kallyadranoch, um exército em uma só pessoa.",
  admission:
    "Apenas devotos de Kallyadranoch podem tentar. Alguns buscam a linhagem em busca de uma fagulha do Deus dos Dragões, mas qualquer um com poder e determinação pode se tornar tirano. O candidato deve, sozinho, localizar um dragão jovem e dobrar sua vontade, domando-o e forçando-o a aceitá-lo como cavaleiro e mestre (pela força, por juramentos sagrados, item mágico ou uma proposta que prove merecer obediência). Acordos temporários e favores não bastam. Feito isso, cavaleiro e dragão formam um vínculo inquebrável até que um dos dois morra.",
  mark: {
    id: "dragon-companion",
    name: "Companheiro Dragão",
    description:
      "Você recebe um companheiro dragão jovem (de um tipo à sua escolha) como parceiro montaria iniciante, usando as estatísticas de um grifo destruidor iniciante com o subtipo dragão (ou um dragão jovem de Ameaças de Arton). Com 3 poderes da distinção ele se torna veterano; com os 5, mestre e adulto (criatura Enorme que fornece Aura Aterradora CD Car e recebe Metamorfose Dracônica). Se ele morrer, você fica atordoado por 1 rodada; substitua-o com uma ação entre aventuras.",
    effects: {},
  },
  powers: [
    [
      "tirano-aspecto-de-kallyadranoch",
      "Aspecto de Kallyadranoch",
      { all: [{ deity: "kallyadranoch" }, { trainedSkill: "ride" }] },
      "Você fica imune à Aura Aterradora de dragões e recebe redução de dano 10 contra o tipo de dano do sopro do seu companheiro dragão. Se possuir o poder Escamas Dracônicas, os bônus dele aumentam para +5.",
    ],
    [
      "tirano-ira-draconica",
      "Ira Dracônica",
      {
        all: [
          { trainedSkill: "fight" },
          { power: "tirano-aspecto-de-kallyadranoch" },
        ],
      },
      "Você gasta 3 PM para invocar o aspecto combativo de Kallyadranoch até o fim da cena: redução de dano 5 e +2 em testes de ataque, rolagens de dano e na CD do Sopro Compartilhado e de suas habilidades mágicas.",
    ],
    [
      "tirano-sopro-compartilhado",
      "Sopro Compartilhado",
      { power: "tirano-ira-draconica" },
      "Você recebe o poder concedido Baforada Dracônica para o elemento do sopro do seu companheiro. Se já o possui, o dano total aumenta em dois dados e, ao usar o sopro, você escolhe entre afetar uma criatura em alcance médio ou todas em um cone de 6m.",
    ],
    [
      "tirano-dadivas-do-dragao",
      "Dádivas do Dragão",
      {
        all: [{ trainedSkill: "religion" }, { power: "tirano-ira-draconica" }],
      },
      "Você aprende e pode lançar uma magia divina de 1º círculo à sua escolha (atributo-chave Sabedoria). A cada dois outros poderes da distinção, aprende outra magia divina de 1º círculo. Se for conjurador divino, as magias podem ser de qualquer círculo a que tenha acesso.",
    ],
    [
      "tirano-apoteose-do-terceiro",
      "Apoteose do Terceiro",
      {
        all: [
          { power: "tirano-dadivas-do-dragao" },
          { power: "tirano-sopro-compartilhado" },
        ],
      },
      "Com seu companheiro e sob Ira Dracônica, você gasta ação completa e 10 PM para se fundir a ele (duração sustentada). Mantém os benefícios do dragão, vira monstro Grande, ganha imunidade ao tipo de dano do parceiro, voo 18m e +2 em Força, Constituição, Inteligência e Carisma (sem PV, PM ou perícias adicionais) e uma mordida (1d8, x2, perfuração); uma vez por rodada, ao agredir com outra arma, pode gastar 1 PM para um ataque de mordida (se já tiver mordida, o dano dela sobe dois passos).",
    ],
  ],
};
