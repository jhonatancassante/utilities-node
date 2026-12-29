import type { ItemEffects } from "@/features/character-sheet/lib/rules/data/items.ts";

// Efeitos dos equipamentos religiosos de Deuses de Arton (pp. 48–55), em texto
// parafraseado. Só itens vestidos ou empunhados entram nos limites de uso; os
// efeitos condicionais (devoção, situação, ação) ficam no texto.
//
// - `requiresClassIds`: o bônus numérico só vale para quem tem uma das classes.
const DIVINE_CLASSES = ["cleric", "druid", "paladin", "friar"];

export const godsOfArtonItemEffects: Readonly<Record<string, ItemEffects>> =
  Object.freeze({
    // Equipamento de aventura
    "concentrated-holy-water": {
      effect:
        "Funciona como água benta, mas causa 4d10 de dano. É feita com o aprimoramento de Abençoar Alimentos, e o componente material custa T$ 30.",
    },
    "khalmyr-amulet": {
      effect:
        "Ao fazer um teste de perícia, você pode fazer um teste de Sabedoria (CD 10); se passar, escolhe 10 no teste de perícia. Perde os poderes após o uso.",
    },
    "nimb-amulet": {
      effect:
        "Ao fazer um teste de perícia, você pode fazer um teste de Inteligência (CD 10); se falhar nele, rola o teste de perícia de novo e usa o melhor resultado. Perde os poderes após o uso.",
    },
    dreamcatcher: {
      effect: "+2 em testes de resistência enquanto você dorme.",
    },
    aspergillum: {
      effect:
        "Gasta uma ação padrão para dispersar uma dose de água benta (normal ou concentrada) em um cone de 4,5m, com +2 na CD. Guarda até 3 doses; carregá-lo é uma ação completa.",
    },
    "shepherd-staff": {
      effect:
        "Ao rezar uma Missa com o cajado, cada participante recebe 5 PV e 1 PM temporários (cumulativos com a missa).",
    },
    "consecrated-chalice": {
      effect:
        "Devoto da divindade do cálice que bebe ou aplica uma poção com ele aumenta o efeito da poção em +1 dado do mesmo tipo (exige uma ação de movimento para verter a poção). O mestre pode negar o efeito a devotos de deuses inimigos.",
    },
    "supplicant-necklace": {
      slot: "worn",
      effect:
        "Tem 10 contas. Vestindo o colar do deus de que é devoto, uma vez por dia você gasta uma ação de movimento e uma conta para recuperar 1 PM; sem contas, o colar perde o efeito.",
    },
    "religious-emblem": {
      effect:
        "Funciona só com devotos do deus do emblema. Gaste uma ação de movimento e 1 PM para ter os benefícios de ser treinado em Religião nesse tipo de teste até o fim da cena.",
    },
    ferula: {
      slot: "held",
      hands: 1,
      effect:
        "Aumenta em +1d6 o efeito de Canalizar Energia. Pode ser usada como arma, com as estatísticas de uma maça.",
    },
    "aphorism-pamphlet": {
      effect:
        "Específico de um deus e só funciona com seus devotos. Debilitado, enjoado, exausto, fatigado, fraco ou vulnerável: gaste uma ação completa e 1 PM para remover uma dessas condições.",
    },
    patua: {
      slot: "worn",
      effect:
        "Com uma devoção, você recebe redução de dano 2/mundano e resistência a magia +1.",
    },
    "sacred-text": {
      effect:
        "Específico de um deus e só funciona com seus devotos. Abalado, alquebrado, apavorado, esmorecido ou frustrado: gaste uma ação completa e 1 PM para remover uma dessas condições.",
    },

    // Ferramentas
    "crusader-trumpet": {
      slot: "held",
      hands: 1,
      effect:
        "Empunhada ao usar um poder concedido ou magia divina que convoca capangas, reduz o custo em –1 PM e dá +2 nas rolagens de dano dos capangas. Conta como instrumento musical.",
    },

    // Vestuário
    "ecclesiastical-ring": {
      slot: "worn",
      skillBonuses: { diplomacy: 1, intimidation: 1 },
      requiresClassIds: ["cleric", "friar"],
      effect: "+1 em Diplomacia e Intimidação, apenas para clérigos e frades.",
    },
    "primal-predator-carcass": {
      slot: "worn",
      effect:
        "Ao assumir a forma de uma criatura selvagem (Forma Selvagem, Metamorfose), o bônus na Defesa da forma aumenta em +1.",
    },
    "primal-predator-claws": {
      slot: "worn",
      effect:
        "Ao assumir a forma de uma criatura selvagem, você recebe +1 nas rolagens de dano com armas naturais.",
    },
    "monastic-habit": {
      slot: "worn",
      effect:
        "+2 em Vontade contra efeitos mentais e +2 na CD da magia Tranquilidade; impõe –2 em perícias de Carisma contra ricos, nobres ou arrogantes.",
    },
    "priestly-habit": {
      slot: "worn",
      effect:
        "+2 em perícias baseadas em Carisma contra devotos da mesma divindade.",
    },
    "high-priest-mantle": {
      slot: "worn",
      effect:
        "Com o poder Autoridade Eclesiástica, +1 PM por patamar acima de iniciante (após um dia de uso).",
    },
    "primal-predator-feathers": {
      slot: "worn",
      effect:
        "Na forma de uma criatura selvagem, você recebe +2 em Atletismo e +3m de deslocamento.",
    },
    "navel-piercing": {
      slot: "worn",
      effect:
        "+1 na CD de suas habilidades que causam enfeitiçado, fascinado ou pasmo, só sem armadura ou com armadura sensual (Heróis de Arton).",
    },
    sandals: {
      slot: "worn",
      manaBonus: { amount: 1, classIds: DIVINE_CLASSES },
      effect:
        "–2 em testes para resistir a clima e evitar queda; +1 PM, apenas para conjuradores divinos.",
    },
    tonsure: {
      slot: "worn",
      skillBonuses: { intimidation: -5 },
      effect:
        "–5 em Intimidação, mas permite usar Aparência Inofensiva (se já a tem, vale contra as duas primeiras criaturas inteligentes que o atacarem na cena). Conta como item vestido, mas não ocupa espaço.",
    },
    "virtuous-tunic": {
      slot: "worn",
      effect:
        "Conta como uma Virtude Paladinesca para os PM adicionais desses poderes (após um dia de uso).",
    },

    // Esotéricos
    "solar-sharpener": {
      slot: "held",
      hands: 1,
      effect:
        "Ao lançar uma magia que alveja uma arma e dá dados de dano adicionais, o dano adicional pode virar dano de luz.",
    },
    "retribution-crosier": {
      slot: "held",
      hands: 1,
      effect:
        "Ao gastar ao menos 1 PM em uma magia de cura de luz, role 1d4: com 4, a magia também recupera 1 PM de cada criatura curada.",
    },
    "prayer-beads": {
      slot: "held",
      hands: 1,
      effect: "Aumenta em +1 o limite de PM das magias divinas.",
    },
    stole: {
      slot: "worn",
      effect:
        "Ligada a uma magia divina específica: +2 na CD para resistir a essa magia. Diferente dos demais esotéricos, é vestida.",
    },
    "purifying-flask": {
      slot: "held",
      hands: 1,
      effect:
        "10 doses. Ao lançar magia com criatura como alvo, gaste doses (limitadas pela Sabedoria): cada uma faz o alvo recuperar 1d4 PV. Recarregar: ação completa e 2 doses de água benta. Só para devotos de deuses de energia positiva.",
    },
    "sharpened-medallion": {
      slot: "held",
      hands: 1,
      effect:
        "Magia que dá bônus em testes de ataque também dá +1 na margem de ameaça desses ataques.",
    },
    "sanctified-monstrance": {
      slot: "held",
      hands: 1,
      effect:
        "Escolha uma magia que você lança: o custo diminui em –1 PM (cumulativo), só se lançada em devotos do seu deus.",
    },
    "soul-net": {
      slot: "held",
      hands: 1,
      effect:
        "Só para devotos de deuses de energia negativa. Em magia divina de trevas, cada resultado máximo nos dados de dano dá 1 PV temporário cumulativo.",
    },
    "anointed-censer": {
      slot: "held",
      hands: 1,
      effect: "Aumenta em +1,5m a área das suas magias.",
    },

    // Alquímicos
    "redeeming-grenade": {
      effect:
        "Empunhada, ação padrão para arremessar em ponto de alcance curto: criaturas a até 3m recuperam 6d4 PV por luz. Só devotos de deuses de energia positiva a fabricam.",
    },
    "holy-hand-grenade": {
      effect:
        "Ação de movimento para acender e ação padrão para arremessar (alcance curto): mortos-vivos e abissais a até 3m sofrem 6d12 de dano de luz (Reflexos CD Sab reduz à metade). Só devotos de deuses de energia positiva a fabricam.",
    },
    incense: {
      effect:
        "Gasto em uma Missa, cada participante recebe 2 PM temporários (cumulativos com a missa).",
    },
    lucidilic: {
      effect:
        "Beber é ação padrão. Ao beber e no início de cada turno, role um dado: ímpar, perde 1 PM; par, ação de movimento adicional (a cada três pares seguidos, a ação pode ser padrão). Dura até o fim da cena ou até ficar sem PM.",
    },
    honeycomb: {
      effect:
        "Ao lançar magia divina, remove uma condição de cansaço de uma das criaturas afetadas. Pode-se empunhar vários na mesma mão para criaturas diferentes.",
    },
    "consecrated-ribbon": {
      effect:
        "Amarrado ao pulso (não conta como item vestido). Ao lançar magia divina, pode ser gasto para dar +1 PM para um aprimoramento.",
    },
    "orlyn-flower": {
      effect:
        "Em magia de cura que afeta uma criatura, uma segunda criatura no alcance recupera metade do efeito.",
    },
    sequin: {
      effect: "Reduz em –1 PM o custo de magias de ilusão.",
    },
    "light-vial": {
      effect: "+2 na CD de magias de luz.",
    },
    "angel-feather": {
      effect:
        "Os alvos de uma magia divina lançada com a pena recuperam 1d8 PV além dos efeitos da magia.",
    },
    "shadow-stone": {
      effect: "Reduz em –1 PM o custo de magias de trevas.",
    },
    "ecclesiastical-candle": {
      effect:
        "Em magia divina sustentada, ela não conta no limite de magias sustentadas (só uma adicional por vez); a vela se consome e deve ficar empunhada.",
    },

    // Alimentação (pratos especiais: só devotos do deus indicado os preparam)
    "night-embrace": {
      effect:
        "Tenebra. Até o fim do dia, usa Carícia Sombria uma vez; se já a tem, causa 4d6 (em vez de 2d6). Mortos-vivos também podem receber o benefício.",
    },
    "entrails-roast": {
      effect:
        "Megalokk. Pode ser feito com Sobrevivência. Até o fim do dia, +1 em dano corpo a corpo por uma cena.",
    },
    "blessing-of-the-seas": {
      effect:
        "Oceano. Até o fim do dia, por uma cena ganha deslocamento de natação igual ao seu (se já tem, +3m).",
    },
    "jade-dumpling": {
      effect:
        "Lin-Wu. Até o fim do dia, usa Kiai Divino uma vez; se já o possui, usa uma vez sem pagar PM.",
    },
    "wisdom-bombs": {
      effect:
        "Tanna-Toh. Uma vez até o fim do dia, ao fazer um teste de perícia, recebe os benefícios de ser treinado nela.",
    },
    "lena-broth": {
      effect: "Lena. Ao receber cura mágica de luz, recupera +2 PV.",
    },
    "blood-courage": {
      effect:
        "Arsenal. Uma vez até o fim do dia, ao fazer a ação agredir, executa um ataque extra.",
    },
    "magical-delight": {
      effect:
        "Wynna. Escolha uma magia de 1º círculo: até o fim do dia, lança-a uma vez, sem aprimoramentos, por 2 PM (atributo-chave Sabedoria).",
    },
    "nimb-freshness": {
      effect:
        "Nimb. Escolha um deus aleatoriamente e receba o benefício do prato dele (se sair Nimb, role de novo duas vezes).",
    },
    "desert-jewel": {
      effect:
        "Azgher. Uma vez até o fim do dia, arma corpo a corpo de corte se cobre de chamas: +1d6 de fogo (+2d6 contra mortos-vivos), até acertar três ataques ou o fim da cena.",
    },
    "khalmyr-righteous": {
      effect:
        "Khalmyr. Até o fim do dia, ao fazer um teste de perícia, pode escolher 10 nele.",
    },
    "virtuous-righteous": {
      effect:
        "Sszzaas. Uma vez no dia, quando um inimigo em alcance curto usa uma habilidade, você é afetado por ela como aliado dele (se aplicável).",
    },
    "peace-delicacy": {
      effect:
        "Marah. Uma vez no dia, quando uma criatura em alcance curto ataca, ela rola dois dados e usa o pior.",
    },
    "dragon-gold": {
      effect:
        "Kallyadranoch. Uma vez até o fim do dia, +1 em testes de ataque por uma cena.",
    },
    "fox-eggs": {
      effect:
        "Hyninn. Uma vez no dia, rola de novo um teste de Enganação ou Ladinagem recém-feito.",
    },
    "thwor-bread": {
      effect:
        "Thwor. Uma vez até o fim do dia, rola de novo um teste de Fortitude ou de perícia baseada em Força.",
    },
    "earth-gift": {
      effect:
        "Allihanna. Pode ser feito com Sobrevivência. Uma vez até o fim do dia, rola de novo um teste de Adestramento ou Sobrevivência.",
    },
    "gentle-rebirth": {
      effect:
        "Thyatis. A primeira vez no dia em que seus PV chegariam a 0 ou menos por dano, eles ficam em 1.",
    },
    "crimson-souffle": {
      effect:
        "Aharadak. No início de cada cena de ação, role 1d6: ímpar, fica fascinado na primeira rodada; par, recebe +5 em um teste de perícia à escolha feito até o fim do próximo turno.",
    },
    "valkaria-treasure": {
      effect:
        "Valkaria. Uma vez no dia, +5 em um teste de resistência contra efeitos de movimento.",
    },

    // Serviços
    wedding: {
      effect:
        "Os cônjuges ganham uma reserva conjunta de 3 PM, usável só em alcance curto um do outro; qualquer um pode recuperá-los (inclusive com descanso). Algumas religiões (como a de Marah) permitem poligamia.",
    },
    "religious-ceremony": {
      effect:
        "Assistir em templo da divindade de que é devoto dá +1 em Religião e Vontade e +2 PM até o fim da aventura.",
    },
    sacrament: {
      effect:
        "Só para devotos, em templo do seu deus. Escolha uma magia divina de 1º círculo: até o fim da aventura, lança-a uma vez, sem aprimoramentos, por 2 PM (atributo-chave Sabedoria).",
    },
  });
