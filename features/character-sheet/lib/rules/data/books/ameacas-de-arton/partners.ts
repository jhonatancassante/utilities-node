// Parceiros e montarias de Ameaças de Arton.
// Cada nível é cumulativo em relação ao anterior; `effects` traz só o que muda
// números da ficha (Defesa, testes de resistência e perícias). O restante fica
// descritivo em `levels`.
import type {
  Partner,
  PartnerEntry,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

export const threatsPartners: Partner[] = (
  [
    {
      id: "besta-de-carga",
      name: "Besta de carga",
      kind: "type",
      description:
        "Uma criatura capaz de carregar peso, como um boi, burro ou mula.",
      sourcePage: 416,
      levels: {
        beginner: "Pode carregar 10 espaços de itens.",
        veteran: "Pode carregar 15 espaços.",
        master: "Pode carregar 20 espaços de itens.",
      },
    },
    {
      id: "sapo-atroz",
      name: "Sapo atroz",
      kind: "mount",
      size: "Grande",
      sourcePage: 36,
      levels: {
        beginner:
          "Deslocamento 9m (normal e de natação) e recebe ação de movimento extra (só deslocamento) e +5 em testes de Atletismo para saltar.",
        veteran: "Recebe +2 em testes para derrubar e desarmar.",
        master:
          "Muda o bônus de Atletismo para +10 e, 1×/rodada, pode gastar 1 PM para fazer uma manobra desarmar ou derrubar contra um alvo a até 3m.",
      },
    },
    {
      id: "dragao-jovem",
      name: "Dragão jovem",
      kind: "mount",
      size: "Grande",
      sourcePage: 67,
      levels: {
        beginner:
          "Deslocamento 12m (normal e de voo) e, 1×/rodada, pode gastar 1 PM para causar 2d6 pontos de dano da energia do dragão em uma criatura em alcance médio.",
        veteran:
          "Recebe também ação de movimento extra (só deslocamento) e pode gastar 2 PM para causar 4d6 pontos de dano.",
        master:
          "Deslocamento 18m e pode gastar 5 PM e uma ação de movimento para usar a habilidade Sopro (de acordo com o dragão jovem).",
      },
    },
    {
      id: "bulette",
      name: "Bulette",
      kind: "mount",
      size: "Grande",
      sourcePage: 103,
      levels: {
        beginner:
          "Deslocamento 9m (escavação 6m) e, 1×/rodada, recebe +1d6 em 1 rolagem de dano corpo a corpo.",
        veteran: "O bônus em rolagens de dano muda para +1d10.",
        master:
          "O deslocamento de escavação muda para 12m e o bônus em rolagens de dano muda para +2d8.",
      },
    },
    {
      id: "hiena",
      name: "Hiena",
      kind: "special",
      baseType: "perseguidor",
      sourcePage: 120,
      levels: {
        beginner: "+2 em Furtividade e Sobrevivência.",
        veteran:
          "Pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.",
        master: "Pode usar Sentidos Aguçados.",
      },
      effects: {
        beginner: {
          skills: {
            stealth: 2,
            survival: 2,
          },
        },
        veteran: {
          skills: {
            stealth: 2,
            survival: 2,
          },
        },
        master: {
          skills: {
            stealth: 2,
            survival: 2,
          },
        },
      },
    },
    {
      id: "hienodonte",
      name: "Hienodonte",
      kind: "mount",
      size: "Grande",
      sourcePage: 120,
      levels: {
        beginner:
          "Deslocamento 12m e recebe ação de movimento extra (só deslocamento).",
        veteran:
          "Pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.",
        master:
          "Quando acerta um ataque corpo a corpo, pode fazer a manobra derrubar como uma ação livre.",
      },
    },
    {
      id: "corcel-de-kally",
      name: "Corcel de Kally",
      kind: "mount",
      size: "Grande",
      sourcePage: 148,
      levels: {
        beginner:
          "Deslocamento 12m e, 1×/rodada, recebe +1d6 em 1 rolagem de dano corpo a corpo.",
        veteran:
          "O bônus na rolagem de dano muda para +1d8 e deslocamento 12m (normal e de voo).",
        master:
          "Deslocamento normal e de voo muda para 18m e, 1×/rodada, pode gastar 2 PM para causar 3d8 pontos de dano de fogo em todas as criaturas em um cone de 6m (Ref CD Car reduz à metade).",
      },
    },
    {
      id: "ko-kabuto",
      name: "Ko-kabuto",
      kind: "special",
      baseType: "guardiao",
      sourcePage: 155,
      levels: {
        beginner: "Recebe visão na penumbra e +1 na Defesa.",
        veteran: "1×/rodada, recebe +1d8 em 1 rolagem de dano corpo a corpo.",
        master:
          "O bônus na Defesa muda para +2 e o bônus em rolagens de dano muda para +1d10.",
      },
      effects: {
        beginner: {
          defense: 1,
        },
        veteran: {
          defense: 1,
        },
        master: {
          defense: 2,
        },
      },
    },
    {
      id: "dai-kabuto",
      name: "Dai-kabuto",
      kind: "mount",
      size: "Grande",
      sourcePage: 155,
      levels: {
        beginner:
          "Deslocamento 9m e recebe +2 em testes de agarrar e derrubar e ação de movimento extra (só deslocamento).",
        veteran: "Recebe deslocamento de voo 6m.",
        master:
          "O bônus em agarrar se aplica a todas as manobras e recebe +2 na Defesa.",
      },
      effects: {
        master: {
          defense: 2,
        },
      },
    },
    {
      id: "cao-de-kally",
      name: "Cão de Kally",
      kind: "special",
      baseType: "fortao",
      sourcePage: 179,
      levels: {
        beginner:
          "1×/rodada, uma de suas rolagens de dano corpo a corpo causa +1d6 pontos de dano de fogo.",
        veteran: "Muda para +2d6.",
        master:
          "Além do normal, 1×/rodada, pode gastar 2 PM para causar 4d6 pontos de dano de fogo em um cone de 6m.",
      },
    },
    {
      id: "kobold",
      name: "Kobold",
      kind: "special",
      baseType: "combatente",
      sourcePage: 181,
      levels: {
        beginner:
          "Recebe +1 em testes de ataque e rolagens de dano contra inimigos que esteja flanqueando (para um total de +3 de ataque).",
        veteran: "Os bônus acima aumentam para +2.",
        master: "Pode flanquear mesmo criaturas que não podem ser flanqueadas.",
      },
    },
    {
      id: "bogum",
      name: "Bogum",
      kind: "special",
      requirement: {
        classId: "druid",
      },
      requirementText: "Exclusivo de druidas.",
      sourcePage: 190,
      levels: {
        beginner:
          "Você forma um elo mental com o bogum (semelhante ao de um arcanista com seu familiar) e recebe +2 em Percepção e Sobrevivência.",
        veteran: "1×/rodada, recebe +1d6 de ácido em uma rolagem de dano.",
        master:
          "O bogum fornece também o benefício de um dedo de ente (veja Bogum Tormenta20, p. 160).",
      },
      effects: {
        beginner: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        veteran: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        master: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
      },
    },
    {
      id: "escudeiro",
      name: "Escudeiro",
      kind: "special",
      baseType: "fortao",
      sourcePage: 191,
      levels: {
        beginner:
          "Pode empunhar o escudeiro como lança e escudo pesado na mesma mão: ataca com a lança sem perder o bônus de Defesa do escudo, mas não ataca com lança e escudo na mesma rodada.",
        veteran:
          "Recebe uma melhoria de arma ou de escudo (exceto material especial).",
        master:
          "Recebe uma segunda melhoria de arma ou de escudo (exceto material especial).",
      },
    },
    {
      id: "fofo",
      name: "Fofo",
      kind: "special",
      baseType: "guardiao",
      sourcePage: 192,
      levels: {
        beginner: "Recebe redução de dano 1.",
        veteran:
          "A RD aumenta para 2 e pode vestir um item que ocupe 1 espaço ou menos sem contar em seu limite de itens vestidos.",
        master: "A RD aumenta para 3.",
      },
    },
    {
      id: "gamba",
      name: "Gambá",
      kind: "special",
      baseType: "vigilante",
      sourcePage: 192,
      levels: {
        beginner: "Recebe +2 em Iniciativa e Percepção.",
        veteran:
          "Pode gastar uma ação de movimento e 1 PM para deixar uma criatura em alcance curto enjoada por 1d4 rodadas (Fort CD Sab evita).",
        master: "Os bônus em perícias aumentam para +5.",
      },
      effects: {
        beginner: {
          skills: {
            initiative: 2,
            perception: 2,
          },
        },
        veteran: {
          skills: {
            initiative: 2,
            perception: 2,
          },
        },
        master: {
          skills: {
            initiative: 5,
            perception: 5,
          },
        },
      },
    },
    {
      id: "homunculo",
      name: "Homúnculo",
      kind: "special",
      baseType: "ajudante",
      sourcePage: 193,
      levels: {
        beginner: "Seus venenos causam a perda de +1 PV por dado.",
        veteran:
          "1×/rodada, quando faz um ataque, pode gastar 1 PM. Se acertar o ataque, causa a perda de 1d12 PV por veneno.",
        master: "A perda de PV aumenta para +2 por dado.",
      },
    },
    {
      id: "killbone",
      name: "Kill’bone",
      kind: "special",
      baseType: "perseguidor",
      sourcePage: 194,
      levels: {
        beginner:
          "Recebe faro e, 1×/rodada, +1d6 em 1 rolagem de dano corpo a corpo (o dano extra é dobrado contra finntroll e trolls).",
        veteran:
          "O bônus em rolagens de dano muda para +1d8 e recebe +2 em testes de perícia contra finntroll e trolls.",
        master:
          "O bônus em rolagens de dano muda para +1d10 e você não pode ser flanqueado.",
      },
    },
    {
      id: "tentacute",
      name: "Tentacute",
      kind: "special",
      baseType: "vigilante",
      sourcePage: 195,
      levels: {
        beginner:
          "Recebe +2 em Percepção e, quando faz um teste de Ladinagem para punga, pode rolar dois dados e usar o melhor resultado.",
        veteran:
          "1×/rodada, pode gastar uma ação de movimento e 1 PM para fazer um teste de Ladinagem para punga contra um alvo em alcance curto que possa ser alcançado pelo tentacute.",
        master:
          "O bônus em Percepção se torna +4 e o alcance da punga muda para médio.",
      },
      effects: {
        beginner: {
          skills: {
            perception: 2,
          },
        },
        veteran: {
          skills: {
            perception: 2,
          },
        },
        master: {
          skills: {
            perception: 4,
          },
        },
      },
    },
    {
      id: "verilemur",
      name: "Verilêmur",
      kind: "special",
      baseType: "vigilante",
      requirement: {
        deity: "khalmyr",
      },
      requirementText: "Apenas devotos de Khalmyr.",
      sourcePage: 197,
      levels: {
        beginner:
          "Pode lançar a magia Círculo da Justiça (atributo-chave Sabedoria); se aprender essa magia, seu custo diminui em –1 PM.",
        veteran:
          "Quando falha em um teste de resistência contra uma magia, pode gastar 2 PM para rolar novamente esse teste (apenas uma vez por teste).",
        master:
          "A CD para resistir à sua magia Círculo da Justiça aumenta em +5.",
      },
    },
    {
      id: "malafex",
      name: "Malafex",
      kind: "special",
      baseType: "ajudante",
      requirement: {
        deity: "nimb",
      },
      requirementText: "Apenas devotos de Nimb.",
      sourcePage: 197,
      levels: {
        beginner:
          "Pode usar Sorte dos Loucos. Se já tiver esse poder, a perda de PM é reduzida para 1d4.",
        veteran:
          "Pode usar Sorte dos Loucos em aliados voluntários em alcance curto (caso falhe, o aliado perde os PM).",
        master:
          "Quando um inimigo em alcance curto faz um teste, pode gastar 2 PM para forçá-lo a rolar novamente o dado.",
      },
    },
    {
      id: "asa-assassina",
      name: "Asa-assassina",
      kind: "special",
      baseType: "assassino",
      sourcePage: 199,
      levels: {
        beginner:
          "1×/rodada, quando causa dano com um ataque, pode deixar a vítima sangrando.",
        veteran: "A perda de PV pelo sangramento aumenta para 1d8.",
        master: "A perda de PV aumenta para 2d8.",
      },
    },
    {
      id: "cocatriz",
      name: "Cocatriz",
      kind: "special",
      baseType: "adepto",
      sourcePage: 199,
      levels: {
        beginner:
          "Suas habilidades mágicas que causam condições de movimento têm o custo reduzido em –1 PM.",
        veteran: "A CD para resistir a essas habilidades aumenta em +2.",
        master: "A redução de custo se torna cumulativa com outras reduções.",
      },
    },
    {
      id: "cocatriz-real",
      name: "Cocatriz-real",
      kind: "mount",
      size: "Grande",
      sourcePage: 200,
      levels: {
        beginner: "Deslocamento 12m e você ignora terreno difícil.",
        veteran:
          "1×/rodada, quando acerta um ataque corpo a corpo, pode fazer com que a vítima fique lenta (Fort CD For evita).",
        master:
          "Deslocamento 12m (normal e de voo). Entretanto, quando voa, você deve terminar seu movimento sobre o chão ou outra superfície firme.",
      },
    },
    {
      id: "baleote",
      name: "Baleote",
      kind: "mount",
      size: "Grande",
      sourcePage: 211,
      levels: {
        beginner:
          "Pode gastar 1 PM para causar 2d6 pontos de dano de eletricidade em uma linha de 9m (um baleote iniciante é muito jovem para ser usado como montaria).",
        veteran:
          "Pode ser usado como montaria, mudando deslocamento para 9m (voo 12m).",
        master:
          "Deslocamento de voo muda para 15m e você também pode gastar 4 PM para causar 6d6 pontos de dano de eletricidade em uma linha de 9m.",
      },
    },
    {
      id: "capivara",
      name: "Capivara",
      kind: "mount",
      size: "Médio",
      sourcePage: 211,
      levels: {
        beginner:
          "Deslocamento 9m (natação 12m) e recebe ação de movimento extra (só deslocamento).",
        veteran:
          "Pode usar Aparência Inofensiva (se já possuir esse poder, a CD para resistir a ele aumenta em +2).",
        master: "1×/rodada, recebe +1d6 em 1 rolagem de dano corpo a corpo.",
      },
    },
    {
      id: "cavalo-de-namalkah",
      name: "Cavalo de Namalkah",
      kind: "mount",
      size: "Grande",
      sourcePage: 213,
      levels: {
        beginner:
          "Deslocamento 15m e ação de movimento extra (só deslocamento).",
        veteran: "Deslocamento 18m e +2 em ataques corpo a corpo.",
        master:
          "Segunda ação de movimento extra (só deslocamento) e, 1×/rodada, +2d6 em 1 rolagem de dano corpo a corpo.",
      },
    },
    {
      id: "cavalo-glacial",
      name: "Cavalo glacial",
      kind: "mount",
      size: "Grande",
      sourcePage: 214,
      levels: {
        beginner: "Deslocamento 9m (natação 12m) e recebe redução de frio 5.",
        veteran:
          "1×/rodada, quando faz um ataque corpo a corpo, pode gastar 1 PM. Se fizer isso e acertar o ataque, você causa +2d6 pontos de dano de frio.",
        master:
          "Muda a redução de frio para 10 e recebe uma ação de movimento extra (só deslocamento).",
      },
    },
    {
      id: "corcel-do-deserto",
      name: "Corcel do deserto",
      kind: "mount",
      size: "Grande",
      sourcePage: 215,
      levels: {
        beginner: "Deslocamento 12m e você ignora terreno difícil natural.",
        veteran:
          "1×/rodada, pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura adjacente.",
        master:
          "Deslocamento 15m e recebe +5 em testes para resistir a efeitos de clima, calor e frio (veja Tormenta20, p. 267).",
      },
    },
    {
      id: "dromedario",
      name: "Dromedário",
      kind: "mount",
      size: "Grande",
      sourcePage: 215,
      levels: {
        beginner:
          "Deslocamento 12m e ignora terreno difícil natural em desertos e terrenos similares.",
        veteran:
          "Recebe +2 em Percepção e Sobrevivência (este bônus é dobrado em desertos) e, 1×/rodada, pode gastar 1 PM para causar 1d4+3 pontos de dano de impacto em uma criatura em alcance curto..",
        master:
          "Recebe ação de movimento extra (só deslocamento) e +5 em testes para resistir a efeitos de clima.",
      },
      effects: {
        veteran: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        master: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
      },
    },
    {
      id: "elefante",
      name: "Elefante",
      kind: "mount",
      size: "Enorme",
      sourcePage: 216,
      levels: {
        beginner: "Deslocamento 12m e ignora terreno difícil.",
        veteran:
          "1×/rodada, pode sacar um item ou pegar um objeto solto em alcance de 4,5m como ação livre.",
        master:
          "Recebe +5 em testes de manobra para atropelar e, 1×/rodada, se vencer o teste para atropelar uma criatura, pode pagar 1 PM para fazer um ataque contra ela.",
      },
    },
    {
      id: "leao",
      name: "Leão",
      kind: "mount",
      size: "Grande",
      sourcePage: 218,
      levels: {
        beginner:
          "Deslocamento 12m e, 1×/rodada, recebe +1d6 em rolagens de dano corpo a corpo.",
        veteran:
          "Quando faz uma investida, o bônus em rolagens de dano corpo a corpo dobra.",
        master:
          "Deslocamento 15m e o bônus em rolagens de dano corpo a corpo muda para +1d10.",
      },
    },
    {
      id: "pantera",
      name: "Pantera",
      kind: "special",
      baseType: "assassino",
      sourcePage: 218,
      levels: {
        beginner:
          "1×/rodada, quando causa dano com um ataque corpo a corpo, pode deixar o alvo sangrando.",
        veteran:
          "A CD dos testes para remover um sangramento que você provoca aumenta em +2.",
        master:
          "Os sangramentos que você provoca exigem dois sucessos em testes para serem removidos.",
      },
    },
    {
      id: "tigre",
      name: "Tigre",
      kind: "mount",
      size: "Grande",
      sourcePage: 218,
      levels: {
        beginner: "Deslocamento 12m e recebe +5 em Iniciativa.",
        veteran:
          "Na primeira rodada de combate, recebe +5 em testes de ataque e rolagens de dano com armas.",
        master:
          "Deslocamento 15m e recebe ação de movimento extra (só deslocamento).",
      },
      effects: {
        beginner: {
          skills: {
            initiative: 5,
          },
        },
        veteran: {
          skills: {
            initiative: 5,
          },
        },
        master: {
          skills: {
            initiative: 5,
          },
        },
      },
    },
    {
      id: "rinoceronte",
      name: "Rinoceronte",
      kind: "mount",
      size: "Grande",
      sourcePage: 219,
      levels: {
        beginner: "Deslocamento 12m e +2 em testes de ataque em investidas.",
        veteran:
          "Pode usar Carga de Cavalaria; se já tiver, o bônus de dano em investida aumenta em +1d8.",
        master: "Em investidas, ignora 10 pontos de redução de dano do alvo.",
      },
    },
    {
      id: "rinoceronte-lanoso",
      name: "Rinoceronte lanoso",
      kind: "mount",
      size: "Grande",
      sourcePage: 219,
      levels: {
        beginner:
          "Deslocamento 12m e recebe +2 em testes de ataque quando faz investidas.",
        veteran:
          "Pode usar Carga de Cavalaria. Se possui esse poder, o bônus no dano em investida aumenta em +1d8.",
        master: "Deslocamento não é afetado por gelo ou neve.",
      },
    },
    {
      id: "brontoterio",
      name: "Brontotério",
      kind: "mount",
      size: "Enorme",
      sourcePage: 219,
      levels: {
        beginner: "Deslocamento 12m e recebe +1 na Defesa.",
        veteran:
          "O bônus na Defesa muda para +2 e recebe ação de movimento extra (só deslocamento).",
        master: "Recebe redução de dano 5.",
      },
      effects: {
        beginner: {
          defense: 1,
        },
        veteran: {
          defense: 2,
        },
        master: {
          defense: 2,
        },
      },
    },
    {
      id: "tatu-montanha",
      name: "Tatu-montanha",
      kind: "mount",
      size: "Enorme",
      sourcePage: 220,
      levels: {
        beginner:
          "Deslocamento 9m (normal e de natação) e recebe ação de movimento extra (só deslocamento).",
        veteran: "Recebe +1 na Defesa e redução de ácido 5.",
        master: "Muda o bônus na Defesa para +2 e a redução de ácido para 10.",
      },
      effects: {
        veteran: {
          defense: 1,
        },
        master: {
          defense: 2,
        },
      },
    },
    {
      id: "tumarkhan",
      name: "Tumarkhân",
      kind: "mount",
      size: "Enorme",
      sourcePage: 222,
      levels: {
        beginner: "Deslocamento 12m e limite de carga +5 espaços.",
        veteran:
          "Ação de movimento extra (só deslocamento) e, 1×/rodada, +1d8 em 1 rolagem de dano corpo a corpo.",
        master:
          "O bônus no limite de carga muda para 10 espaços e, em testes de Força ou de perícia baseada em Força, pode gastar 2 PM para rolar dois dados e usar o melhor.",
      },
    },
    {
      id: "panda",
      name: "Panda",
      kind: "mount",
      size: "Médio",
      sourcePage: 223,
      levels: {
        beginner:
          "Deslocamento 9m e recebe +2 em Diplomacia e ação de movimento extra (só deslocamento).",
        veteran:
          "Pode usar Rolamento Defensivo. Caso possua esse poder, em vez disso o custo para usá-lo diminui em –1 PM.",
        master:
          "Pode usar Aparência Inofensiva. Se possuir esse poder, a CD para resistir a ele aumenta em +2.",
      },
      effects: {
        beginner: {
          skills: {
            diplomacy: 2,
          },
        },
        veteran: {
          skills: {
            diplomacy: 2,
          },
        },
        master: {
          skills: {
            diplomacy: 2,
          },
        },
      },
    },
    {
      id: "urso-pardo",
      name: "Urso pardo",
      kind: "mount",
      size: "Grande",
      sourcePage: 223,
      levels: {
        beginner:
          "Deslocamento 12m e, 1×/rodada, recebe +1d6 em 1 rolagem de dano corpo a corpo.",
        veteran:
          "1×/rodada, quando acerta um ataque corpo a corpo, pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado por vez.",
        master: "Muda o bônus em rolagens de dano corpo a corpo para +1d10.",
      },
    },
    {
      id: "urso-das-cavernas",
      name: "Urso das cavernas",
      kind: "mount",
      size: "Enorme",
      sourcePage: 224,
      levels: {
        beginner: "Deslocamento 12m e recebe redução de dano 2.",
        veteran:
          "1×/rodada, quando acerta um ataque corpo a corpo, pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado desta forma.",
        master: "Muda a redução de dano para 5.",
      },
    },
    {
      id: "warg",
      name: "Warg",
      kind: "mount",
      size: "Grande",
      sourcePage: 225,
      levels: {
        beginner:
          "Deslocamento 12m e recebe ação de movimento extra (só deslocamento).",
        veteran:
          "Recebe +2 em Furtividade e pode usar a habilidade Ataque Furtivo +2d6 (se já possui Ataque Furtivo, o bônus de dano se acumula).",
        master:
          "1×/rodada, quando acerta um ataque corpo a corpo, pode fazer a manobra derrubar como uma ação livre.",
      },
      effects: {
        veteran: {
          skills: {
            stealth: 2,
          },
        },
        master: {
          skills: {
            stealth: 2,
          },
        },
      },
    },
    {
      id: "unicornio",
      name: "Unicórnio",
      kind: "mount",
      size: "Grande",
      sourcePage: 227,
      levels: {
        beginner:
          "Deslocamento 12m e ação de movimento extra (só deslocamento).",
        veteran:
          "Deslocamento 15m e pode lançar Purificação (se aprender a magia, o custo diminui –1 PM).",
        master:
          "Cada dado dos seus efeitos mágicos de cura aumenta em um passo (até d12).",
      },
    },
    {
      id: "cavalo-esqueleto",
      name: "Cavalo esqueleto",
      kind: "mount",
      size: "Grande",
      sourcePage: 229,
      levels: {
        beginner:
          "Deslocamento 12m e recebe ação de movimento extra (só deslocamento).",
        veteran: "Recebe +2 em Intimidação e na CD de efeitos de medo.",
        master:
          "Recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar) e o alcance de seus efeitos de medo aumenta em um passo (de curto para médio, de médio para longo).",
      },
      effects: {
        veteran: {
          skills: {
            intimidation: 2,
          },
        },
        master: {
          skills: {
            intimidation: 2,
          },
        },
      },
    },
    {
      id: "deinonico",
      name: "Deinonico",
      kind: "mount",
      size: "Médio",
      sourcePage: 244,
      levels: {
        beginner:
          "Deslocamento 12m e sua margem de ameaça com armas corpo a corpo aumenta em +1.",
        veteran:
          "Recebe +5 em testes de Atletismo para saltar e ação de movimento extra (só deslocamento).",
        master:
          "Deslocamento 15m e o bônus na margem de ameaça aumenta para +2.",
      },
    },
    {
      id: "galhada-macho",
      name: "Galhada macho",
      kind: "mount",
      size: "Grande",
      sourcePage: 246,
      levels: {
        beginner: "Deslocamento 12m e recebe +2 em Sobrevivência.",
        veteran:
          "Seus ataques corpo a corpo são considerados mágicos e, uma vez por turno, recebe +1d8 em 1 rolagem de dano corpo a corpo (esse bônus é dobrado contra mortos-vivos).",
        master:
          "O bônus em rolagens de dano muda para +1d10 e recebe ação de movimento extra (só deslocamento).",
      },
      effects: {
        beginner: {
          skills: {
            survival: 2,
          },
        },
        veteran: {
          skills: {
            survival: 2,
          },
        },
        master: {
          skills: {
            survival: 2,
          },
        },
      },
    },
    {
      id: "galhada-femea",
      name: "Galhada fêmea",
      kind: "mount",
      size: "Grande",
      sourcePage: 246,
      levels: {
        beginner:
          "Deslocamento 12m e pode gastar uma ação padrão e 1 PM para curar 1d8+1 PV.",
        veteran:
          "Você também pode gastar uma ação padrão e 3 PM para curar 3d8+3 PV ou remover uma condição de doença, fadiga, paralisia ou veneno que o esteja afetando.",
        master:
          "Recebe ação de movimento extra (só deslocamento) e pode também gastar uma ação padrão e 5 PM para curar 6d8+6 PV.",
      },
    },
    {
      id: "tuntram",
      name: "Tuntram",
      kind: "special",
      sourcePage: 249,
      levels: {
        beginner:
          "Deslocamento 9m e +2 em testes de ataque para derrubar e empurrar.",
        veteran:
          "Cobertura leve contra ataques à distância e ação de movimento extra (só deslocamento).",
        master:
          "+2 em testes de ataque para atropelar e o oponente não pode sair do caminho (mas resiste com teste oposto); ao atropelar, pode gastar 1 PM para fazer um ataque extra contra ele.",
      },
    },
    {
      id: "corcel-de-comando",
      name: "Corcel de comando",
      kind: "mount",
      size: "Grande",
      sourcePage: 277,
      levels: {
        beginner:
          "Deslocamento 12m e você ignora a penalidade por terreno difícil.",
        veteran:
          "Pode lançar a magia Campo de Força (apenas o efeito básico). Se aprender essa magia, seu custo diminui em –1 PM.",
        master:
          "O alcance de suas habilidades baseadas em som (como Músicas de bardo) aumenta em um passo (de curto para médio e de médio para longo).",
      },
    },
    {
      id: "bufalo-de-guerra",
      name: "Búfalo-de-guerra",
      kind: "mount",
      size: "Grande",
      sourcePage: 297,
      levels: {
        beginner:
          "Deslocamento 9m e seu limite de carga aumenta em 5 espaços. Uma vez por rodada, quando faz uma investida montada, recebe +1d8 em 1 rolagem de dano corpo a corpo.",
        veteran: "Deslocamento 12m e ignora terreno difícil.",
        master:
          "O bônus em rolagens de dano corpo a corpo muda para +2d8 e recebe ação de movimento extra (só deslocamento).",
      },
    },
    {
      id: "hippossauro",
      name: "Hippossauro",
      kind: "mount",
      size: "Grande",
      sourcePage: 298,
      levels: {
        beginner:
          "Deslocamento 12m e recebe +2 em Diplomacia (hippossauro macho) ou em Furtividade (hipossauro fêmea).",
        veteran:
          "Deslocamento 15m e, 1×/rodada, recebe +1d8 em 1 rolagem de dano corpo a corpo.",
        master:
          "Muda o bônus na perícia para +4 e recebe uma ação de movimento extra (só deslocamento).",
      },
    },
    {
      id: "platan",
      name: "Platan",
      kind: "mount",
      size: "Grande",
      sourcePage: 322,
      levels: {
        beginner:
          "Deslocamento natação 9m e e recebe uma ação de movimento extra (só deslocamento).",
        veteran:
          "1×/rodada, pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura em alcance curto.",
        master:
          "Deslocamento de natação muda para 15m e pode também gastar 4 PM para causar 6d6 pontos de dano de impacto em uma criatura em alcance curto.",
      },
    },
    {
      id: "selako",
      name: "Selako",
      kind: "mount",
      size: "Grande",
      sourcePage: 322,
      levels: {
        beginner:
          "Deslocamento natação 15m e, 1×/rodada, recebe +1d6 em 1 rolagem de dano corpo a corpo.",
        veteran: "O bônus de dano aumenta para +2d6.",
        master:
          "Deslocamento de natação muda para 18m e, quando você usa o bônus de dano do selako contra uma criatura, ela fica sangrando.",
      },
    },
    {
      id: "elemental-do-veneno",
      name: "Elemental do veneno",
      kind: "special",
      baseType: "assassino",
      sourcePage: 328,
      levels: {
        beginner:
          "A CD para resistir aos seus efeitos de veneno aumenta em +2 e, 1×/rodada, pode gastar 1 PM para envenenar uma arma: o próximo ataque que acertar com ela na cena causa perda de 1d12 PV.",
        veteran:
          "Também pode gastar 3 PM para aplicar um veneno que causa perda de 2d12 PV.",
        master:
          "Seus efeitos de veneno ignoram imunidade a veneno e também pode gastar 5 PM para aplicar um veneno que causa perda de 3d12 PV.",
      },
    },
    {
      id: "perdigueiro-troll",
      name: "Perdigueiro troll",
      kind: "special",
      baseType: "perseguidor",
      sourcePage: 343,
      levels: {
        beginner: "Recebe +2 em Percepção e Sobrevivência.",
        veteran:
          "Recebe +2 em testes para agarrar e derrubar, e pode manter uma criatura Grande ou menor agarrada sem ocupar uma mão.",
        master:
          "Muda os bônus para +5 e, 1×/rodada, quando acerta um ataque corpo a corpo, pode usar a manobra agarrar como uma reação.",
      },
      effects: {
        beginner: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        veteran: {
          skills: {
            perception: 2,
            survival: 2,
          },
        },
        master: {
          skills: {
            perception: 5,
            survival: 5,
          },
        },
      },
    },
    {
      id: "troll-adestrado",
      name: "Troll adestrado",
      kind: "mount",
      size: "Grande",
      sourcePage: 344,
      levels: {
        beginner:
          "Deslocamento 12m e, 1×/rodada, recebe +1d8 em 1 rolagem de dano corpo a corpo.",
        veteran:
          "O bônus em rolagens aumenta para +1d10 e recebe +2 em testes para agarrar e derrubar.",
        master:
          "O bônus em rolagens aumenta para +2d8 e o bônus para agarrar e derrubar aumenta para +5.",
      },
    },
    {
      id: "carcaju",
      name: "Carcaju",
      kind: "special",
      baseType: "fortao",
      sourcePage: 348,
      levels: {
        beginner:
          "1×/rodada recebe +1d6 em 1 rolagem de dano corpo a corpo. Se rolar um 6 nesse dado extra de dano, pode rolar +1d6 e somar ao resultado uma vez.",
        veteran: "Sua margem de ameaça com armas corpo a corpo aumenta em +1.",
        master:
          "Quando sofre dano, recebe +2 em testes de ataque e rolagens de dano até o fim de seu próximo turno.",
      },
    },
    {
      id: "urso-das-neves",
      name: "Urso das neves",
      kind: "mount",
      size: "Grande",
      sourcePage: 355,
      levels: {
        beginner: "Deslocamento 12m e recebe redução de frio 5.",
        veteran:
          "Deslocamento 12m (normal e de natação) e a redução de frio aumenta para 10.",
        master: "A redução de frio aumenta para 20.",
      },
    },
    {
      id: "mamute",
      name: "Mamute",
      kind: "mount",
      size: "Enorme",
      sourcePage: 216,
      levels: {
        beginner: "Deslocamento 12m e ignora terreno difícil.",
        veteran:
          "1×/rodada, pode sacar um item ou pegar um objeto solto em alcance de 4,5m como ação livre.",
        master:
          "Recebe +5 em testes de manobra para atropelar e, 1×/rodada, se vencer o teste para atropelar uma criatura, pode pagar 1 PM para fazer um ataque contra ela.",
      },
    },
  ] satisfies PartnerEntry[] as PartnerEntry[]
).map((entry) => ({ ...entry, source: SOURCE_THREATS_OF_ARTON }));
