import type {
  Origin,
  OriginItem,
} from "@/features/character-sheet/lib/rules/data/origins.ts";
import type { SpecialOrigin } from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import { SOURCE_ATLAS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { atlasOriginCombatEffects } from "./origin-combat.ts";

// Origens regionais do Atlas de Arton (Apêndice, p. 470–479).
//
// Cada origem regional é um benefício único (não há "escolha dois"), mais os
// itens iniciais. O que o motor aplica fica em `effects`; o que depende de
// situação ou de itens fica só no texto (`benefit`). Os parceiros que as origens
// concedem são registrados em `lib/rules/partners.ts` (`ORIGIN_PARTNER_GRANTS`):
//   attributeBonus      { atributo: n }       +n no atributo
//   skillBonuses        { perícia: n }        bônus fixo em testes da perícia
//   trainedSkillBonuses { perícia: n }        bônus se a perícia for treinada
//   skillAttributes     { perícia: atributo } atributo-chave no lugar do padrão
//   untrainedSkills     [perícia]             pode ser usada sem treinamento
//   defenseBonus, additionalMana, movement    números fixos
//   manaFromCharisma                          +Car em PM (limitado pelo nível,
//                                             sem armadura pesada)
//   hitPoints, hitPointsPerLevel              PV fixos e por nível de personagem
//   proficiencies                             categorias ("shields", "firearms")
//   grantedPowers                             poderes gerais concedidos
// Efeitos passivos de combate (resistências, RD, armas) ficam em
// `origin-combat.ts` e são somados a `effects`.
// `choice` indica a escolha extra que a origem exige (ver origin-effects.ts).

const item = (name: string, quantity = 1): OriginItem =>
  quantity > 1 ? { item: name, quantity } : { item: name };
const money = (label: string, amount: string): OriginItem => ({
  item: label,
  dice: amount,
});
const pick = (
  ...options: NonNullable<OriginItem["chooseOne"]>
): OriginItem => ({ chooseOne: options });

type OriginDefinition = Omit<
  Partial<Origin>,
  "id" | "source" | "name" | "sourcePage" | "regions"
>;

const origin = (
  id: string,
  name: string,
  regions: string[],
  sourcePage: number,
  definition: OriginDefinition,
): SpecialOrigin => ({
  id,
  source: SOURCE_ATLAS_OF_ARTON,
  name,
  regional: true,
  regions,
  sourcePage,
  skills: [],
  items: [],
  ...definition,
  effects: {
    ...definition.effects,
    ...atlasOriginCombatEffects[id],
  },
});

export const atlasOrigins: readonly SpecialOrigin[] = Object.freeze(
  [
    origin(
      "agricultor-sambur",
      "Agricultor Sambur",
      ["Repúblicas Livres de Sambúrdia"],
      470,
      {
        skills: ["animalHandling", "survival"],
        benefit:
          "Uma vez por cena, você pode gastar 1 PM para receber +1d6 em um teste de perícia.",
        items: [
          item("Ferramenta agrícola (mesmas estatísticas de uma lança)"),
          money("Presente de despedida da sua família", "T$ 100"),
        ],
      },
    ),
    origin(
      "amazona-de-hippion",
      "Amazona de Hippion",
      ["Deheon", "Namalkah"],
      470,
      {
        skills: ["ride"],
        effects: { manaFromCharisma: true },
        benefit:
          "Se não estiver usando armadura pesada, você soma seu Carisma nos PM, limitado pelo seu nível (apenas após um dia).",
        items: [item("Uma arma simples ou marcial"), item("Cavalo de guerra")],
      },
    ),
    origin("amoque-purpura", "Amoque Púrpura", ["Ermos Púrpuras"], 470, {
      skills: ["intimidation"],
      benefit:
        "Quando está sob efeito de Fúria, Fúria Divina ou Poder Oculto, você recebe +2 em rolagens de dano.",
      items: [item("Uma arma simples"), item("Estandarte da sua tribo")],
    }),
    origin("anao-de-armas", "Anão de Armas", ["Doherimm"], 470, {
      skills: ["craft"],
      specializations: ["armorer"],
      benefit:
        "Você recebe +2 em rolagens de dano com armas tradicionais anãs (machados, martelos, marretas e picaretas).",
      items: [
        item("Uma arma marcial tradicional anã"),
        item("Instrumentos de Ofício (armeiro)"),
      ],
    }),
    origin("andarilho-ubaneri", "Andarilho Ubaneri", ["Ubani"], 470, {
      effects: { proficiencies: ["shields"] },
      benefit:
        "Você recebe um alikunhá (parceiro iniciante que não conta em seu limite de parceiros) e proficiência com escudos. Se já tiver essa proficiência, o bônus na Defesa que seu escudo fornece aumenta em +1.",
      items: [item("Escudo pesado"), item("Lança")],
    }),
    origin(
      "aprendiz-de-dragoeiro",
      "Aprendiz de Dragoeiro",
      ["Sckharshantallas"],
      470,
      {
        effects: { skillBonuses: { reflexes: 2 } },
        benefit:
          "Você recebe +2 na Defesa contra criaturas maiores que você e +2 em Reflexos. Se passar em um teste de Reflexos, seus ataques contra a fonte do efeito causam +1d8 pontos de dano até o final da cena.",
        items: [
          item("Uma arma simples ou marcial"),
          item("Troféu de caça"),
          item("Treckod"),
        ],
      },
    ),
    origin(
      "aprendiz-de-drogadora",
      "Aprendiz de Drogadora",
      ["Galrasia"],
      470,
      {
        skills: ["medicine", "craft"],
        specializations: ["alchemist"],
        benefit:
          "Como usa partes de seu corpo para fabricar preparados alquímicos e poções, você gasta apenas 1/4 do preço dos itens em matérias-primas.",
        items: [
          item("Bálsamo restaurador", 2),
          item("Poção de curar ferimentos", 2),
          item("Maleta de medicamentos"),
        ],
      },
    ),
    origin(
      "aristocrata-daizenshi",
      "Aristocrata Dai’zenshi",
      ["Tamu-ra"],
      471,
      {
        skills: ["nobility"],
        benefit:
          "Ao completar um descanso, se não tiver feito nenhum teste de Enganação, Furtividade ou Ladinagem desde o último descanso, você recebe +1 PM temporário para cada dois níveis.",
        items: [
          item("Traje da corte"),
          item("Katana superior com uma melhoria (exceto material especial)"),
        ],
      },
    ),
    origin("armeiro-armado", "Armeiro Armado", ["Zakharov"], 471, {
      skills: ["craft"],
      specializations: ["armorer"],
      benefit:
        "Você pode fabricar armas com uma melhoria. Se aprender a fabricar armas superiores por outra habilidade, gasta apenas 1/4 do preço das melhorias que aplica em armas.",
      items: [
        item("Uma arma marcial"),
        item("Instrumentos de Ofício (armeiro)"),
      ],
    }),
    origin("aspirante-a-heroi", "Aspirante a Herói", ["Deheon"], 471, {
      choice: "attribute",
      benefit: "Você recebe +1 em um atributo à sua escolha.",
      items: [item("Essência de mana"), item("Mochila de aventureiro")],
    }),
    origin("assistente-forense", "Assistente Forense", ["Salistick"], 471, {
      skills: ["investigation"],
      benefit:
        "Você pode usar Investigação para necropsia, identificar itens alquímicos e rastrear. Também pode identificar criaturas em uma cena de crime mesmo que não estejam mais presentes (teste de identificar criatura com –1 para cada dia decorrido); se passar, identifica também a raça da criatura.",
      items: [item("Lupa (ferramenta que fornece +1 em Investigação)")],
    }),
    origin("barao-arruinado", "Barão Arruinado", ["Feudos de Trebuck"], 471, {
      skills: ["nobility"],
      benefit:
        "Sempre que falha em um teste de perícia e a falha acarreta uma consequência negativa (gastar uma ação, perder PV, sofrer um efeito etc.), você recebe +2 em testes da mesma perícia até o final da cena.",
      items: [
        { item: "Anel com símbolo da família", value: 200 },
        item(
          "Títulos de terras expirados (+2 em Diplomacia com nobres e burocratas)",
        ),
        item("Traje da corte"),
      ],
    }),
    origin(
      "bandoleiro-da-fortaleza",
      "Bandoleiro da Fortaleza",
      ["Khalifor"],
      471,
      {
        skills: ["stealth", "intimidation"],
        benefit: "Você recebe resistência a medo +5.",
        items: [item("Adaga"), item("Gazua"), item("Manto camuflado (urbano)")],
      },
    ),
    origin(
      "catador-da-cidade-velha",
      "Catador da Cidade Velha",
      ["Nova Malpetrim"],
      471,
      {
        skills: ["fortitude", "perception"],
        benefit:
          "Você pode gastar 1 PM para receber deslocamento de natação igual ao seu deslocamento básico (se já tiver deslocamento de natação, em vez disso ele aumenta em +3m) por uma cena. Esse deslocamento não permite respirar debaixo d’água, mas dobra o limite de tempo em que você pode segurar a respiração.",
        items: [
          item("Luneta"),
          item("Luvas de pelica"),
          {
            item: "Tranqueiras resgatadas do mar (2 espaços)",
            value: 100,
            spaces: 2,
          },
        ],
      },
    ),
    origin("cativo-das-fadas", "Cativo das Fadas", ["Pondsmânia"], 472, {
      effects: { hitPointsPerLevel: 1 },
      benefit:
        "Você recebe resistência a espíritos e magia +2 e +1 PV por nível de personagem.",
      items: [
        item("Corda"),
        item("Ração de viagem", 10),
        item("Essência de mana"),
      ],
    }),
    origin(
      "competidor-do-circuito",
      "Competidor do Circuito",
      ["Feudos de Trebuck"],
      472,
      {
        effects: { grantedPowers: ["torcida"] },
        benefit:
          "Você recebe o poder Torcida. Enquanto está sob efeito desse poder, sempre que reduz um inimigo a 0 PV com um ataque corpo a corpo, você recupera 1 PM.",
        items: [
          item("Uma arma marcial"),
          money(
            "Suas economias para comprar equipamentos de torneio",
            "T$ 100",
          ),
        ],
      },
    ),
    origin("cosmopolita", "Cosmopolita", ["Valkaria"], 472, {
      choice: "generalPower",
      benefit:
        "Você recebe um poder geral cujos requisitos cumpra, exceto poderes concedidos ou da Tormenta. Uma vez por aventura, após concluir um descanso (oito horas de sono), pode trocar esse poder por outro. (Poderes de classe só podem ser escolhidos com pelo menos dois níveis na classe.)",
      items: [
        item("Equipamento de viagem"),
        item("Traje de viajante"),
        {
          item: "Item artístico de origem cultural indefinida (½ espaço)",
          value: 100,
          spaces: 0.5,
        },
      ],
    }),
    origin("cria-da-favela", "Cria da Favela", ["Valkaria"], 472, {
      effects: { attributeBonus: { constitution: 1 } },
      benefit:
        "Você recebe +1 em Constituição e, por piores que sejam as condições de descanso, sua recuperação é sempre pelo menos normal.",
      items: [
        item("Andrajos de aldeão"),
        item("Corda"),
        item("Vara de madeira"),
      ],
    }),
    origin("criado-pelas-voracis", "Criado pelas Voracis", ["Galrasia"], 472, {
      effects: {
        defenseBonus: 2,
        skillBonuses: { survival: 2 },
        movement: 3,
      },
      benefit:
        "Você recebe +2 na Defesa e em Sobrevivência e +3m em seu deslocamento.",
      items: [item("Uma arma simples"), item("Armadura leve"), item("Lança")],
    }),
    origin("de-outro-mundo", "De Outro Mundo", ["Éter Divino"], 472, {
      choice: "outsider",
      benefit:
        "Você possui uma habilidade ou tecnologia especial de seu mundo de origem: escolha uma magia de 1º círculo e um atributo-chave para ela. Se for uma habilidade, você pode lançar a magia. Se for uma tecnologia, você recebe um item Minúsculo (RD 10, PV iguais à metade dos seus) que ocupa 1 espaço e deve ser empunhado para lançar a magia, mas seu limite de PM para ela aumenta em +2. Escolha também se o efeito é mágico ou mundano (nesse caso, não conta como magia, exceto para fins de acúmulo). O mestre tem a palavra final.",
      items: [
        item("Trajes exóticos"),
        {
          item: "Um item qualquer do seu mundo natal (até T$ 100)",
          value: 100,
        },
      ],
    }),
    origin("descendente-colleniano", "Descendente Colleniano", ["Ahlen"], 473, {
      effects: { skillBonuses: { perception: 2 } },
      grantedSpells: ["visao-mistica"],
      benefit:
        "Você recebe +2 em Percepção e pode lançar a magia Visão Mística. Se aprender essa magia novamente, seu custo diminui em –1 PM.",
      items: [
        item("Uma arma simples"),
        item("Estojo de disfarces"),
        item("Ração de viagem", 5),
      ],
    }),
    origin(
      "desertor-da-supremacia",
      "Desertor da Supremacia",
      ["Supremacia Purista"],
      473,
      {
        skills: ["war"],
        effects: { proficiencies: ["shields"] },
        benefit:
          "Você recebe proficiência com espadas bastardas e escudos. Se estiver empunhando uma espada bastarda e um escudo pesado, recebe +2 em testes de ataque.",
        items: [
          item("Brunea com símbolo purista raspado"),
          item("Escudo pesado"),
          item("Espada bastarda"),
          item("Ração de viagem", 10),
        ],
      },
    ),
    origin("duplo-faerico", "Duplo Feérico", ["Pondsmânia"], 474, {
      choice: "classFeature",
      benefit:
        "Você recebe uma habilidade de 1º nível de outra classe (que não seja a sua) e pode usá-la como se tivesse 1 nível naquela classe (se escolher a habilidade Magias, você aprende uma única magia e recebe +1 ponto de mana, mas não soma o atributo-chave da habilidade em seu total de PM). Ao encontrar sua versão original, você deve passar em um teste de Vontade (CD seu próprio Carisma) ou entra em frenesi homicida até o fim da cena.",
      items: [
        item("Essência de mana"),
        item(
          "Marca no corpo ou característica física não possuída pela sua versão original",
        ),
      ],
    }),
    origin(
      "duyshidakk-infiltrado",
      "Duyshidakk Infiltrado",
      ["Ruínas de Tyrondir"],
      474,
      {
        effects: {
          skillBonuses: { stealth: 2, will: 2 },
          skillAttributes: { deception: "wisdom" },
        },
        benefit:
          "Você recebe +2 em Furtividade e Vontade e pode usar Sabedoria como atributo-chave de Enganação (em vez de Carisma).",
        items: [
          item("Uma arma marcial"),
          money(
            "Peças sobressalentes para vender ou construir engenhocas",
            "T$ 100",
          ),
        ],
      },
    ),
    origin("emissario-ubaneri", "Emissário Ubaneri", ["Ubani"], 474, {
      effects: { skillAttributes: { mysticism: "wisdom" } },
      benefit:
        "Você recebe um alikunhá (parceiro iniciante que não conta em seu limite de parceiros) e pode usar Sabedoria como atributo-chave de Misticismo (em vez de Inteligência).",
      items: [item("Essência de mana"), item("Mochila de aventureiro")],
    }),
    origin("escudeiro-da-luz", "Escudeiro da Luz", ["Bielefeld"], 474, {
      skills: ["nobility"],
      effects: { defenseBonus: 2, additionalMana: 3 },
      benefit: "Você recebe +2 na Defesa e +3 PM.",
      items: [
        pick("Cota de malha", "Escudo pesado"),
        item("Enfeite de elmo com o símbolo da Ordem da Luz"),
      ],
    }),
    origin("escudeiro-solitario", "Escudeiro Solitário", ["Bielefeld"], 474, {
      skills: ["deception", "thievery"],
      benefit:
        "Você recebe +10 em testes de Enganação para se disfarçar como cavaleiro da Luz. Se tiver Código de Honra (ou outro semelhante), atacar pelas costas não faz com que você o viole.",
      items: [
        item("Cota de malha"),
        item("Escudo pesado"),
        item("Enfeite de elmo"),
      ],
    }),
    origin("estandarte-vivo", "Estandarte Vivo", ["Ermos Púrpuras"], 474, {
      effects: { skillBonuses: { survival: 2 } },
      choice: "combatOrTormentaPower",
      benefit:
        "Você recebe +2 em Sobrevivência e um poder de combate ou da Tormenta à sua escolha.",
      items: [
        item("Uma arma simples ou marcial"),
        item("Gibão de peles"),
        item(
          "Fragmento do estandarte do seu povo (se vestido, fornece +1 em testes de Vontade)",
        ),
      ],
    }),
    origin(
      "estudante-da-academia",
      "Estudante da Academia",
      ["Academia Arcana"],
      474,
      {
        effects: {
          untrainedSkills: ["mysticism"],
          trainedSkillBonuses: { mysticism: 2 },
        },
        choice: "arcaneSpell",
        benefit:
          "Você aprende e pode lançar uma magia arcana de 1º círculo à sua escolha (atributo-chave Inteligência). Além disso, pode fazer testes de Misticismo mesmo sem ser treinado e, se for treinado, recebe +2 nesses testes.",
        items: [
          item("Coleção de livros (uma qualquer)"),
          item("Essência de mana", 2),
        ],
      },
    ),
    origin(
      "estudante-do-colegio-real",
      "Estudante do Colégio Real",
      ["Salistick"],
      475,
      {
        skills: ["medicine"],
        benefit:
          "Seus efeitos de cura recuperam +2 PV por dado. Você perde esse benefício caso se torne um devoto de qualquer tipo.",
        items: [item("Bálsamo restaurador", 3), item("Maleta de medicamentos")],
      },
    ),
    origin(
      "explorador-de-ruinas",
      "Explorador de Ruínas",
      ["Ruínas de Tyrondir"],
      475,
      {
        effects: {
          skillBonuses: { thievery: 2, perception: 2, reflexes: 2 },
          movement: 3,
        },
        benefit:
          "Você recebe +2 em Ladinagem, Percepção e Reflexos e +3m em seu deslocamento.",
        items: [
          item("Mochila de aventureiro"),
          item("Tocha"),
          item("Vara de madeira (3m)"),
        ],
      },
    ),
    origin("filhote-da-revoada", "Filhote da Revoada", ["Lamnor"], 475, {
      skills: ["acrobatics", "piloting"],
      benefit:
        "Quando faz um teste de Acrobacia ou Pilotagem, você pode gastar 1 PM para rolar um dado adicional e usar o melhor resultado.",
      items: [
        item("Instrumentos de Ofício (artesão)"),
        money("Economias para fabricar seu primeiro veículo aéreo", "T$ 100"),
      ],
    }),
    origin("futura-lenda", "Futura Lenda", ["Nova Malpetrim"], 475, {
      choice: "classPower",
      benefit:
        "Você escolhe um dos poderes de sua classe, normalmente disponíveis a partir do 2º nível, e o recebe.",
      items: [
        item(
          "Uma arma simples ou marcial com nome pomposo (e nenhuma melhoria)",
        ),
        item("Essência de mana", 2),
      ],
    }),
    origin("ginete-de-tumarkhan", "Ginete de Tumarkhân", ["Khubar"], 475, {
      skills: ["ride"],
      effects: { skillBonuses: { animalHandling: 2, ride: 2 } },
      benefit:
        "Você possui um parceiro tumarkhân iniciante, com quem recebe +2 em testes de Adestramento e Cavalgar. Se receber outra montaria especial (como pelos poderes Montaria ou Montaria Sagrada), pode usar seu tumarkhân como essa montaria, acumulando o bônus em perícias com os benefícios da montaria especial.",
      items: [item("Bálsamo restaurador"), item("Sela")],
    }),
    origin("grumete-pirata", "Grumete Pirata", ["Três Mares"], 475, {
      skills: ["acrobatics", "athletics", "reflexes"],
      benefit:
        "Se estiver se equilibrando, escalando ou nadando, você só cai ou afunda se falhar no teste de perícia por 10 ou mais (em vez de 5 ou mais).",
      items: [
        item("Adaga"),
        item("Corda"),
        item("Tatuagem de sua antiga tripulação (+1 em Intimidação)"),
      ],
    }),
    origin(
      "guardiao-glacial",
      "Guardião Glacial",
      ["Montanhas Uivantes"],
      475,
      {
        benefit:
          "Você recebe redução de frio 5 e proficiência em arco longo e machado de batalha. Se já possuir proficiência com essas armas, recebe +2 em rolagens de dano com elas.",
        items: [item("Casaco longo"), item("Cavalo glacial")],
      },
    ),
    origin(
      "iniciado-dos-caca-monstros",
      "Iniciado dos Caça-Monstros",
      ["Montanhas Sanguinárias"],
      475,
      {
        benefit:
          "Você pode fazer testes para identificar criaturas com uma ação de movimento e, quando acerta um ataque em uma criatura não humanoide, pode gastar 1 PM para causar +1d8 pontos de dano.",
        items: [item("Uma arma simples ou marcial"), item("Gibão de peles")],
      },
    ),
    origin(
      "insurgente-tapistano",
      "Insurgente Tapistano",
      ["Império de Tauron"],
      475,
      {
        effects: {
          skillBonuses: { fortitude: 1, reflexes: 1, will: 1 },
          hitPoints: 2,
          hitPointsPerLevel: 1,
        },
        benefit:
          "Você recebe +1 em Fortitude, Reflexos e Vontade. Além disso, recebe +3 pontos de vida no 1º nível e +1 PV por nível seguinte.",
        items: [
          item(
            "Amuleto com um símbolo da resistência reconhecível por outros rebeldes",
          ),
          item("Uma arma simples"),
        ],
      },
    ),
    origin("irmao-sem-esporas", "Irmão sem Esporas", ["Namalkah"], 476, {
      effects: { skillBonuses: { reflexes: 1 } },
      benefit:
        "Você possui um irmão cavalo, um cavalo de guerra parceiro iniciante que fornece +1 em testes de ataque e Reflexos. Se receber outra montaria especial (como pelos poderes Montaria ou Montaria Sagrada), pode usar seu irmão cavalo como essa montaria, acumulando o bônus em perícias com os benefícios da montaria especial.",
      items: [item("Bálsamo restaurador"), item("Sela")],
    }),
    origin("legionario", "Legionário", ["Império de Tauron"], 476, {
      skills: ["war"],
      effects: { proficiencies: ["shields"] },
      benefit:
        "Você recebe proficiência com gládios (veja Ameaças de Arton) e escudos. Se estiver empunhando um gládio e um escudo pesado, recebe +1 na margem de ameaça e +1 na Defesa.",
      items: [
        item("Brunea com símbolo de sua legião"),
        item("Escudo pesado"),
        item("Gládio"),
        item("Ração de viagem", 10),
      ],
    }),
    origin(
      "lenhador-de-tollon",
      "Lenhador de Tollon",
      ["Floresta de Tollon"],
      476,
      {
        skills: ["craft"],
        specializations: ["artisan"],
        benefit:
          "Você recebe +5 em testes de perícias (exceto testes de ataque) relacionados a madeira. Além disso, recebe proficiência com machadinhas e machados de batalha; se já possuir proficiência com essas armas, recebe +2 em rolagens de dano com elas.",
        items: [item("Item superior de madeira Tollon")],
      },
    ),
    origin(
      "liricista-de-lenorienn",
      "Liricista de Lenórienn",
      ["Lamnor"],
      476,
      {
        skills: ["performance"],
        effects: {
          skillBonuses: { performance: 2 },
          skillAttributes: { mysticism: "charisma" },
        },
        benefit:
          "Você recebe +2 em Atuação e pode usar Carisma como atributo-chave de Misticismo (no lugar de Inteligência).",
        items: [
          item("Alaúde élfico"),
          {
            item: "Réplica de uma peça artística élfica (1 espaço)",
            value: 50,
            spaces: 1,
          },
        ],
      },
    ),
    origin(
      "membro-do-principado",
      "Membro do Principado",
      ["Repúblicas Livres de Sambúrdia"],
      476,
      {
        skills: ["diplomacy", "insight"],
        benefit:
          "Quando chega em uma cidade pela primeira vez em cada aventura, você pode fazer um teste de Diplomacia (CD 20). Se passar, recebe 10% de desconto em todos os itens que comprar neste lugar (cumulativo com barganha).",
        items: [
          item("Carroça"),
          { item: "Mercadorias sortidas (8 espaços)", value: 400, spaces: 8 },
        ],
      },
    ),
    origin("nitamuraniano", "Nitamuraniano", ["Valkaria"], 476, {
      benefit:
        "Você recebe proficiência em katana e arco longo. Se receber proficiência nessas armas novamente, recebe +2 em rolagens de dano com elas. Além disso, quando falha em um teste de perícia originalmente baseada em Sabedoria, pode gastar 2 PM para refazer esse teste (apenas uma vez por teste).",
      items: [
        pick("Arco longo", "Katana"),
        pick("Camisa bufante", "Traje de seda"),
      ],
    }),
    origin("nobre-zakharoviano", "Nobre Zakharoviano", ["Zakharov"], 476, {
      skills: ["craft"],
      specializations: ["armorer"],
      benefit:
        "Você recebe uma arma superior com uma melhoria (exceto material especial). Se estiver de posse dessa arma, recebe +2 PM por patamar (apenas após um dia).",
      items: [item("Traje da corte")],
    }),
    origin("nomade-sar-allan", "Nômade Sar-Allan", ["Halak-Tûr"], 476, {
      effects: { skillBonuses: { fortitude: 2, survival: 2 } },
      benefit:
        "Você recebe +2 em Fortitude e Sobrevivência e nas rolagens de dano com alfanges, arcos curtos e cimitarras.",
      items: [
        item("Uma arma simples ou marcial"),
        pick("Corcel do deserto", "Dromedário"),
        item("Manto camuflado (deserto)"),
      ],
    }),
    origin("pescador-parrudo", "Pescador Parrudo", ["Khubar"], 477, {
      effects: {
        skillBonuses: { athletics: 2, fortitude: 2, survival: 2 },
        hitPoints: 3,
      },
      benefit:
        "Você recebe +2 em Atletismo, Fortitude e Sobrevivência e +3 PV. Além disso, quando faz um teste de Atletismo para nadar, você avança seu deslocamento (em vez de apenas a metade).",
      items: [
        item("Vara de pesca (pode usar Sobrevivência para sustento)"),
        {
          item: "Peixes raros salgados para revenda (1 espaço)",
          value: 50,
          spaces: 1,
        },
      ],
    }),
    origin("plebeu-arcano", "Plebeu Arcano", ["Wynlla"], 477, {
      effects: { additionalMana: 2 },
      benefit:
        "Você recebe +2 PM. Além disso, uma vez por rodada, quando falha em um teste de resistência contra um efeito mágico, pode gastar 1 PM para rolar novamente esse teste.",
      items: [
        item("Bandoleira de poções"),
        item("Gorro de ervas"),
        item("Poção arcana de 1º círculo"),
      ],
    }),
    origin(
      "prisioneiro-das-catacumbas",
      "Prisioneiro das Catacumbas",
      ["Catacumbas de Leverick"],
      477,
      {
        skills: ["perception", "reflexes"],
        benefit:
          "Você recebe resistência a armadilhas e efeitos de movimento +5.",
        items: [
          item(
            "Arma marcial encontrada no corpo de alguém que não sobreviveu às Catacumbas",
          ),
        ],
      },
    ),
    origin(
      "procurado-vivo-ou-morto",
      "Procurado: Vivo ou Morto",
      ["Smokestone"],
      477,
      {
        effects: { proficiencies: ["firearms"] },
        benefit:
          "Você recebe proficiência com armas de fogo, +5 em testes de Intimidação e –5 em testes de Diplomacia contra qualquer um que, a critério do mestre, o reconheça e saiba de sua fama. Uma vez por aventura, a critério do mestre, você e seu grupo são atacados por caçadores de recompensa (encontro de ND igual ou inferior ao do grupo).",
        items: [item("Pistola"), item("Balas cruéis", 20)],
      },
    ),
    origin("profeta-do-akzath", "Profeta do Akzath", ["Lamnor"], 477, {
      skills: ["religion"],
      benefit: "Você pode lançar magias mesmo sob o efeito de Fúria Divina.",
      items: [
        item("Uma arma simples ou marcial"),
        item("Bordão"),
        item("Pergaminho com diagrama do Akzath"),
      ],
    }),
    origin("querido-filho", "Querido Filho", ["Aslothia"], 477, {
      benefit:
        "Você recebe redução de frio e trevas 5 e visão no escuro. Se já possuir visão no escuro, em vez disso recebe +2 em Percepção.",
      items: [item("Essência de sombra"), item("Manto camuflado (urbano)")],
    }),
    origin("rebelde-agitador", "Rebelde Agitador", ["Sckharshantallas"], 477, {
      skills: ["initiative"],
      benefit:
        "Uma vez por aventura, você pode gastar um dia para convencer pessoas comuns a ajudá-lo. Faça um teste de Diplomacia (CD 10). Se passar, você convence uma pessoa, mais uma para cada 10 pontos acima da CD. Cada pessoa pode ser usada como um parceiro iniciante de um tipo à sua escolha por uma cena; elas não contam em seu limite de parceiros e ficam com você até serem usadas ou até o fim da aventura.",
      items: [
        item("Uma arma simples ou marcial"),
        item("Panfleto revolucionário"),
        money("Impostos que você deixou de pagar", "T$ 6d12"),
      ],
    }),
    origin("receptador-das-nuvens", "Receptador das Nuvens", ["Vectora"], 478, {
      benefit:
        "Você possui contatos em Vectora que lhe dão acesso a mercadorias. Se estiver em uma cidade ou outro lugar em que, a critério do mestre, possa acessar seus contatos, pode gastar 1 dia para obter um aparato mágico: um item de 1 espaço que você (e apenas você) pode empunhar para lançar uma magia de 1º círculo (atributo-chave Inteligência), escolhida ao obter o aparato. Você pode ter até 2 aparatos ao mesmo tempo; eles não têm valor comercial.",
      items: [
        {
          item: "Mercadorias raras e variadas (2 espaços)",
          value: 300,
          spaces: 2,
        },
      ],
    }),
    origin("recruta-arcano", "Recruta Arcano", ["Wynlla"], 478, {
      benefit:
        "A CD para resistir a suas magias arcanas aumenta em +1 e elas causam +1 ponto de dano.",
      items: [item("Essência de mana", 2), item("Varinha arcana")],
    }),
    origin("recruta-da-fenix", "Recruta da Fênix", ["Triunphus"], 478, {
      skills: ["ride"],
      effects: { hitPointsPerLevel: 1 },
      benefit: "Você recebe +1 PV por nível e redução de fogo 5.",
      items: [
        item("Uma arma marcial"),
        item("Brunea"),
        item("Grifo iniciante"),
      ],
    }),
    origin("sabio-matematico", "Sábio Matemático", ["Halak-Tûr"], 478, {
      skills: ["knowledge"],
      grantedSpells: ["concentracao-de-combate", "orientacao"],
      benefit:
        "Você aprende e pode lançar Concentração de Combate e Orientação. Esses efeitos não contam como magias (exceto para fins de acúmulo) e não são mágicos: provêm de sua habilidade de calcular resultados.",
      items: [item("Coleção de livros"), item("Luneta")],
    }),
    origin(
      "selvagem-sanguinario",
      "Selvagem Sanguinário",
      ["Montanhas Sanguinárias"],
      478,
      {
        skills: ["survival"],
        benefit:
          "Se não estiver usando armadura pesada, você recebe +1 em rolagens de dano com armas e redução de dano 1.",
        items: [item("Uma arma marcial"), item("Gibão de peles")],
      },
    ),
    origin(
      "sucateiro-de-batalhas",
      "Sucateiro de Batalhas",
      ["Conflagração do Aço"],
      478,
      {
        skills: ["war", "investigation"],
        benefit:
          "Quando rola na Tabela 8-1: Tesouro por Nível de Desafio (Tormenta20, p. 328), para cada tipo de tesouro (dinheiro ou item) você pode rolar novamente o resultado.",
        items: [
          item("Uma arma simples ou marcial"),
          item("Bálsamo restaurador"),
          pick("Escudo leve", "Escudo pesado"),
          item("Essência de mana"),
          item("Ração de viagem", 5),
          money("Espólios de batalha", "T$ 4d6"),
        ],
      },
    ),
    origin("tamalu", "Tamalu", ["Khubar"], 478, {
      skills: ["diplomacy", "nobility"],
      choice: "tattoo",
      benefit:
        "Você recebe uma tatuagem mística à sua escolha: +1 na Defesa, resistência a magia +2 ou a habilidade de lançar uma magia de 1º círculo (atributo-chave Sabedoria). Tatuagens precisam estar visíveis para funcionar e, quando expostas, ocupam o espaço de um item vestido. Cada nova tatuagem custa T$ 1.000 × sua quantidade de tatuagens místicas.",
      items: [item("Traje da corte")],
    }),
    origin(
      "tocado-pela-dama-altiva",
      "Tocado pela Dama Altiva",
      ["Moreania"],
      478,
      {
        skills: ["animalHandling"],
        benefit:
          "Você pode gastar 1 minuto e 1 PM para convocar um animal Minúsculo à sua escolha, como um falcão ou gato. A criatura fornece +2 nos seus testes de uma perícia específica, adequada às suas capacidades, e permanece auxiliando-o até o fim da cena. Você pode ter um número de criaturas convocadas simultâneas igual à sua Sabedoria (mínimo de 1). O mestre tem a palavra final sobre as criaturas e perícias disponíveis.",
        items: [item("Bordão"), item("Ração de viagem", 5)],
      },
    ),
    origin(
      "tocado-pelo-indomavel",
      "Tocado pelo Indomável",
      ["Moreania"],
      479,
      {
        skills: ["athletics"],
        benefit:
          "Você recebe +2 em rolagens de dano com armas naturais e ataques desarmados.",
        items: [
          item("Trapos surrados"),
          item(
            "Carcaça de couro de algum animal caçado por você (conta como um gibão de peles)",
          ),
        ],
      },
    ),
    origin(
      "tradicionalista-svalano",
      "Tradicionalista Svalano",
      ["Svalas"],
      479,
      {
        effects: {
          skillBonuses: { fortitude: 1, will: 1 },
          skillAttributes: { knowledge: "wisdom", nobility: "wisdom" },
          untrainedSkills: ["knowledge", "nobility"],
        },
        benefit:
          "Você pode usar Sabedoria como atributo-chave de Conhecimento e Nobreza e pode fazer testes dessas perícias mesmo sem treinamento. Além disso, recebe +1 em Fortitude e Vontade.",
        items: [
          item("Uma arma simples ou marcial"),
          item("Corda"),
          item("Mochila de aventureiro"),
          item("Vara de madeira (3 m)"),
        ],
      },
    ),
    origin("trapaceiro-ahleniense", "Trapaceiro Ahleniense", ["Ahlen"], 479, {
      effects: {
        skillBonuses: { deception: 2, stealth: 2 },
        skillAttributes: { thievery: "charisma" },
      },
      benefit:
        "Você recebe +2 em Enganação e Furtividade e pode usar Carisma como atributo-chave de Ladinagem (em vez de Destreza).",
      items: [
        item("Essência de sombra"),
        item("Gazua"),
        item("Estojo de disfarces"),
      ],
    }),
    origin(
      "turista-da-academia",
      "Turista da Academia",
      ["Academia Arcana"],
      479,
      {
        benefit:
          "Você recebe resistência a magia +2 e pode ativar pergaminhos de todas as magias arcanas de 1º círculo como se as conhecesse.",
        items: [
          item("Pergaminho de magia arcana de 1º círculo (à sua escolha)", 3),
        ],
      },
    ),
    origin("um-com-os-kami", "Um com os Kami", ["Tamu-ra"], 479, {
      effects: { skillAttributes: { mysticism: "wisdom" } },
      benefit:
        "Você pode usar Sabedoria como atributo-chave de Misticismo (em vez de Inteligência). Além disso, é acompanhado por um kami incorpóreo e invisível, um parceiro especial que permite que você veja criaturas incorpóreas invisíveis e afete criaturas com seus ataques e habilidades como se fossem mágicos, e não conta em seu limite de parceiros. Uma vez por rodada você pode gastar 1 PM para executar o equivalente a uma ação de movimento que só pode ser usada para manipular um objeto solto em alcance curto. Se o kami for destruído, retorna no início da próxima cena.",
      items: [item("Bálsamo restaurador"), item("Essência de mana")],
    }),
  ].map((entry) => Object.freeze(entry)),
);
