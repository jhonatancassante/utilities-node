import type { RacePower } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { arcanistFamiliarOptions } from "@/features/character-sheet/lib/rules/data/class-powers/arcanist.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Poderes de raça escolhidos por opção (maravilhas mecânicas do mashin,
// bênçãos de Kallyadranoch dos kallyanach e talentos do bando dos kobolds).
// Cada um é escolhido na criação (`choices` da raça) ou, uma vez por patamar,
// no lugar de um poder de classe. Textos parafraseados do Apêndice A e das
// seções de cada raça.
//
// `requires`: outros poderes da mesma raça (`powers`) ou fonte de energia.
// `options`: informações extras do poder (perícia, magia ou opção fixa).
// `effect`: o que o motor calcula (Defesa, PM, voo, perícia, carga). Poderes
// ativados ou situacionais (rolagens, ações com custo em PM) ficam só no texto.
const NATURAL_WEAPONS = Object.freeze(["tail", "horns", "bite"]);

const entry = (
  raceId: string,
  sourcePage: number,
  id: string,
  name: string,
  description: string,
  extra: Partial<RacePower> = {},
): [id: string, power: RacePower] => [
  id,
  {
    id,
    raceId,
    name,
    description,
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage,
    ...extra,
  },
];

export const threatsOfArtonRacePowers: Readonly<Record<string, RacePower>> =
  Object.freeze(
    Object.fromEntries([
      // Mashin: maravilhas mecânicas (pp. 160–161)
      entry(
        "mashin",
        160,
        "elemental-adaptation",
        "Adaptação Elemental",
        "Quando sofre dano de ácido, eletricidade, fogo, frio, luz ou trevas, você pode gastar 2 PM para receber redução 10 contra esse tipo de dano até o fim da cena.",
      ),
      entry(
        "mashin",
        160,
        "integrated-weapon",
        "Arma Acoplada",
        "Você possui uma arma acoplada ao corpo. Ela fica recolhida em um compartimento, não pode ser desarmada e você conta como se tivesse Saque Rápido para usá-la. Quem é treinado em Ofício (artesão) pode substituí-la com uma hora de trabalho e T$ 100.",
      ),
      entry(
        "mashin",
        160,
        "elemental-weapon",
        "Arma Elemental",
        "Com uma ação de movimento e 2 PM, uma arma que você empunha causa +1d6 de dano do tipo da sua fonte elemental até o fim da cena.",
        { requires: { energySource: "elemental" } },
      ),
      entry(
        "mashin",
        160,
        "aiming-aid",
        "Auxílio de Mira",
        "Ao fazer um ataque à distância, você pode pagar 1 PM para aumentar em +2 a margem de ameaça do ataque.",
      ),
      entry(
        "mashin",
        160,
        "path-of-perfection",
        "Caminho da Perfeição",
        "Escolha uma de suas perícias treinadas: você recebe +2 nela.",
        {
          options: [
            { key: "skillId", kind: "skill", label: "Perícia treinada" },
          ],
          effect: { skillBonus: { option: "skillId", bonus: 2 } },
        },
      ),
      entry(
        "mashin",
        161,
        "repair-channeling",
        "Canalizar Reparos",
        "Com uma ação completa, você pode gastar pontos de mana para recuperar pontos de vida, à taxa de 5 PV por PM.",
      ),
      entry(
        "mashin",
        161,
        "energy-cannon",
        "Canhão Energético",
        "Se sua arma acoplada for uma arma de fogo, você pode gastar uma ação de movimento e 1 PM para energizá-la: até o fim da cena, seu próximo ataque com ela causa +1 dado de dano do mesmo tipo. Usos múltiplos são cumulativos (limitado pela sua Constituição).",
        { requires: { powers: ["integrated-weapon"] } },
      ),
      entry(
        "mashin",
        161,
        "mana-dynamo",
        "Dínamo de Mana",
        "Escolha uma habilidade sua com custo em PM. Com uma ação de movimento, você canaliza seu mana: até o fim do turno, o custo do próximo uso dessa habilidade diminui em –1 PM. Quem é treinado em Ofício (artesão) pode substituir a habilidade com uma hora de trabalho e T$ 100.",
      ),
      entry(
        "mashin",
        161,
        "improved-legs",
        "Pernas Aprimoradas",
        "Você pode gastar 2 PM para receber +6 m de deslocamento e +5 em Atletismo até o fim da cena.",
      ),
      entry(
        "mashin",
        161,
        "alchemical-reservoir",
        "Reservatório Alquímico",
        "Você possui um reservatório no corpo que guarda até duas doses de preparados alquímicos. Uma vez por rodada, pode usar um deles ou consumi-lo como combustível da sua fonte de energia. Carregar o reservatório exige uma ação completa e o gasto dos itens usados.",
        { requires: { energySource: "alchemical" } },
      ),

      // Kallyanach: bênçãos de Kallyadranoch (p. 151)
      entry(
        "kallyanach",
        151,
        "armament",
        "Armamento Kallyanach",
        "Você possui uma arma natural (1d6, crítico x2) à escolha entre cauda (impacto), chifres (perfuração) ou mordida (perfuração). Uma vez por rodada, ao usar a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com ela.",
        {
          options: [
            {
              key: "weapon",
              kind: "choice",
              label: "Arma natural",
              values: NATURAL_WEAPONS,
            },
          ],
        },
      ),
      entry(
        "kallyanach",
        151,
        "draconic-wings",
        "Asas Dracônicas",
        "Você pode gastar 1 PM por rodada para voar com deslocamento 9 m. Enquanto voa dessa forma, fica vulnerável.",
        { effect: { flight: { movement: 9, costPerRound: 1 } } },
      ),
      entry(
        "kallyanach",
        151,
        "elemental-scales",
        "Escamas Elementais",
        "Sua pele é coberta de escamas resistentes que fornecem +2 na Defesa e aumentam a redução de dano da Herança Dracônica para 10.",
        { effect: { defenseBonus: 2 } },
      ),
      entry(
        "kallyanach",
        151,
        "arcane-practice",
        "Prática Arcana",
        "Escolha uma magia arcana de 1º círculo que cause dano do mesmo tipo da sua Herança Dracônica. Você pode lançá-la (atributo-chave Inteligência); se aprender a magia de novo, o custo diminui em –1 PM. Pode escolher esta bênção mais de uma vez, para outras magias.",
        {
          repeatable: true,
          options: [
            {
              key: "spellId",
              kind: "spell",
              label: "Magia arcana de 1º círculo",
              spellType: "arcane",
              circle: 1,
            },
          ],
        },
      ),
      entry(
        "kallyanach",
        151,
        "draconic-senses",
        "Sentidos Dracônicos",
        "Seus sentidos são impregnados de poder dracônico: você recebe faro e visão no escuro.",
      ),
      entry(
        "kallyanach",
        151,
        "dragon-breath",
        "Sopro de Dragão",
        "Com uma ação padrão e 1 PM, você sopra um cone de 6 m que causa 1d12 de dano do tipo da Herança Dracônica (Reflexos, CD Constituição, reduz à metade). A cada quatro níveis após o 1º, pode gastar +1 PM para aumentar o dano em +1d12.",
      ),

      // Kobolds: talentos do bando (p. 183)
      entry(
        "kobold",
        183,
        "amontoados",
        "Amontoados",
        "Vocês são considerados uma criatura Grande para espaço ocupado e modificadores de manobras de combate, e podem se organizar em qualquer forma equivalente a quatro cubos de 1,5 m, cada um com ao menos um lado adjacente a outro. Efeitos que aumentam o tamanho se acumulam (9 cubos de 1,5 m para Enorme e 9 cubos de 3 m para Colossal). Podem mudar de configuração sempre que fizerem uma ação de movimento para se deslocar.",
      ),
      entry(
        "kobold",
        183,
        "armadilha-terrivel",
        "Armadilha Terrível",
        "Escolham uma magia de 1º círculo que tenha como alvo uma criatura ou área e cause dano ou efeito negativo. Vocês possuem uma armadilha portátil com essa magia, que segue as regras de engenhocas, mas é acionada com Sobrevivência e usa Sabedoria como atributo-chave. Podem escolher esta habilidade mais de uma vez, para magias diferentes.",
        {
          repeatable: true,
          options: [
            {
              key: "spellId",
              kind: "spell",
              label: "Magia de 1º círculo",
              circle: 1,
            },
          ],
        },
      ),
      entry(
        "kobold",
        183,
        "diferentao",
        "Diferentão",
        "Escolham um poder de outra classe cujos requisitos cumpram (como um poder de bardo). Vocês recebem o poder; para efeitos de nível na classe desse poder, considerem seu nível de personagem –4.",
        {
          options: [
            {
              key: "powerRef",
              kind: "classPower",
              label: "Poder de outra classe",
            },
          ],
        },
      ),
      entry(
        "kobold",
        183,
        "ex-familiar",
        "Ex-Familiar",
        "Vocês recebem +2 PM e os benefícios de um tipo de familiar, à escolha entre os familiares básicos de arcanista. Se não tiverem atributo-chave de conjuração, usam Carisma para esta habilidade.",
        {
          options: [
            {
              key: "familiarId",
              kind: "choice",
              label: "Tipo de familiar",
              values: Object.keys(arcanistFamiliarOptions),
              labels: Object.fromEntries(
                Object.entries(arcanistFamiliarOptions).map(
                  ([id, { name }]) => [id, name],
                ),
              ),
            },
          ],
          effect: { additionalMana: 2, familiar: { option: "familiarId" } },
        },
      ),
      entry(
        "kobold",
        183,
        "o-ousado",
        "O Ousado",
        'Uma vez por cena, vocês gastam 1 PM e uma ação de movimento para que um membro do bando aja sozinho. Ele age a partir da próxima rodada, tem deslocamento 9 m e, com uma ação padrão, causa 2d4 de dano de corte a uma criatura adjacente (a cada patamar além de iniciante, cada dado sobe um passo). É Pequeno, tem 1 PV, as mesmas características do bando e retorna ao bando quando "morto" ou ao fim da cena.',
      ),
      entry(
        "kobold",
        183,
        "os-do-fundo",
        "Os do Fundo",
        "Vocês formam o equivalente a um terceiro braço, que pode empunhar um objeto (sem ações extras). Se o usarem para empunhar uma arma leve, uma vez por rodada, ao usar a ação agredir para atacar com outra arma, podem gastar 1 PM para fazer um ataque corpo a corpo extra com ela.",
        { requires: { powers: ["organizadinhos"] } },
      ),
      entry(
        "kobold",
        183,
        "organizadinhos",
        "Organizadinhos",
        "Vocês usam Destreza (em vez de Força) para definir o limite de carga e podem se beneficiar de um item vestido adicional.",
        { effect: { loadAttribute: "dexterity", extraWornItem: 1 } },
      ),
      entry(
        "kobold",
        183,
        "pestes-oportunistas",
        "Pestes Oportunistas",
        "Uma vez por rodada, quando causam dano a uma criatura que já sofreu dano na rodada, vocês causam +1d6 de dano do mesmo tipo. A cada patamar além de iniciante, esse dano extra sobe um passo.",
      ),
      entry(
        "kobold",
        183,
        "somos-explosivos",
        "Somos Explosivos",
        "Com uma ação completa, 1 PM e PV (limitado pelo nível), vocês arremessam um kobold explosivo em um ponto em alcance curto. Criaturas a até 3 m do ponto sofrem 1d6 de dano de impacto por PV gasto (Reflexos, CD Destreza, reduz à metade). Sempre que rolarem o valor máximo em um dado de dano, o dano aumenta em +1d6.",
      ),
      entry(
        "kobold",
        183,
        "tatica-de-enxame",
        "Tática de Enxame",
        "Vocês gastam 2 PM para assumir forma de enxame (duração sustentada): podem ocupar o espaço de inimigos, ficam imunes a manobras de combate e sofrem metade do dano de armas, mas não fazem ações que exijam coordenação e concentração (como Furtividade ou lançar magias). Criaturas dentro do seu espaço ficam em condição ruim para lançar magias.",
        { requires: { powers: ["amontoados"] } },
      ),
    ]),
  );
