import type { ItemEffects } from "@/features/character-sheet/lib/rules/data/items.ts";

// Efeitos dos novos itens gerais de Ameaças de Arton (pp. 396–398), em texto
// parafraseado. Só itens vestidos ou empunhados entram nos limites de uso.
// Os efeitos condicionais ficam no texto, pois dependem da situação de jogo.
export const threatsOfArtonItemEffects: Readonly<Record<string, ItemEffects>> =
  Object.freeze({
    // Alimentação
    algravia: {
      effect:
        "Bebida alcoólica: +1 em perícias baseadas em Carisma, cumulativo com outros itens. Doses extras no mesmo dia exigem teste de Fortitude (CD 15, +5 por dose anterior); na falha, enjoa e perde os bônus de alimentação até o fim do dia.",
    },
    "canceronte-banquet": {
      effect:
        "Concede 1d4+1 dados de auxílio (d4), que podem ser somados a testes de perícia. Com um cozinheiro de Mestre Cuca, os dados viram d6. Exige carne fresca de canceronte.",
    },
    "coc-au-triz": {
      effect:
        "Ao comer, escolha uma habilidade com custo em PM: o custo diminui em –1 PM.",
    },
    "serpent-stew": {
      effect:
        "Preparo é um teste estendido de Ofício (cozinheiro) CD 20, com 3 sucessos antes de 3 falhas. Se der certo, +1 em todos os testes de perícia; se falhar, os ingredientes se perdem e você é envenenado.",
    },
    "gorlogg-stew": {
      effect:
        "Na próxima noite de sono, a recuperação de PV e PM aumenta em +1 por nível.",
    },
    "monstrous-omelet": {
      effect:
        "+2 em rolagens de dano e –2 em testes de perícias baseadas em Sabedoria, cumulativo com outros itens. Com ovos de dragão, os valores passam a +5 e –5 (e uma dragoa furiosa pode aparecer).",
    },
    "kraken-sashimi": {
      effect:
        "+2 em Diplomacia, cumulativo com outros itens, e 5 PM temporários.",
    },

    // Animais (todos parceiros iniciantes)
    bulette: {
      effect:
        "Parceiro montaria iniciante; vendido na Grande Savana, no Deserto da Perdição e em Doherimm (em outros lugares, custa o dobro).",
    },
    capybara: {
      effect:
        "Parceiro montaria iniciante para personagens Pequenos e Minúsculos.",
    },
    "desert-steed": {
      effect: "Cavalo insetoide; parceiro montaria iniciante.",
    },
    dromedary: {
      effect:
        "Parceiro montaria iniciante, comum em regiões áridas ou montanhosas.",
    },
    elephant: {
      effect:
        "Parceiro montaria iniciante; grande demais para ambientes urbanos.",
    },
    hyena: {
      effect:
        "Parceiro especial perseguidor para treinados em Adestramento ou montaria para Pequenos e Minúsculos.",
    },
    lion: {
      effect: "Parceiro montaria iniciante.",
    },
    rhinoceros: {
      effect:
        "Parceiro montaria iniciante, de difícil domesticação e raramente à venda.",
    },
    "brown-bear": {
      effect: "Parceiro montaria iniciante, incomum.",
    },

    // Equipamento de aventura
    "voice-box": {
      effect:
        "Tem 1d4 cargas: ao usar uma habilidade de bardo ou nobre de alcance curto ou médio, gaste uma carga para aumentar o alcance em um passo. Não pode ser fabricada.",
    },
    "web-rope": {
      effect:
        "Corda de 10 m, mais resistente: arrebentá-la exige 5 pontos de dano de corte ou teste de Força (CD 28).",
    },
    "wisphago-tooth": {
      effect:
        "Vestido como amuleto: ao fazer um teste de resistência contra magia arcana, gaste o amuleto para rolar de novo com +2. Não pode ser fabricado.",
    },

    // Esotéricos
    "solar-ankh": {
      slot: "held",
      hands: 1,
      effect:
        "Também é uma arma leve simples corpo a corpo (1d6, crítico 19, corte). Suas magias com teste de resistência recebem: +2 PM, e quem falha na resistência não recupera PV por 1 rodada.",
    },
    "war-tome": {
      slot: "held",
      hands: 1,
      effect:
        "Ao lançar uma magia de evocação, recebe +1 PM para gastar em aprimoramentos.",
    },
    "rancor-tome": {
      slot: "held",
      hands: 1,
      effect:
        "Magias de dano recebem o aprimoramento +2 PM: causam +2d8+2 de dano de corte, impacto ou perfuração, à escolha.",
    },

    // Alquímicos: preparados
    "drogadora-balm": {
      effect: "Aplicar é uma ação completa e cura 4d6+4 PV.",
    },
    "smoke-bomb": {
      effect:
        "Em vez de dano, cria nuvem de fumaça de 6 m de raio até o fim da cena: camuflagem leve a até 1,5 m e camuflagem total a partir de 3 m.",
    },
    "chimeric-elixir": {
      effect:
        "Ação padrão: até o fim da cena, ganha mordida (1d6, crítico x2, perfuração) e, uma vez por rodada ao agredir, pode gastar 1 PM para um ataque extra com ela. Se já tem mordida, o dano sobe um passo.",
    },
    "elemental-ether": {
      effect:
        "Uma dose cobre uma arma corpo a corpo ou 20 munições (ação padrão): +1d4 de dano do tipo elemental até o fim da cena. Doses não se acumulam.",
    },
    "rotting-bait": {
      effect:
        "Arremessada em alcance médio (Ref CD Des evita), dura 1d6 rodadas e atrai mortos-vivos não inteligentes em alcance curto (Von CD Des evita), que ficam fascinados ao chegar ou atacam a criatura onde a isca está presa.",
    },
    "stone-tear": {
      effect:
        "Ação padrão, em criatura adjacente ou alcance curto: remove todos os efeitos de metamorfose (Ref CD Des evita).",
    },
    "whale-oil": {
      effect:
        "Ação padrão em uma arma ou pacote de munições: ignora as penalidades de combate submerso até o fim da cena.",
    },
    "beetle-oil": {
      effect:
        "Em lampiões dobra duração e iluminação. Como explosivo (alcance curto): criaturas a até 3 m sofrem 4d6 de fogo e ficam em chamas (Ref CD Des reduz o dano à metade e evita a condição).",
    },
    "blue-powder": {
      effect: "Inalar é uma ação completa e recupera 2d4 PM.",
    },

    // Alquímicos: catalisadores
    "mineral-corrosive": {
      effect:
        "Aumenta os dados de dano de magias de ácido em uma categoria (máximo d12).",
    },
    "extreme-ice": {
      effect:
        "Aumenta os dados de dano de magias de frio em uma categoria (máximo d12).",
    },
    "tongue-piece": {
      effect: "+1 na CD dos testes de Fortitude para resistir às suas magias.",
    },
    "crystallized-ray": {
      effect:
        "Aumenta os dados de dano de magias de eletricidade em uma categoria (máximo d12).",
    },

    // Alquímicos: venenos
    "mushroom-spores": {
      effect:
        "Inalação: vítima paralisada (lenta) por 1 rodada e depois imune a paralisia por este veneno na cena.",
    },
    "ancient-venom": {
      effect:
        "Contato: 3d12 PV por rodada durante 3 rodadas; ignora imunidade a venenos (perde 3d12 PV).",
    },
    "irritating-venom": {
      effect: "Contato: perde 1d6 PV; o efeito não pode ser resistido.",
    },
    "batrachian-venom": {
      effect:
        "Contato: perde 1d12 PV e fica enjoado por 1 rodada (perde 1d6 PV).",
    },

    // Vestuário
    "fierce-claw": {
      slot: "worn",
      effect:
        "Funciona como manopla (Tormenta20, p. 159) e seus benefícios também valem para garras ou armas naturais, como em Forma Selvagem.",
    },
    "mantor-cloak": {
      slot: "worn",
      effect:
        "Na escuridão completa fornece camuflagem total, mesmo contra criaturas que enxergam no escuro.",
    },
    "heavy-hooded-cloak": {
      slot: "worn",
      effect:
        "Imunidade à condição ofuscado e, mesmo de dia, você não é considerado sob luz solar ou semelhante.",
    },
    sombrero: {
      slot: "worn",
      effect: "Resistência a efeitos de sentidos +2.",
    },
    "selako-garb": {
      slot: "worn",
      effect: "+2 em Atletismo para nadar e +3 m no deslocamento de natação.",
    },
  });
