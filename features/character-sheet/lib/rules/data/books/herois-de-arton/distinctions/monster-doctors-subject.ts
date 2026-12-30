import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Cobaia dos Médicos Monstros (Heróis de Arton, pp. 148–150). Texto parafraseado.
const IMPLANTS_RULES =
  "Implantes são enxertos de partes de criaturas e contam como poderes. Exigem visitar a clínica do Grêmio, pagar o preço (metade se você levar a parte) e uma cirurgia de 1 dia, seguida de recuperação em teste estendido de Fortitude (CD 25, 3 sucessos, um teste por dia; falha total = rejeição). Cada implante impõe –2 em Adestramento, Diplomacia e Fortitude, e o máximo de implantes é igual à sua Constituição (mínimo 1). Implantes: Asas (T$ 20.000; voo com deslocamento base, vulnerável enquanto voa); Braço de Ogro (T$ 36.000; +2 Força, alcance +1,5m); Cauda com Ferrão (T$ 27.000; ferrão 1d6, x2, perfuração, ataque extra por 1 PM e veneno 1d12 PV por 1 PM); Escamas (T$ 12.000; +2 Defesa, ou +5 com um segundo enxerto); Garras (T$ 27.000; 1d6 cada, x2, corte, ataque extra por 1 PM); Olho Anulador (T$ 30.000; Dissipar Magia em cone de 9m, usando Vontade); Olho Desintegrador (T$ 50.000; Desintegrar, Constituição); Olho Petrificante (T$ 18.000; Olhar Atordoante, +2 na CD se já tiver); Patas de Aranha (T$ 12.000; escalada igual ao deslocamento, +6m se já tiver); Tentáculo com Garras (T$ 27.000; 1d4, x2, impacto, alcance +1,5m, ataque extra por 1 PM). O sistema não contabiliza implantes; eles ficam registrados à parte pelo jogador.";

export const monsterDoctorsSubject: DistinctionSource = {
  id: "monster-doctors-subject",
  name: "Cobaia dos Médicos Monstros",
  sourcePage: 148,
  summary:
    "Paciente do Grêmio dos Médicos Monstros, em Vectora, que se entrega a cirurgias com partes de monstros para ganhar poderes sobrenaturais.",
  admission:
    "O candidato vai a Vectora, no bairro de Numen, e precisa antes convencer um antigo paciente dos Médicos Monstros a ser seu padrinho (em geral em troca de um favor). Candidatos muito famosos, com autoridade ou ligados à lei são rejeitados. Cita o nome do padrinho, aguarda a confirmação e conversa com um cirurgião sobre as modificações desejadas. Depois de pagar, é sedado e operado.",
  mark: {
    id: "initial-procedure",
    name: "Procedimento Inicial",
    description: `Você se torna um monstro em adição ao seu tipo. A penalidade em perícias por implantes diminui de –2 para –1 por implante e você paga 20% a menos pelos implantes. ${IMPLANTS_RULES}`,
    effects: {},
  },
  powers: [
    [
      "cobaia-enxerto-experimental",
      "Enxerto Experimental",
      { power: "foco-em-pericia" },
      "Você recebe um implante de até T$ 18.000. Ele não conta no limite de implantes, mas é experimental: no início de cada cena, role 1d4; em um 1, o implante não funciona na cena. Para cada outro poder da distinção, esse dado aumenta em um passo. Exige Foco em Perícia (Fortitude).",
    ],
    [
      "cobaia-corpo-resiliente",
      "Corpo Resiliente",
      { power: "cobaia-enxerto-experimental" },
      "Você não sofre a penalidade em Fortitude por implantes e seu limite de implantes aumenta em +1, mais +1 para cada dois outros poderes da distinção.",
    ],
    [
      "cobaia-implante-exclusivo",
      "Implante Exclusivo",
      { power: "cobaia-enxerto-experimental" },
      "Escolha um encanto de armas sem pré-requisito. Você pode gastar uma ação de movimento e 1 PM para colocá-lo em uma arma que esteja empunhando. Ele não conta no limite de encantos da arma e termina se você soltar o item ou no fim da cena.",
    ],
    [
      "cobaia-extrapolar-o-proprio-corpo",
      "Extrapolar o Próprio Corpo",
      { power: "cobaia-implante-exclusivo" },
      "Escolha um poder racial cujos pré-requisitos você cumpra (ignorando requisitos de raça) e que o mestre aprove. Você recebe um implante que fornece o benefício do poder escolhido.",
    ],
    [
      "cobaia-glandula-de-infusao",
      "Glândula de Infusão",
      { power: "cobaia-enxerto-experimental" },
      "Escolha uma magia de até 2º círculo com alvo você ou 1 criatura. Você recebe um implante que permite lançá-la pelas regras de engenhocas, usando Constituição e Fortitude no lugar de Inteligência e Ofício (engenhoqueiro), e só pode ter você como alvo. É um efeito orgânico, não afetado por efeitos que afetam engenhocas.",
    ],
  ],
};
