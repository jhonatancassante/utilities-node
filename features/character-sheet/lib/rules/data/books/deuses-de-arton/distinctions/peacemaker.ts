import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Pacificador (pp. 115–117). Texto parafraseado.
export const peacemaker: DistinctionSource = {
  id: "peacemaker",
  name: "Pacificador",
  sourcePage: 115,
  summary:
    "Combatente que treina para matar e escolhe nunca fazê-lo, derrotando oponentes sem tirar vidas.",
  admission:
    "Não há mestres: é uma jornada de autoconhecimento. O candidato anuncia a decisão a alguém de confiança e treina o corpo e a mente por algumas horas todos os dias (falhar um único dia reinicia tudo). Durante o treino, participa de dez combates na linha de frente, sem recuar, sem terminar desacordado, caído ou fora de ação, tendo a chance de dar o golpe final e poupando o inimigo, e sem que ninguém morra. Por fim, medita por ao menos doze horas sobre o que aprendeu, treinando arduamente.",
  mark: {
    id: "weapons-of-peace",
    name: "Armas da Paz",
    description:
      "Você adota o Código da Paz (não aceita matar nem empregar violência verdadeira, isto é, causar dano letal; se violar o código, perde todos os PM e só os recupera no dia seguinte) e se torna proficiente com qualquer arma que não cause dano ou tenha a habilidade inata de causar dano não letal. Recebe +1 em ataque e dano com ataques que causam dano não letal.",
    effects: {},
  },
  powers: [
    [
      "pacificador-combate-pacifico",
      "Combate Pacífico",
      { trainedSkill: "fight" },
      "Quando é atingido por um ataque corpo a corpo, você pode gastar 1 PM para fazer um teste de manobra: se superar o do atacante, evita o ataque. Quando uma criatura o ataca e erra, pode gastar 1 PM para fazer uma manobra contra ela (se estiver em alcance). Cada efeito, uma vez por rodada.",
    ],
    [
      "pacificador-dor-sem-morte",
      "Dor sem Morte",
      { power: "pacificador-combate-pacifico" },
      "Ao fazer um ataque que causa dano não letal, você pode gastar 1 PM: se acertar, o oponente sofre uma condição à sua escolha entre fraco, frustrado ou lento (Fortitude CD For ou Des evita). A CD aumenta em +1 para cada poder da distinção que você possui.",
    ],
    [
      "pacificador-golpe-paralisante",
      "Golpe Paralisante",
      { power: "pacificador-dor-sem-morte" },
      "Com ação padrão e 3 PM, você interrompe o fluxo de energia de uma criatura adjacente: ela fica paralisada (Fortitude CD For ou Des reduz para lenta) e, a cada rodada, pode gastar uma ação completa para novo teste e se libertar. A CD aumenta em +1 por poder da distinção. Metabolismo.",
    ],
    [
      "pacificador-pacificacao",
      "Pacificação",
      { power: "pacificador-presenca-do-bem" },
      "Sempre que derrotar um inimigo sem matá-lo, você recebe +10 PV e +2 PM cumulativos até o fim da aventura, um número de vezes por aventura igual ao total de poderes da distinção.",
    ],
    [
      "pacificador-presenca-do-bem",
      "Presença do Bem",
      { power: "pacificador-combate-pacifico" },
      "Com ação de movimento e 1 PM, você e os aliados adjacentes recebem +2 na Defesa e em testes de resistência até o fim da cena; o bônus acaba para uma criatura que cause dano letal.",
    ],
  ],
};
