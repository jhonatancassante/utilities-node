import type { ClassPowerEntry } from "./index.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

const SANCTUARY =
  "Sacrário: criá-lo gasta uma ação padrão e 3 PM; ocupa uma esfera de 3m de raio em alcance curto e dura até o fim da cena (salvo indicação contrária). Você pode ter ativos ao mesmo tempo tantos sacrários quanto sua Sabedoria; não é possível criar um em área de outro sacrário ou com símbolo visível de outra divindade, e a criatura precisa estar inteiramente dentro da área para ser afetada. ";

// Poderes de frade (Deuses de Arton, pp. 39–42).
export const friarSanctuaryRules = SANCTUARY.trim();

const power = (
  id: string,
  name: string,
  requirements: string[],
  effectDescription: string,
  extra: Partial<ClassPowerEntry> = {},
): ClassPowerEntry => ({
  id,
  name,
  source: SOURCE_GODS_OF_ARTON,
  requirements,
  effectDescription,
  ...extra,
});

export const friarPowers: ClassPowerEntry[] = [
  power(
    "accelerate-sanctuary",
    "Acelerar Sacrário",
    ["class-level:5"],
    "Ao criar um sacrário, você pode gastar +2 PM para criá-lo como uma ação de movimento, em vez de uma ação padrão.",
  ),
  power(
    "expand-sanctuary",
    "Ampliar Sacrário",
    ["class-level:10"],
    "Você pode criar sacrários em alcance médio e eles passam a ocupar uma esfera de 6m de raio.",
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
    "ecclesiastical-authority",
    "Autoridade Eclesiástica",
    ["class-level:5", "major-deity-devotee"],
    "Você tem uma posição formal em uma igreja reconhecida pelos outros membros da sua fé. Os efeitos variam conforme a divindade (Deuses de Arton, p. 22).",
    {
      effect: {
        diplomacyOrIntimidationBonus: 5,
        templeAlchemicalPriceMultiplier: 0.5,
      },
    },
  ),
  power(
    "fortifying-blessing",
    "Bênção Fortalecedora",
    ["spell:bencao"],
    "Quando você lança Bênção, os aliados abençoados recebem PV temporários iguais a 5 vezes o bônus em testes de ataque da magia, enquanto ela durar.",
  ),
  power(
    "monastic-chant",
    "Canto Monástico",
    ["trained:performance"],
    "Com uma ação padrão e 1 PM, você entoa um cântico religioso e faz um teste de Atuação para ajudar. Aliados em alcance curto recebem um bônus igual ao bônus de ajuda em um teste de perícia feito até o fim da cena, ou na CD para resistir a uma habilidade sua usada até o fim da cena.",
  ),
  power(
    "vital-communion",
    "Comunhão Vital",
    [],
    "Ao lançar uma magia que cure uma criatura, você pode pagar +2 PM para que outra criatura em alcance curto (inclusive você) recupere PV iguais à metade da cura original.",
  ),
  power(
    "copyist",
    "Copista",
    ["trained:craft-scribe"],
    "Você pode criar pergaminhos como se tivesse o poder Escrever Pergaminho. Se tiver ambos, pode fabricar o dobro de pergaminhos ao mesmo tempo, pagando a matéria-prima de ambos.",
  ),
  power(
    "magical-knowledge",
    "Conhecimento Mágico",
    [],
    "Você aprende duas magias de qualquer círculo que possa lançar. Pode escolher este poder quantas vezes quiser.",
    { repeatable: true, effect: { additionalKnownSpells: 2 } },
  ),
  power(
    "abbey-cook",
    "Cozinheiro da Abadia",
    ["trained:craft-cook"],
    "Ao preparar um prato especial, você pode combinar os efeitos de dois pratos: faz um único teste de Ofício, mas paga o custo de ambos.",
  ),
  power(
    "diligent-student",
    "Estudante Diligente",
    [],
    "No começo do dia você pode escolher uma perícia em que não seja treinado. Até o fim do dia você sofre –2 PM, mas pode fazer testes dessa perícia como se fosse treinado nela.",
  ),
  power(
    "faith-and-reason",
    "Fé e Razão",
    [],
    "Ao usar uma habilidade de frade, você pode gastar PM (limitado pela sua Inteligência); a CD da habilidade aumenta em +1 por PM gasto.",
  ),
  power(
    "white-mage",
    "Mago Branco",
    ["class-level:3"],
    "Suas magias de cura de luz custam –1 PM e curam +1 PV por dado de cura.",
  ),
  power(
    "memorize-liturgy",
    "Memorizar Liturgia",
    ["power:copyist", "class-level:8"],
    "Uma vez por dia, gastando 1 hora de estudo e pergaminhos com magias divinas (até sua Inteligência), você pode lançar até o fim do dia as magias desses pergaminhos como se as conhecesse; se já a conhecia, soma sua Inteligência ao limite de PM para lançá-la.",
  ),
  power(
    "monastery-craft",
    "Ofício do Mosteiro",
    ["trained:craft-artisan"],
    "Você pode fabricar itens de vestuário com Ofício (artesão) e usar essa perícia para fabricar itens com uma melhoria.",
  ),
  power(
    "psychography",
    "Psicografia",
    ["power:copyist", "class-level:5"],
    "Seus textos recebem inspiração divina: você pode fabricar pergaminhos de qualquer magia divina (mesmo que não a conheça) de círculos a que tenha acesso. A CD para fabricar um desses pergaminhos aumenta em +5.",
  ),
  power(
    "sanctuary-of-erudition",
    "Sacrário da Erudição",
    [],
    `${SANCTUARY}Quando você e seus aliados dentro do sacrário lançam magias a partir de pergaminhos, recebem +1 PM para gastar em aprimoramentos (mesmo que não conheçam a magia).`,
  ),
  power(
    "sanctuary-of-mercy",
    "Sacrário da Misericórdia",
    ["class-level:5"],
    `${SANCTUARY}No início dos seus turnos, cada criatura à sua escolha dentro do sacrário recupera PV iguais a 5 + sua Sabedoria. Duração sustentada.`,
  ),
  power(
    "sanctuary-of-resilience",
    "Sacrário da Resiliência",
    ["class-level:5"],
    `${SANCTUARY}Você e seus aliados dentro do sacrário recebem +2 em testes de resistência e na Defesa. Ao criá-lo, para cada 2 PM adicionais o bônus aumenta em +1 (limitado pelo círculo máximo de magias que você pode lançar).`,
  ),
  power(
    "sanctuary-of-solemnity",
    "Sacrário da Solenidade",
    [],
    `${SANCTUARY}Criaturas dentro da área ficam sob condição terrível para lançar magias e sofrem –2 na Defesa. Ao criá-lo, para cada 2 PM adicionais a penalidade aumenta em 1 (limitada pelo círculo máximo de magias que você pode lançar).`,
  ),
  power(
    "sanctuary-of-truth",
    "Sacrário da Verdade",
    [],
    `${SANCTUARY}Sempre que uma criatura na área passa em um teste de Acrobacia, Enganação, Furtividade ou Ladinagem, ou acerta um ataque contra uma criatura sob uma ou mais condições, ela sofre 2d6 de dano psíquico por círculo de magia a que você tem acesso.`,
  ),
  power(
    "sanctuary-of-shadows",
    "Sacrário das Sombras",
    [],
    `${SANCTUARY}A área é coberta por sombras: criaturas dentro dela recebem camuflagem leve e, se forem mortos-vivos, também +2 na Defesa e em testes de perícia.`,
  ),
  power(
    "sanctuary-of-sharing",
    "Sacrário do Compartilhamento",
    ["class-level:7"],
    `${SANCTUARY}Duração sustentada. Ao lançar uma magia de 1º ou 2º círculo que tenha apenas você como alvo, estando em alcance curto deste sacrário, você pode gastar 2 PM para que um aliado dentro dele receba o efeito básico da magia.`,
  ),
  power(
    "sanctuary-of-twilight",
    "Sacrário do Ocaso",
    [],
    `${SANCTUARY}É criado com 60 pontos de ocaso. No início dos seus turnos, perde 1d10 pontos de ocaso e cada criatura dentro dele perde esse valor em PV; a perda aumenta em +1d10 para cada círculo além do 1º que você possa lançar. Ao criá-lo, cada PM adicional gasto dá +20 pontos de ocaso. Desaparece quando os pontos acabam.`,
  ),
  power(
    "sermon-of-celerity",
    "Sermão da Celeridade",
    ["class-level:8"],
    "Uma vez por rodada, você pode gastar 5 PM para fazer um aliado em alcance curto ganhar uma ação padrão adicional no próximo turno dele. Só pode usar em cada aliado uma vez por cena.",
  ),
  power(
    "sermon-of-aegis",
    "Sermão da Égide",
    [],
    "Com uma ação padrão e 3 PM, você ora por proteção para uma criatura em alcance curto. Até o seu próximo turno, quando ela sofrer dano, pode gastar essa proteção para reduzi-lo à metade.",
  ),
  power(
    "applied-theology",
    "Teologia Aplicada",
    [],
    "Escolha duas perícias. Ao fazer um teste de uma delas (exceto ataque), você pode gastar 1 PM para rolá-lo de novo, usando Religião. Pode escolher este poder outras vezes para perícias diferentes.",
    { repeatable: true },
  ),
  power(
    "transfer-sanctuary",
    "Transferir Sacrário",
    [],
    "Com uma ação de movimento e 1 PM, você transfere um de seus sacrários, no alcance em que pode criá-lo, para outro ponto no mesmo alcance.",
  ),
  power(
    "vineyard-keeper",
    "Zelador dos Vinhedos",
    ["trained:craft-cook"],
    "Você pode usar Ofício (cozinheiro) para preparar poções de magias que conheça e cujo alvo seja 1 criatura, em forma de bebidas (ingerir é ação padrão). Uma bebida especial aumenta a CD em +5 e o custo; consumi-la gera os dois efeitos.",
  ),
];
