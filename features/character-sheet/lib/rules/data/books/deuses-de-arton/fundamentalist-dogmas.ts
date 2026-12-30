// Dogmas fundamentalistas de Deuses de Arton (pp. 12–32), parafraseados. O
// fundamentalista segue as Obrigações & Restrições da divindade e também o
// dogma da sua classe: sacerdote (clérigo e frade), druida ou paladino.
// Quem não é de uma dessas classes escolhe o dogma entre os que a divindade tem.
export const DOGMA_KINDS: Readonly<Record<string, string>> = Object.freeze({
  priest: "Sacerdote (clérigo ou frade)",
  druid: "Druida",
  paladin: "Paladino",
});

const priestDogmas: Record<string, string> = {
  aharadak:
    "Nenhum dogma extra: seus poderes não se perdem, pois a alma já pertence ao Devorador. Vive para espalhar a corrupção da Tormenta, custe o que custar.",
  allihanna:
    "Dedica-se à proteção da comunidade e nunca se ausenta em missões, salvo se ela estiver em risco, e nesse caso por no máximo um mês.",
  arsenal:
    "Toda derrota, em qualquer teste, disputa ou discussão, deve ser corrigida de imediato com uma vitória; se não houver meio, é preciso criar um. Falhar nisso viola as Obrigações & Restrições.",
  azgher:
    "Não pode se associar a devotos de Tenebra e deve atacar e destruir todos que encontrar.",
  hyninn:
    "Não pode dizer mais de cinco verdades por dia e seu ato de furtividade diário deve ter CD mínima 20 + metade do nível.",
  kallyadranoch:
    "Deve servir a um dragão maligno adulto ou maior, cumprindo ordens e fazendo oferendas regulares, mesmo com sacrifícios humanos.",
  khalmyr:
    "Deve oferecer ajuda a qualquer pessoa que encontre (primeiro a quem mais precisa) e ajudar ao menos um necessitado por dia.",
  lena: "Não recusa ajuda a nenhuma vítima de conflito, de qualquer lado: havendo criatura ferida ao alcance da sua cura, só pode agir para curá-la.",
  linwu:
    "Não permite que aliados façam ações que exijam testes de Enganação, Ladinagem ou Furtividade: tudo isso é desonra.",
  marah:
    "Nunca participa de combate (nem para curar ou proteger), jamais lança magias com teste de resistência e usa qualquer meio não violento para encerrar a luta, até a própria vida.",
  megalokk:
    "Recusa alianças e contato pacífico com outros povos, exceto o tipo de monstro que protege. Os demais só merecem violência.",
  nimb: "Uma vez por sessão (ou por mês de jogo) entrega a vida ao acaso: coloca-se em situação com pelo menos 5% de chance de morte.",
  oceano:
    "Só pisa em solo firme se cercado de água visível em pelo menos três direções; quando necessário, usa meios especiais (como voo) para não tocar o chão.",
  sszzaas:
    "A cada nível, deve fazer um sacrifício (assassinar um humanoide em ritual) ou um ato de corrupção do bem (frustrar causa justa, incriminar inocente, destruir item sagrado).",
  tannaToh:
    "Revela tudo que sabe sem esperar perguntas e não pode fazer (nem permitir na sua presença) testes de Enganação ou Furtividade.",
  tenebra:
    "Proibido de usar qualquer iluminação (natural, artificial ou mágica), apenas visão no escuro e outros sentidos. Também não se associa a devotos de Azgher e deve atacá-los e destruí-los.",
  thwor:
    "Protege seu povo e é inimigo do Reinado: suas missões são ataques a povoados humanos, e todo ser inteligente que recuse devoção a Thwor deve ser destruído.",
  thyatis:
    "Não pode matar nenhum ser vivo e nunca se recusa a ressuscitar uma criatura ao alcance dos seus poderes, nem inimigos.",
  valkaria:
    "Nunca fica mais de uma semana na mesma cidade e nunca recusa missão ou aventura, por mais perigosa que seja.",
  wynna:
    "Nunca impede nem cancela a execução de uma magia, de aliados ou inimigos; não pode usar Dissipar Magia, Campo Antimagia e similares (pode interromper as próprias magias sustentadas).",
};

