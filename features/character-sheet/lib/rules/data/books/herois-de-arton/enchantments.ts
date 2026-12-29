import type { Enchantment } from "@/features/character-sheet/lib/rules/data/enchantments.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Encantos de itens mágicos (pp. 256–262): armas, armaduras e escudos,
// esotéricos e acessórios. `appliesTo` indica a categoria do item;
// `prerequisite` guarda o encanto exigido. Os efeitos ficam em texto, pois
// dependem de ação, PM ou cena.
const heroesEnchantments: Omit<Enchantment, "source">[] = [
  {
    id: "dawn",
    name: "Alvorada",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Causa +1d8 de dano de luz contra mortos-vivos e criaturas com sensibilidade a luz. Uma vez por rodada, ao atacar, 2 PM cegam uma criatura em alcance curto por 1 rodada (uma vez por cena por criatura; Fort CD For ou Des evita).",
  },
  {
    id: "anathema",
    name: "Anátema",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Quando uma criatura é atingida, a CD das habilidades mágicas dela diminui em –2 por 1 rodada.",
  },
  {
    id: "misty",
    name: "Brumosa",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao acertar um ataque com a arma, você recebe camuflagem leve por 1 rodada.",
  },
  {
    id: "singing",
    name: "Cantante",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "+2 em Atuação enquanto a empunha. 1 PM: você e aliados em alcance curto recebem +1 em testes de ataque por 1 rodada (cumulativo com outros bônus de itens).",
  },
  {
    id: "cyclonic",
    name: "Ciclônica",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "+2 em testes contra manobras. Uma vez por rodada, 1 PM cria uma rajada de vento em cone de 9m que empurra criaturas 3m (Fort CD For ou Des evita).",
  },
  {
    id: "growing",
    name: "Crescente",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "2 PM: a arma aumenta de tamanho até o fim do turno (dano +1 passo, alcance +1,5m). Só armas corpo a corpo.",
  },
  {
    id: "crystalline",
    name: "Cristalina",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Causa +1d6 de dano de luz. Uma vez por rodada, ao atacar, 1 PM: se acertar, o alvo fica ofuscado por 1 rodada.",
  },
  {
    id: "chronal",
    name: "Cronal",
    appliesTo: "weapon",
    sourcePage: 256,
    prerequisite: "formidável",
    description:
      "Ao atacar, 3 PM: você rola dois dados e usa o melhor, e no próximo ataque que sofrer até seu próximo turno o atacante rola dois dados e usa o pior.",
  },
  {
    id: "caretaker",
    name: "Cuidadora",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao errar um ataque, +2 na Defesa por 1 rodada. Uma vez por rodada, ao sofrer dano, 2 PM dão RD 10 contra esse dano.",
  },
  {
    id: "lurking",
    name: "Espreitadora",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao atacar, 2 PM deixam o oponente desprevenido (uma vez por cena por criatura; Von CD For ou Des evita).",
  },
  {
    id: "frenzied",
    name: "Frenética",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao acertar um inimigo, 1 PM dá +1 em ataque e dano com a arma até o fim da cena (cumulativo até +5).",
  },
  {
    id: "gargoyle",
    name: "Gárgula",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "2 PM convocam uma pequena gárgula que atua como parceiro combatente iniciante até o fim da cena.",
  },
  {
    id: "horrid",
    name: "Horrenda",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "+2 em Intimidação e o custo de suas habilidades de medo diminui em –1 PM.",
  },
  {
    id: "infested",
    name: "Infestada",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao acertar um inimigo, 2 PM liberam um enxame: o alvo perde 2d6 PV por veneno e fica enjoado por 1d4 rodadas (Fort CD For ou Des evita a condição).",
  },
  {
    id: "manaphage",
    name: "Manáfaga",
    appliesTo: "weapon",
    sourcePage: 256,
    prerequisite: "formidável",
    description:
      "Ao acertar, o inimigo faz Vontade (CD For ou Des); se falhar, você recebe 1 PM temporário e ele perde 1d4 PM.",
  },
  {
    id: "indignant",
    name: "Indignada",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Quando você erra um ataque, a arma grunhe e concede +2 no próximo ataque até o fim da cena (cumulativo com outros bônus de itens).",
  },
  {
    id: "rebound",
    name: "Rebote",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Cada ataque errado dá uma carga (máx. 3); ao acertar, a arma gasta todas as cargas e causa +1d6 de dano por carga.",
  },
  {
    id: "reflective",
    name: "Reflexiva",
    appliesTo: "weapon",
    sourcePage: 256,
    prerequisite: "cristalina",
    description:
      "Uma vez por rodada, ao ser alvo de magia, gaste PM iguais ao círculo para refleti-la ao conjurador (características mantidas; você toma as decisões).",
  },
  {
    id: "resonant",
    name: "Ressonante",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao acertar, 2 PM emitem onda de choque em outra criatura em alcance curto: se o ataque a acertar, ela sofre dano psíquico igual à metade do dano causado.",
  },
  {
    id: "sepulchral",
    name: "Sepulcral",
    appliesTo: "weapon",
    sourcePage: 256,
    prerequisite: "tumular",
    description:
      "Quando você gasta PM para o efeito de tumular e acerta, a criatura não recupera PV por 1d4 rodadas.",
  },
  {
    id: "shadowy",
    name: "Sombria",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "+2 em Furtividade (cumulativo com outros itens) e você pode lançar Escuridão (se já pode, o custo diminui –1 PM).",
  },
  {
    id: "vampiric",
    name: "Vampírica",
    appliesTo: "weapon",
    sourcePage: 256,
    description:
      "Ao atacar, 1 PM: a arma causa +2d6 de dano de trevas e você recupera PV iguais ao dano de trevas causado.",
  },
  {
    id: "abyssal",
    name: "Abissal",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Redução de ácido e fogo 10. Uma vez por rodada, 1 PM causa 2d6 de dano de ácido ou fogo a uma criatura adjacente.",
  },
  {
    id: "anchored",
    name: "Ancorada",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "+5 em Atletismo para escalar; 1 PM dá deslocamento de escalada 12m (sustentada).",
  },
  {
    id: "nullifier",
    name: "Anulador",
    appliesTo: "armor",
    sourcePage: 258,
    prerequisite: "abascanto",
    description:
      "Uma vez por rodada, ao ser alvo de magia, 3 PM por círculo da magia a anulam.",
  },
  {
    id: "arboreal",
    name: "Arbóreo",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Resistência a magia divina +5 e você pode lançar Controlar Plantas (CD Sab; se já conhece, custo –1 PM).",
  },
  {
    id: "astute",
    name: "Astuto",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "+5 em Intuição e Percepção. Uma vez por rodada, 3 PM detectam automaticamente criaturas escondidas ou invisíveis em alcance curto.",
  },
  {
    id: "dense",
    name: "Densa",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Inimigos em alcance curto têm deslocamento –3m. Uma vez por rodada, ação de movimento e 2 PM deixam inimigos em alcance curto abalados e lentos por 1d4 rodadas (CD For ou Des evita).",
  },
  {
    id: "aegis",
    name: "Égide",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "O bônus na Defesa do item contra ataques à distância aumenta em +5. Uma vez por cena, ao sofrer dano de ataque à distância, 3 PM o ignoram.",
  },
  {
    id: "rooted",
    name: "Enraizada",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "+5 para resistir às manobras derrubar e empurrar. Contra outros efeitos de movimento, 2 PM dão +5 no teste de resistência.",
  },
  {
    id: "emeric",
    name: "Esmérico",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Redução de ácido 10 e resistência a veneno +5. 1 PM cria um campo (sustentado) que estende a proteção a aliados em alcance curto.",
  },
  {
    id: "stygian",
    name: "Estígio",
    appliesTo: "armor",
    sourcePage: 258,
    prerequisite: "abençoado",
    description:
      "Uma vez por cena, ao ser reduzido a 0 PV ou menos, 5 PM o reduzem a 1 PV.",
  },
  {
    id: "ethereal",
    name: "Etéreo",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Uma vez por cena, 3 PM tornam você incorpóreo por 1 rodada: ignora ataques e efeitos não mágicos e atravessa objetos sólidos, sem manipulá-los (Força nula). Se terminar a rodada dentro de um objeto, é expelido e perde 1d12 PV por 1,5m.",
  },
  {
    id: "swift-don",
    name: "Ligeira",
    appliesTo: "armor",
    sourcePage: 258,
    description: "A armadura pode ser vestida ou removida com uma ação livre.",
  },
  {
    id: "luminescent",
    name: "Luminescente",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Você lança Luz com os aprimoramentos de um clérigo de seu nível (CD Car; se já conhece, custo –1 PM). Ao lançá-la, criaturas com sensibilidade a luz fazem Vontade ou ficam cegas por 1 rodada (uma vez por cena).",
  },
  {
    id: "geomantic",
    name: "Geomântico",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Redução de dano 10/impacto e fortificação 25%. Você lança Controlar Terra (CD Car; se já conhece, custo –1 PM).",
  },
  {
    id: "pristine",
    name: "Prístino",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Resistência a necromancia e veneno +5. 2 PM removem doente, enjoado ou envenenado de uma criatura adjacente.",
  },
  {
    id: "purifier",
    name: "Purificador",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Resistência a medo e mental +5. 2 PM permitem a um aliado em alcance curto repetir um teste de resistência contra esses efeitos (uma vez por efeito).",
  },
  {
    id: "reanimator",
    name: "Reanimador",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Você lança Curar Ferimentos (CD Sab; se já conhece, custo –1 PM).",
  },
  {
    id: "replicant",
    name: "Replicante",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Ao ser atingido por ataque corpo a corpo, 1 PM causa 2d6 do mesmo tipo ao atacante e reduz o dano sofrido na mesma quantidade.",
  },
  {
    id: "resilient",
    name: "Resiliente",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "Resistência a atordoamento, paralisia e petrificação +5. 1 PM repete um teste de resistência contra uma dessas condições (uma vez por efeito).",
  },
  {
    id: "vortex",
    name: "Vórtice",
    appliesTo: "armor",
    sourcePage: 258,
    description:
      "1 PM cria um redemoinho que puxa uma criatura em alcance curto até um ponto adjacente (Fort CD For evita).",
  },
  {
    id: "muffler",
    name: "Abafador",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Se uma criatura falha em resistir a uma magia sua, a CD das habilidades dela diminui –2 por uma rodada.",
  },
  {
    id: "warlike",
    name: "Bélico",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Ao lançar magia de dano, você causa +1d10 de dano de essência.",
  },
  {
    id: "charitable",
    name: "Caridoso",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Ao lançar magia em um aliado gastando pelo menos 1 PM, você recebe 1 PM temporário para aprimoramentos da próxima magia da cena (não conta no limite de PM).",
  },
  {
    id: "shocking",
    name: "Chocante",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Magias de eletricidade causam um dado extra do mesmo tipo e deixam o alvo ofuscado por 1 rodada.",
  },
  {
    id: "merciful",
    name: "Clemente",
    appliesTo: "esoteric",
    sourcePage: 260,
    description: "Suas magias de cura curam um dado extra do mesmo tipo.",
  },
  {
    id: "restrained",
    name: "Contido",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Ao lançar magia de dano, +1 PM faz com que cause dano não letal.",
  },
  {
    id: "trickster",
    name: "Embusteiro",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Parece um item mundano. Você usa Magia Discreta; se já possui, o custo diminui –1 PM e você soma Carisma na CD do teste de Misticismo para perceber a magia.",
  },
  {
    id: "emergency",
    name: "Emergencial",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Empunhando-o, uma vez por rodada, quando você ou aliado em alcance curto sofre dano, 4 PM lançam uma magia de cura na vítima como reação (execução movimento, padrão ou completa).",
  },
  {
    id: "chained",
    name: "Encadeado",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Uma vez por cena, ao reduzir um inimigo a 0 PV com magia, causa metade do dano a outro inimigo no alcance original (mesmo teste de resistência, sem outros efeitos).",
  },
  {
    id: "sculptor",
    name: "Escultor",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magia de cone ou linha, 1 PM muda a área de cone para linha ou vice-versa (cone vira linha com o dobro do comprimento; linha vira cone com um terço).",
  },
  {
    id: "frugal",
    name: "Frugal",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magia com teste de resistência que afeta inimigos, você pode reduzir a CD em –2 e o custo em –2 PM.",
  },
  {
    id: "glacial",
    name: "Glacial",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Magias de frio causam um dado extra do mesmo tipo e deixam os alvos vulneráveis por 1 rodada.",
  },
  {
    id: "imperious",
    name: "Imperioso",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magias que exigem ações para comandar o efeito (Conjurar Monstro, Mão Poderosa de Talude), a ação do comando diminui em uma categoria (só um comando livre por rodada).",
  },
  {
    id: "relentless",
    name: "Implacável",
    appliesTo: "esoteric",
    sourcePage: 260,
    prerequisite: "outro encanto",
    description:
      "Ao lançar magia, +2 PM afetam um alvo sem linha de efeito (você deve vê-lo ou tê-lo visto no último turno, e ele deve estar no alcance).",
  },
  {
    id: "incriminating",
    name: "Incriminador",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Uma vez por cena, ao lançar magia, 3 PM criam ilusão de que outra criatura em alcance médio a lançou (Vontade CD da magia desacredita).",
  },
  {
    id: "flammable",
    name: "Inflamável",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Magias de fogo causam um dado extra do mesmo tipo e deixam o alvo em chamas (se já deixam, +1d6 nessa condição).",
  },
  {
    id: "inquisitor",
    name: "Inquisidor",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Magia divina contra criatura que não seja devota da divindade do símbolo: CD +1 (+2 com Devoto Fiel dessa divindade).",
  },
  {
    id: "insistent",
    name: "Insistente",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magias que causam dano por mais de uma rodada, efeitos que só valeriam ao lançar (como Arcano de Batalha) valem também na segunda rodada.",
  },
  {
    id: "khalmyrite",
    name: "Khalmyrita",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magia com efeito variável, você pode escolher a média da rolagem em vez de rolar. Não pode ser nímbico.",
  },
  {
    id: "majestic",
    name: "Majestoso",
    appliesTo: "esoteric",
    sourcePage: 260,
    prerequisite: "outro encanto",
    description:
      "A CD das suas magias arcanas aumenta em +1 (+2 com a habilidade Magias).",
  },
  {
    id: "nimbic",
    name: "Nímbico",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Em magia com efeito variável, você pode rolar de novo dados da rolagem original (limitado pelos PM atuais), perdendo 1 PM a cada resultado par nessas rolagens. Não pode ser khalmyrita.",
  },
  {
    id: "pulverizing",
    name: "Pulverizante",
    appliesTo: "esoteric",
    sourcePage: 260,
    prerequisite: "outro encanto",
    description:
      "Ao reduzir uma criatura a 0 PV com magia, 2 PM a desintegram (também o equipamento, exceto itens mágicos). Não pode ser contido.",
  },
  {
    id: "retaliator",
    name: "Retaliador",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Ao evitar dano de RD de um inimigo com uma magia, a CD da próxima magia de dano até o fim do próximo turno aumenta +1 para cada 10 pontos de dano evitado.",
  },
  {
    id: "leech",
    name: "Sanguessuga",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Se um ou mais inimigos falham na resistência contra sua magia, você recebe 10 PV temporários.",
  },
  {
    id: "treacherous",
    name: "Traiçoeiro",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Se sua magia hostil afetar um aliado, todas as criaturas afetadas (incluindo o aliado) sofrem –2 nos testes de resistência. O aliado não pode ter resistência ou imunidade ao efeito.",
  },
  {
    id: "executioner",
    name: "Verdugo",
    appliesTo: "esoteric",
    sourcePage: 260,
    description:
      "Na primeira vez em cada cena que você reduz um inimigo a 0 PV com magia, o dano das suas magias aumenta em +1 por dado até o fim da cena.",
  },
  {
    id: "cozy",
    name: "Aconchegante",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "Vestuário: o sono fica mais confortável (descanso melhora uma categoria).",
  },
  {
    id: "helper",
    name: "Ajudante",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "Ferramenta: o bônus em uma perícia que ela fornece aumenta em +2.",
  },
  {
    id: "authoritative",
    name: "Autoritário",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "Vestuário: +2 em Intimidação (cumulativo com outros bônus do item) e +2 na CD de seus efeitos de medo.",
  },
  {
    id: "compact",
    name: "Compacto",
    appliesTo: "accessory",
    sourcePage: 262,
    description: "O equipamento não ocupa espaços.",
  },
  {
    id: "immaculate",
    name: "Imaculado",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "Vestuário: sempre limpo e perfumado. +2 em Diplomacia (cumulativo) e +2 na CD de Aparência Inofensiva, Presença Aristocrática e efeitos similares.",
  },
  {
    id: "insinuating",
    name: "Insinuante",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "Vestuário: +2 em Enganação (cumulativo) e +2 na CD de seus efeitos mentais.",
  },
  {
    id: "swift",
    name: "Ligeiro",
    appliesTo: "accessory",
    sourcePage: 262,
    description: "O item pode ser vestido ou removido com uma ação livre.",
  },
  {
    id: "readiness",
    name: "Prontidão",
    appliesTo: "accessory",
    sourcePage: 262,
    description:
      "O item surge em suas mãos quando necessário: em alcance curto, você o empunha ou guarda como ação livre (e como parte de uma reação em que poderia usá-lo).",
  },
];

export const heroesOfArtonEnchantments: readonly Enchantment[] = Object.freeze(
  heroesEnchantments.map((enchantment) => ({
    source: SOURCE_HEROES_OF_ARTON,
    ...enchantment,
  })),
);
