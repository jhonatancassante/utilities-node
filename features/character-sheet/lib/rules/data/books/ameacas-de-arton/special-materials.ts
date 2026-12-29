import type { SpecialMaterial } from "@/features/character-sheet/lib/rules/data/special-materials.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Novos materiais especiais (pp. 399–401 e Tabela 3-4). Os materiais que o
// livro não lista na tabela de preços são raros e não são vendidos: ficam com
// acréscimo zero e `rare: true` (o preço é a critério do mestre).
const noPrice = Object.freeze({
  weapon: 0,
  lightArmor: 0,
  heavyArmor: 0,
  shield: 0,
  esoteric: 0,
});

export const threatsOfArtonSpecialMaterials: readonly SpecialMaterial[] =
  Object.freeze([
    {
      id: "monster-shell",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 399,
      name: "Casco de Monstro",
      additionalPrice: {
        weapon: 750,
        lightArmor: 750,
        heavyArmor: 6000,
        shield: 750,
        esoteric: 6000,
      },
      effect: {
        any: "Itens mundanos de casco sofrem 1 ponto de dano a mais por dado de dano de impacto.",
        weapon:
          "Conta como arma primitiva para Armamento da Natureza e semelhantes.",
        armor:
          "Reduz a penalidade de armadura em 1; armaduras pesadas permitem aplicar 1 ponto de Destreza na Defesa.",
        esoteric:
          "Ao lançar uma magia, recebe redução de dano 5 contra o próximo dano até sua próxima rodada.",
      },
    },
    {
      id: "kaiju-carapace",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 399,
      name: "Couraça de Kaiju",
      rare: true,
      additionalPrice: noPrice,
      effect: {
        any: "Material raríssimo, obtido apenas de um kaiju abatido; nunca é vendido.",
        weapon:
          "Exige uma peça. O dano aumenta um passo; ao atacar alvo que reduz o dano do ataque (como Durão), gaste 2 PM para ignorar o efeito (não vale para RD).",
        armor:
          "Armadura leve e escudo (uma peça): RD 10/mágico. Armadura pesada (três peças): RD 20/mágico.",
        esoteric:
          "Exige uma peça. Ao lançar magia de dano, gaste 2 PM para ignorar efeitos dos alvos que reduzem o dano (como Durão ou Evasão, exceto RD e o efeito de passar na resistência).",
      },
    },
    {
      id: "bulette-hide",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 399,
      name: "Couro de Bulette",
      rare: true,
      additionalPrice: {
        weapon: null,
        lightArmor: 0,
        heavyArmor: 0,
        shield: null,
        esoteric: 0,
      },
      effect: {
        any: "Raramente vendido: perde as propriedades se não for curtido logo após a extração.",
        armor:
          "Armadura leve (uma peça): deslocamento de escavação igual à metade do normal e redução de ácido 5. Armadura pesada (três peças): redução de ácido 10.",
        esoteric:
          "Exige uma peça. Ao lançar magia de ácido de dano, pode rolar de novo resultados 1 nas rolagens de dano.",
      },
    },
    {
      id: "sun-crystal",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 400,
      name: "Cristal de Sol",
      rare: true,
      additionalPrice: noPrice,
      effect: {
        any: "Perde as propriedades em algumas semanas sem uso; difícil de encontrar à venda.",
        weapon:
          "Exige uma peça; só para armas de corte ou perfuração. Causa +2 de dano de fogo.",
        armor:
          "Armadura e escudo (uma peça): em testes de resistência contra frio, role dois dados e use o melhor.",
        esoteric:
          "Exige uma peça. Ao lançar magia de fogo, gaste 1 PM: quem falha na resistência fica em chamas (se já ficaria, o dano das chamas aumenta em +1d6 cumulativo).",
      },
    },
    {
      id: "lanajuste",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 400,
      name: "Lanajuste",
      additionalPrice: {
        weapon: 600,
        lightArmor: 1500,
        heavyArmor: 3000,
        shield: 1500,
        esoteric: 3000,
      },
      effect: {
        weapon:
          "Ignora penalidades de combate submerso e pode ser usada por devotos do Oceano sem violar suas restrições. Uma espada de coral (cimitarra de lanajuste da Irmandade dos Pescadores) também deixa a vítima sangrando em acerto crítico e custa +T$ 1.800 pelo material (em vez de T$ 600).",
        armor:
          "Redução de corte: armaduras leves e escudos 5; armaduras pesadas 10.",
        esoteric:
          "Ao lançar magia de dano de corte, pode rolar de novo resultados 1 nas rolagens de dano.",
      },
    },
    {
      id: "kraken-quill",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 400,
      name: "Pena de Kraken",
      rare: true,
      additionalPrice: noPrice,
      effect: {
        any: "Extremamente afiada e quebradiça no estado bruto; raramente encontrada à venda.",
        weapon:
          "Exige uma peça. Em acerto crítico, o dano aumenta dois passos (antes de multiplicar).",
        armor:
          "Armadura leve e escudo (uma peça): quando uma criatura erra um ataque corpo a corpo contra você, ela perde 5 PV. Armadura pesada (três peças): 10 PV.",
        esoteric:
          "Exige uma peça. Se o item dá algum bônus numérico, ele aumenta em +1.",
      },
    },
    {
      id: "silver",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 400,
      name: "Prata",
      additionalPrice: {
        weapon: 600,
        lightArmor: 1500,
        heavyArmor: 3000,
        shield: 1500,
        esoteric: 400,
      },
      effect: {
        any: "Serve de revestimento: pode ser combinada com um segundo material especial (cada um conta como uma melhoria).",
        weapon:
          "+2 de dano em espíritos e mortos-vivos e conta como mágica contra eles.",
        armor:
          "Redução de dano causado por espíritos e mortos-vivos: armaduras leves e escudos RD 5; armaduras pesadas RD 10.",
        esoteric: "Suas magias causam +2 de dano em espíritos e mortos-vivos.",
      },
    },
    {
      id: "razza-chitin",
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: 401,
      name: "Quitina Razza",
      rare: true,
      additionalPrice: noPrice,
      effect: {
        any: "Obtida apenas ao abater um razza'kham; raramente é vendida.",
        weapon:
          "Exige uma peça. Ao rolar o resultado máximo em um dado do dano básico da arma, role um dado extra (repetindo a cada máximo).",
        armor:
          "Armadura leve e escudo (uma peça): +2 em Percepção e +1 no bônus na Defesa. Armadura pesada (três peças): +5 em Percepção e +2 na Defesa.",
        esoteric:
          "Exige uma peça. Ao rolar o resultado máximo em um dado do dano básico da magia (sem contar aprimoramentos), role um dado extra, repetindo a cada máximo.",
      },
    },
  ]);
