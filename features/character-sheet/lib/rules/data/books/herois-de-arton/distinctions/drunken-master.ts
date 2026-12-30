import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mestre Bêbado (Heróis de Arton, pp. 184–186). Texto parafraseado.
export const drunkenMaster: DistinctionSource = {
  id: "drunken-master",
  name: "Mestre Bêbado",
  sourcePage: 184,
  summary:
    "Lutador desarmado de estilo imprevisível, que aproveita a embriaguez para atacar, se curar e até cuspir fogo.",
  admission:
    "Só quem é hábil em combate desarmado e acrobacias, e que consiga ficar bêbado (osteon, por exemplo, não pode). Quem não treinou em uma escola tamuraniana passa um mês em uma delas. Não há escolas do estilo: o candidato precisa encontrar, entre bêbados de tavernas e estradas, o mestre isolado que esconde as técnicas, e então convencê-lo a treiná-lo, enfrentando seus esforços para provar que é apenas um bêbado comum.",
  mark: {
    id: "bottled-happiness",
    name: "Felicidade Engarrafada",
    description:
      "Você possui um recipiente (garrafa, odre ou equivalente) que ocupa 0,5 espaço e comporta 5 goles, +2 goles para cada poder da distinção. Empunhando o recipiente, pode gastar uma ação de movimento para tomar um gole e ganhar 1 PM temporário. Ele se reabastece ao amanhecer. A bebida não provoca penalidades, mas não conta como água para saciar fome e sede. O mestre pode permitir compartilhá-la em interpretação, sem bônus.",
    effects: {},
  },
  powers: [
    [
      "mestre-bebado-logica-alcoolica",
      "Lógica Alcoólica",
      {
        all: [
          { trainedSkill: "fortitude" },
          { trainedSkill: "fight" },
          {
            any: [{ power: "brawling" }, { power: "estilo-desarmado" }],
          },
        ],
      },
      "No início de cada rodada, role 1d6 e receba um benefício por 1 rodada: 1) +2 em testes de ataque; 2) +2 em rolagens de dano; 3) +3m de deslocamento; 4) +2 na Defesa; 5) +2 na margem de ameaça com ataques desarmados; 6) +2 em testes de resistência. Para cada dois outros poderes da distinção, os bônus aumentam em +1 (ou +1,5m).",
    ],
    [
      "mestre-bebado-bafo-de-troll",
      "Bafo de Troll",
      { power: "mestre-bebado-logica-alcoolica" },
      "Você pode gastar uma ação padrão e tomar um gole do seu recipiente para expelir um hálito horrível contra uma criatura adjacente. O alvo fica enjoado por 1d4+1 rodadas (Fortitude CD Con + poderes da distinção reduz para 1 rodada). Criaturas com Faro sofrem –5 no teste.",
    ],
    [
      "mestre-bebado-bafo-de-dragao",
      "Bafo de Dragão",
      {
        all: [
          { attribute: "constitution", minimum: 3 },
          { power: "mestre-bebado-bafo-de-troll" },
        ],
      },
      "Uma vez por rodada, você pode gastar uma ação de movimento e beber goles do recipiente (limitados pelo número de poderes da distinção) para desferir um sopro flamejante em cone de 9m. Criaturas na área sofrem 2d6 de dano de fogo por gole e ficam em chamas (Reflexos CD Con + poderes da distinção reduz à metade e evita a condição).",
    ],
    [
      "mestre-bebado-bebida-revigorante",
      "Bebida Revigorante",
      { power: "mestre-bebado-logica-alcoolica" },
      "Você pode gastar uma ação de movimento e tomar um gole para recuperar 4d6 PV ou remover uma condição entre abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo ou surdo. Pode beber goles adicionais (limitados pelo número de poderes da distinção) para remover uma condição adicional ou aumentar a cura em +2d6 PV.",
    ],
    [
      "mestre-bebado-luta-ridicula",
      "Luta Ridícula",
      {
        all: [
          { trainedSkill: "deception" },
          { power: "mestre-bebado-logica-alcoolica" },
        ],
      },
      "Quando passa em um teste de fintar contra uma criatura inteligente (Int –3 ou maior), além do normal você a faz subestimá-lo por 1 rodada: ela não pode fazer ações hostis contra você, exceto agredir (sem ataques adicionais). Você pode beber um gole ao fintar para somar seu total de poderes da distinção no teste.",
    ],
  ],
};