const druidDogmas: Record<string, string> = {
  aharadak: "Jamais ataca lefou e criaturas da Tormenta.",
  allihanna:
    "Jamais ataca animais ou monstros de Natureza Vegetal, nem permite que aliados o façam. Não se associa a devotos de Megalokk e deve atacá-los e destruí-los.",
  megalokk:
    "Jamais se associa a ninguém: todos os outros seres, monstros inclusive, são oferenda (ou comida) para Megalokk.",
  oceano: "Jamais deixa a água, nem por um instante.",
  tenebra: "Jamais ataca mortos-vivos, mesmo que seja atacado por eles.",
};

const paladinDogmas: Record<string, { likePriest?: boolean; extra?: string }> =
  {
    azgher: {
      likePriest: true,
      extra:
        "Também não se associa a necromantes e mortos-vivos (osteon inclusive) e deve atacá-los e destruí-los.",
    },
    khalmyr: { likePriest: true },
    lena: {
      extra: "Não pode causar nenhum tipo de dano, nem mesmo não letal.",
    },
    linwu: {
      likePriest: true,
      extra:
        "Também não se associa a devotos de Aharadak e deve atacá-los e destruí-los.",
    },
    marah: {
      extra:
        "Nunca permite que aliados causem perda de vida ou dano, nem mesmo não letal.",
    },
    tannaToh: {
      likePriest: true,
      extra:
        "Sempre informa sua verdadeira identidade e ocupação antes de iniciar uma conversa.",
    },
    thyatis: {
      extra: "Não pode matar nenhum ser vivo, e não apenas seres inteligentes.",
    },
    valkaria: {
      extra:
        "Sempre busca novas missões e nunca recusa uma; em tempo entre aventuras (Tormenta20, p. 276) realiza uma busca ligada a uma aventura. Não pode usar habilidades que causam condições de movimento. Só humanos são paladinos fundamentalistas de Valkaria.",
    },
  };

// Dogmas das formas de culto amplo.
const broadDogmas: Record<string, string> = {
  pantheon:
    "Cultua todo o Panteão com fervor: favorecer um deus atrai o desfavor dos outros dezenove. Não se associa a devotos de deuses específicos.",
  good: "Segue o dogma do sacerdote do Panteão.",
  arton:
    "Jamais mata, nem para subsistência: deve recorrer a meios mágicos para se sustentar.",
};

export function getFundamentalistDogmaKinds(deityId: string) {
  const kinds: string[] = [];

  if (priestDogmas[deityId]) {
    kinds.push("priest");
  }
  if (druidDogmas[deityId]) {
    kinds.push("druid");
  }
  if (paladinDogmas[deityId]) {
    kinds.push("paladin");
  }

  return kinds;
}

type FundamentalistDogmaInput = {
  // Só o culto amplo (`broad`) dispensa a divindade: daí o `!` abaixo.
  deityId?: string;
  kind?: string | null;
  // Culto amplo: Panteão, deuses do bem ou Arton.
  broad?: string | null;
};

export function getFundamentalistDogma({
  deityId,
  kind,
  broad,
}: FundamentalistDogmaInput) {
  if (broad) {
    return broadDogmas[broad] || "";
  }

  if (kind === "druid") {
    return druidDogmas[deityId!] || "";
  }

  if (kind === "paladin") {
    const dogma = paladinDogmas[deityId!];

    if (!dogma) {
      return "";
    }

    return [dogma.likePriest ? priestDogmas[deityId!] : "", dogma.extra]
      .filter(Boolean)
      .join(" ");
  }

  return priestDogmas[deityId!] || "";
}
