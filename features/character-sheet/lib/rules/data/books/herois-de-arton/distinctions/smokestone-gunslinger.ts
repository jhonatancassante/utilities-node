import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Pistoleiro de Smokestone (Heróis de Arton, pp. 202–204). Texto parafraseado.
export const smokestoneGunslinger: DistinctionSource = {
  id: "smokestone-gunslinger",
  name: "Pistoleiro de Smokestone",
  sourcePage: 202,
  summary:
    "Durão das planícies forjado em Smokestone, que vive de pólvora e honra e resolve tudo em duelos.",
  admission:
    "O candidato encontra Smokestone (quem nasceu lá está dispensado), sobrevive um ou dois meses na cidade e é aceito pelos locais, aprendendo e respeitando suas leis não escritas (quem as quebra é desafiado para um duelo mortal ou jogado em um barril de pólvora). Não pode usar armaduras pesadas, armas como espadas, lanças e arcos, magia arcana, nem ter título de nobreza, posição de autoridade ou cultuar deuses (deve renegá-los publicamente). Por fim, desafia outro pistoleiro tão ou mais experiente e o mata em um duelo válido, somente com pistolas. Corre o boato de que um estranho visita o candidato à noite para que ele assine um contrato com sangue.",
  mark: {
    id: "gunslinger-honor",
    name: "Honra do Pistoleiro",
    description:
      "Você recebe +2 em rolagens de dano com armas de fogo leves e de uma mão. Contudo, passa a seguir o Código do Pistoleiro: não usa armaduras pesadas nem escudos, nem armas que não sejam armas de fogo leves ou de uma mão (exceção honrosa para versões híbridas dessas armas e adagas); pode mentir e trapacear, mas uma palavra dada ou promessa feita é lei; não cultua deuses, não segue organizações formais nem tem títulos ou honrarias oficiais; e não lança magias. Se violar o código, perde seus PM até o dia seguinte.",
    effects: {},
  },
  powers: [
    [
      "pistoleiro-rapido-no-gatilho",
      "Rápido no Gatilho",
      {
        all: [{ proficiency: "firearms" }, { power: "saque-rapido" }],
      },
      "Você recebe +2 em Iniciativa para cada poder da distinção e, se for o primeiro na iniciativa, seus inimigos ficam desprevenidos contra você nessa rodada. Além disso, seu multiplicador de crítico contra criaturas desprevenidas aumenta em +1.",
    ],
    [
      "pistoleiro-buscar-cobertura",
      "Buscar Cobertura",
      { power: "pistoleiro-rapido-no-gatilho" },
      "Uma vez por rodada, você pode gastar 1 PM para se mover até uma cobertura que possa alcançar com seu deslocamento (com caminho desimpedido).",
    ],
    [
      "pistoleiro-fornecedor-de-smokestone",
      "Fornecedor de Smokestone",
      { power: "pistoleiro-rapido-no-gatilho" },
      "Ao chegar a uma comunidade do tamanho de uma vila ou maior, você pode gastar 2 PM para fazer um teste de Carisma (CD 10). Se passar, enquanto estiver nela pode comprar armas de fogo de qualquer tipo e suas munições com 20% de desconto (não cumulativo com barganha e outros descontos) e conseguir qualquer cuidado ou manutenção necessários para essas armas.",
    ],
    [
      "pistoleiro-morrer-nao-e-muita-vida",
      "Morrer não é Muita Vida",
      { power: "pistoleiro-buscar-cobertura" },
      "Quando se move 6m ou mais, você recebe +2 na Defesa e em Reflexos. Além disso, carrega um amuleto da sorte que já salvou sua vida: uma vez por cena, quando sofre dano que o levaria a 0 PV ou menos, você pode ignorar esse dano.",
    ],
    [
      "pistoleiro-balada-do-pistoleiro",
      "Balada do Pistoleiro",
      { power: "pistoleiro-morrer-nao-e-muita-vida" },
      "Se empunhar uma ou mais armas de fogo, você pode gastar uma ação completa e PM à sua escolha (limitados pela munição dessas armas) para desferir uma série de disparos. Faça um ataque à distância contra cada inimigo à sua escolha, até um limite igual ao total de PM gastos. Então faça uma única rolagem de dano, com um dado extra de dano do mesmo tipo, e aplique-a em cada inimigo atingido.",
    ],
    [
      "pistoleiro-viajante-das-planicies",
      "Viajante das Planícies",
      {
        all: [
          { trainedSkill: "ride" },
          { power: "pistoleiro-rapido-no-gatilho" },
        ],
      },
      "Você recebe um cavalo de guerra parceiro veterano. Se já possui uma montaria de outra habilidade, ela se torna também um parceiro vigilante iniciante. Em ambos os casos, nessa montaria você não sofre a penalidade em ataques à distância enquanto montado. Se a perder, treina outra em uma semana.",
    ],
  ],
};
