import type { ClassPowerEntry } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

const power = (
  id: string,
  name: string,
  requirements: string[],
  effectDescription: string,
  extra: Partial<ClassPowerEntry> = {},
): ClassPowerEntry => ({
  id,
  name,
  source: SOURCE_HEROES_OF_ARTON,
  requirements,
  effectDescription,
  ...extra,
});

// Poderes de treinador (Heróis de Arton, pp. 18–19).
export const trainerPowers: ClassPowerEntry[] = [
  power(
    "divine-friend",
    "Amigo Divino",
    [],
    "Seu melhor amigo vive em um mundo divino, mas você pode gastar uma ação de movimento e 2 PM para invocá-lo a Arton. Ele surge em um espaço desocupado em alcance curto e permanece até o fim da cena ou até você enviá-lo de volta (uma ação livre). Enquanto estiver no mundo divino e com menos da metade de seus PV, o melhor amigo tem Cura Acelerada 10.",
  ),
  power(
    "allied-wings",
    "Asas Aliadas",
    [],
    "Uma vez por rodada, se você estiver em alcance curto de seu melhor amigo e ele usar deslocamento de voo, você pode pagar 1 PM para ser alçado aos céus. Se fizer isso, você se desloca para um quadrado desocupado no trajeto do amigo. Além disso, seu próximo ataque nesse turno conta como uma investida.",
  ),
  power(
    "attribute-increase",
    "Aumento de Atributo",
    [],
    "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    {
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
    },
  ),
  power(
    "good-boy",
    "Bom Garoto",
    ["class-level:11"],
    "Uma vez por rodada, quando seu melhor amigo faz um acerto crítico em combate ou reduz um inimigo a 0 PV em seu turno, você recebe uma ação padrão que só pode usar consigo mesmo.",
  ),
  power(
    "defensive-command",
    "Comando Defensivo",
    [],
    "Quando seu melhor amigo sofre dano, você pode gastar 2 PM para fazer um teste de Adestramento e reduzir o resultado do teste desse dano. Você pode usar esta habilidade uma vez por rodada para cada melhor amigo.",
  ),
  power(
    "distant-commands",
    "Comandos Distantes",
    [],
    "O alcance de suas habilidades de treinador aumenta em uma categoria (de curto para médio, de médio para longo).",
  ),
  power(
    "summon-swarm",
    "Convocar Enxame",
    ["class-level:5"],
    "Você aprende e pode lançar Enxame de Pestes (atributo-chave Carisma) e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível. Esta não é uma habilidade mágica e provém de sua capacidade de atrair criaturas (magia simulada).",
    { effect: { learnSpell: "enxame-de-pestes", simulatedSpell: true } },
  ),
  power(
    "big-heart",
    "Coração Grande",
    [],
    "Seu limite de parceiros aumenta em +1. No 11º nível, esse limite aumenta em +1.",
    { effect: { partnerLimitBonus: 1, partnerLimitBonusAtLevel11: 1 } },
  ),
  power(
    "martial-direction",
    "Direcionamento Marcial",
    [],
    "Quando usa Direcionar em um teste de ataque, você também soma seu Carisma na rolagem de dano desse ataque.",
  ),
  power(
    "captivating-tamer",
    "Domador Cativante",
    [],
    "Você soma seu Carisma no dano de Domar Criatura, e os dados de dano dessa habilidade aumentam para d10.",
  ),
  power(
    "legendary-tamer",
    "Domador Lendário",
    ["power:captivating-tamer", "class-level:17"],
    "Quando usa Domar Criatura, você pode gastar +2 PM para mudar os dados de dano para d12 e atingir todos os alvos dentro do alcance.",
  ),
  power(
    "teach-trick",
    "Ensinar Truque",
    [],
    "Um de seus melhores amigos aprende um truque adicional. Você pode escolher este poder uma vez por patamar por amigo.",
    { repeatable: true },
  ),
  power(
    "joint-charge",
    "Investida Conjunta",
    ["class-feature:trainer:mount:yes"],
    "Uma vez por rodada, quando um melhor amigo no qual você está montado faz uma investida, você pode gastar 2 PM para fazer um ataque corpo a corpo (que também conta como uma investida).",
  ),
  power(
    "pack-leader",
    "Líder da Matilha",
    ["class-feature:trainer:training:numbers"],
    "Quando usa Direcionar, você pode aplicar o bônus ao próximo teste de perícia de outros melhores amigos com a mesma ação ao custo de +1 PM por amigo adicional. O bônus só afeta o teste se ele for feito até o fim do seu turno.",
  ),
  power(
    "creature-tongue",
    "Língua das Criaturas",
    [],
    "Você pode se comunicar com criaturas não inteligentes (Int –4 ou –5) por meio de linguagem corporal e vocalizações. Você pode usar Adestramento com essas criaturas para mudar atitude e persuasão.",
  ),
  power(
    "mascot",
    "Mascote",
    [],
    "Você tem um mascote, um parceiro especial que não conta em seu limite de parceiros e com o qual você pode se comunicar por gestos em alcance médio. Mascotes fornecem seus benefícios tanto para você quanto para seus melhores amigos. Você pode escolher este poder várias vezes para mascotes diferentes.",
    { repeatable: true },
  ),
  power(
    "deserved-treat",
    "Petisco Merecido",
    [],
    "Você pode gastar 2 PM para conceder +2 em Força e Destreza a um melhor amigo em alcance curto até o fim da cena.",
  ),
  power(
    "fraternal-protection",
    "Proteção Fraterna",
    [],
    "Quando você e/ou seu melhor amigo sofre um efeito que permite um teste de resistência, se ele estiver em alcance curto, você pode gastar 2 PM para coordenar seus esforços. Os dois fazem o teste de resistência, mas ambos usam o melhor resultado. Se um de vocês tiver uma habilidade que modifica o efeito por passar no teste de resistência (como Evasão), ambos são afetados por ela.",
  ),
  power(
    "teamwork",
    "Trabalho em Equipe",
    ["class-level:5"],
    "Uma vez por rodada, quando você faz uma ação de movimento, seus melhores amigos recebem uma ação de movimento.",
  ),
  power(
    "eclectic-trainer",
    "Treinador Eclético",
    ["class-level:6"],
    "Seus melhores amigos usam seu nível de personagem, em vez de seu nível de treinador, para calcular seus PV, modificadores de perícias e Defesa.",
    { effect: { companionUsesCharacterLevel: true } },
  ),
  power(
    "field-veterinarian",
    "Veterinário de Campo",
    [],
    "Você pode gastar uma ação completa para fazer um teste de Adestramento em um melhor amigo adjacente. Ele recupera uma quantidade de PV igual ao resultado do teste. Você só pode usar este poder uma vez por dia num mesmo alvo.",
  ),
];
