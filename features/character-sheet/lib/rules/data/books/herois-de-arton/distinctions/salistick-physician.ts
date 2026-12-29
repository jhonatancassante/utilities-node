import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Médico de Salistick (Heróis de Arton, pp. 181–183). Texto parafraseado.
export const salistickPhysician: DistinctionSource = {
  id: "salistick-physician",
  name: "Médico de Salistick",
  sourcePage: 181,
  summary:
    "Médico certificado pelo Colégio Real de Médicos de Salistick, que trata a cura como ciência fundamentada na lógica e na razão.",
  admission:
    "O candidato não pode ser devoto de nenhum deus. Apresenta-se ao Colégio Real, em Salistick, e solicita uma audiência de avaliação (T$ 5.000), realizada duas vezes por ano, em Pomo e Contenda. A primeira etapa é uma semana de provas teóricas e práticas. Aprovado, elabora um trabalho acadêmico sobre um tópico médico, com pesquisa e viagens de campo, e o apresenta a uma banca do Colégio. A certificação normalmente exige quase uma década de estudo; aventureiros podem consegui-la com dedicação ainda maior.",
  mark: {
    id: "medical-sciences",
    name: "Ciências Médicas",
    description:
      "Você pode usar Inteligência como atributo-chave de Cura (em vez de Sabedoria). Se já faz isso por outro efeito, em vez disso recebe +2 nessa perícia.",
    effects: {},
  },
  powers: [
    [
      "medico-salistick-medicina-avancada",
      "Medicina Avançada",
      {
        all: [{ power: "foco-em-pericia" }, { power: "medicina" }],
      },
      "Cada dado de cura do seu poder Medicina aumenta para d10. Além disso, para cada dois outros poderes da distinção, você pode usar esse poder mais uma vez por criatura a cada dia. Exige Foco em Perícia (Cura).",
    ],
    [
      "medico-salistick-acompanhamento-medico",
      "Acompanhamento Médico",
      { power: "medico-salistick-medicina-avancada" },
      "A ação necessária para prestar primeiros socorros e usar itens alquímicos que recuperam PV, PM ou condições é reduzida em um passo (mínimo de ação de movimento). Além disso, você pode gastar 5 PM e uma ação completa para fazer um teste de Cura (CD 30) em uma criatura adjacente que tenha morrido há até uma rodada; se passar, ela é ressuscitada com 1 PV. Uma vez por dia por criatura.",
    ],
    [
      "medico-salistick-medicina-preventiva",
      "Medicina Preventiva",
      { power: "medico-salistick-medicina-avancada" },
      "Você pode gastar 1 hora para cuidar da saúde de um número de pessoas igual ao seu nível. Para cada poder da distinção, cada pessoa atendida recebe 5 PV temporários e +1 em testes de resistência por 1 dia. Pode ser usado junto com cuidados prolongados, nas mesmas pessoas.",
    ],
    [
      "medico-salistick-remedios",
      "Remédios",
      {
        all: [
          { trainedSkill: "craft-alchemist" },
          { power: "medico-salistick-medicina-avancada" },
        ],
      },
      "Quando usa um preparado alquímico que fornece PV ou PM (temporários ou por cura), o efeito aumenta em +1 por dado. Você também pode fabricar preparados com esses efeitos em 10 minutos (em vez de 1 dia), mas eles duram apenas até o fim da cena.",
    ],
    [
      "medico-salistick-saude-perfeita",
      "Saúde Perfeita",
      {
        all: [
          { trainedSkill: "fortitude" },
          { power: "medico-salistick-acompanhamento-medico" },
        ],
      },
      "Você recebe +1 em Constituição e imunidade a veneno. Além disso, recebe +2 PM por poder da distinção que possui.",
      { effects: { perDistinctionPower: { mana: 2 } } },
    ],
  ],
};
