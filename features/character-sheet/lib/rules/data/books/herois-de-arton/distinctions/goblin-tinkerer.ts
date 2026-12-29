import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Engenhoqueiro Goblin (Heróis de Arton, pp. 157–159). Texto parafraseado.
export const goblinTinkerer: DistinctionSource = {
  id: "goblin-tinkerer",
  name: "Engenhoqueiro Goblin",
  sourcePage: 157,
  summary:
    "Goblin inventor que abraça os riscos e as explosões das engenhocas, abrindo mão da segurança por resultados espetaculares.",
  admission:
    "Só goblins. Durante pelo menos duas estações, o candidato constrói engenhocas sem nenhuma medida de segurança, sempre optando pela versão mais espetacular e arriscada. Uma de suas criações deve falhar de maneira desastrosa e estrondosa (não de propósito, nem por acaso ou por interferência de um poder maior). Também deve fabricar ao menos uma engenhoca sem os materiais normais, improvisando com sucata e refugo.",
  mark: {
    id: "goblinoid-gadgeteering",
    name: "Engenhocaria Goblinoide",
    description:
      "Você gasta 1 dia e metade do custo em tibares para fabricar uma engenhoca. Porém, nunca pode escolher 0, 10 ou 20 para ativá-la e, se falhar no teste de ativação por 5 ou mais (ou rolar 1 no dado), ela explode, causando 2d6 de dano de impacto por círculo da magia em você e em todas as criaturas a até 3m (Reflexos CD da engenhoca reduz à metade).",
    effects: {},
  },
  powers: [
    [
      "engenhoqueiro-goblin-aprimorar-bugiganga",
      "Aprimorar Bugiganga",
      {
        all: [{ power: "engineer" }, { power: "vitalidade" }],
      },
      "Você pode gastar 1 hora e T$ 100 para instalar uma gambiarra em uma engenhoca, com uma gambiarra por poder da distinção. Cada gambiarra aumenta em 1 o valor de falha automática da engenhoca; gambiarras iguais não se acumulam, mas seus efeitos se acumulam com os de aparatos, e são rolados a cada uso. Bateria Potente: CD para resistir +1d4. Bobina Poderosa: dados de cura ou dano aumentam um passo (máx. d12). Cristal Canalizador: limite de PM em aprimoramentos +1d4. Etiqueta de Instruções: CD de ativação –1d10. Luneta Aproximadora: alcance aumenta em 1d3 – 1 passos.",
    ],
    [
      "engenhoqueiro-goblin-abandonar-geringonca",
      "Abandonar Geringonça",
      { power: "engenhoqueiro-goblin-aprimorar-bugiganga" },
      "Quando falha na ativação de uma engenhoca por 5 ou mais (ou rola falha automática), você pode gastar 1 PM para arremessá-la a um ponto em alcance curto antes que exploda. Exige ter sofrido dano de uma engenhoca sua que falhou em ativar ao menos uma vez (o sistema não confere isso).",
    ],
    [
      "engenhoqueiro-goblin-autodestruicao",
      "Autodestruição",
      { power: "engenhoqueiro-goblin-abandonar-geringonca" },
      "Você pode gastar uma ação completa e PM (limitados pelo total de poderes da distinção) para forçar uma falha crítica em uma engenhoca e arremessá-la a um ponto em alcance curto, onde explode. A explosão atinge uma esfera de 1d4 × 1,5m de raio e seu dano aumenta em +2d6 por PM gasto.",
    ],
    [
      "engenhoqueiro-goblin-enjambracao",
      "Enjambração",
      {
        all: [
          { power: "engenhoqueiro-goblin-aprimorar-bugiganga" },
          { distinctionPowers: 2, distinctionId: "goblin-tinkerer" },
        ],
      },
      "Você pode gastar uma ação completa para fabricar uma engenhoca com uma magia qualquer de até um círculo abaixo do círculo máximo de engenhocas que pode fabricar. Não gasta tibares, mas gasta os PM da magia para ativá-la (mesmo se falhar). A engenhoca não conta em seu limite, dura até o fim da cena e sua chance de falha automática aumenta em +1d6.",
    ],
    [
      "engenhoqueiro-goblin-manutencao-precaria",
      "Manutenção Precária",
      { power: "engenhoqueiro-goblin-aprimorar-bugiganga" },
      "Você pode usar um tempo entre aventuras para fabricar 1d3 + seu total de poderes da distinção engenhocas, pagando os custos e fazendo os testes normais. Elas não contam em seu limite de engenhocas e deixam de funcionar no fim da próxima aventura.",
    ],
  ],
};
