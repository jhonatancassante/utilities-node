import type { FeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";

// Habilidades das raças de Heróis de Arton (pp. 8–15), parafraseadas.
export const heroesOfArtonRaceFeatureDescriptions: FeatureDescriptions =
  Object.freeze({
    "duende-fey-nature": {
      name: "Natureza Feérica",
      description:
        "Você é uma criatura do tipo espírito. A natureza (animal, vegetal ou mineral) e o tamanho que você escolheu na criação definem o resto do seu corpo.",
    },
    "duende-gifts": {
      name: "Presentes de Magia e de Caos",
      description:
        "Você escolhe três presentes mágicos entre doze. A CD dos que permitem teste de resistência usa Carisma. Uma vez por patamar, você pode escolher um presente no lugar de um poder de classe.",
    },
    "duende-iron-aversion": {
      name: "Aversão a Ferro",
      description:
        "Você sofre 1 ponto de dano adicional por dado de dano de ataques com armas de ferro (ou aço) e sofre 1d6 de dano por rodada se estiver empunhando ou vestindo um item de ferro. Na prática, duendes usam armas de madeira ou de materiais especiais, como mitral.",
    },
    "duende-bell-aversion": {
      name: "Aversão a Sinos",
      description:
        "Se você escutar um sino badalar, fica alquebrado e esmorecido até o fim da cena. No início de qualquer cena em um ambiente urbano com igrejas ou templos, role 1d6: com 1, você escuta um sino em algum lugar.",
    },
    "duende-taboo": {
      name: "Tabu",
      description:
        "Você tem um tabu, algo que nunca pode fazer (ou deixar de fazer), criado junto com o mestre. Ele impõe –5 em Diplomacia, Iniciativa, Luta ou Percepção, à sua escolha. Se você o desrespeitar, fica fatigado por um dia (nada cura essa condição); se continuar no dia seguinte, fica exausto; no terceiro dia, morre.",
    },
    "eiradaan-fey-essence": {
      name: "Essência Feérica",
      description:
        "Você é uma criatura do tipo espírito, recebe visão na penumbra e pode falar com animais livremente.",
    },
    "eiradaan-instinctive-magic": {
      name: "Magia Instintiva",
      description:
        "Você pode usar Sabedoria no lugar do atributo-chave de magias arcanas e de Misticismo. Além disso, quando lança uma magia, recebe +1 PM para gastar em seus aprimoramentos (não cumulativo com outros efeitos que fornecem PM para aprimoramentos, como bolsa de pó).",
    },
    "eiradaan-mystic-senses": {
      name: "Sentidos Místicos",
      description:
        "Você está sempre sob o efeito básico da magia Visão Mística.",
    },
    "eiradaan-song-of-melancholy": {
      name: "Canção da Melancolia",
      description:
        "Quando faz um teste de Vontade contra efeitos mentais, você rola dois dados e usa o pior resultado.",
    },
    "galokk-titans-strength": {
      name: "Força dos Titãs",
      description:
        "Quando acerta um ataque corpo a corpo ou de arremesso, você pode gastar 1 PM. Se fizer isso, sempre que rolar o resultado máximo em um dado de dano da arma, role um dado extra, até um limite de dados extras igual à sua Força.",
    },
    "galokk-half-giant": {
      name: "Meio-Gigante",
      description:
        "Você é uma criatura do tipo humanoide (gigante). Seu tamanho é Grande e você usa Força como atributo-chave de Intimidação.",
    },
    "galokk-childhood-among-the-small": {
      name: "Infância entre os Pequenos",
      description: "Você se torna treinado em uma perícia à sua escolha.",
    },
    "half-elf-inherited-ambition": {
      name: "Ambição Herdada",
      description:
        "Você recebe um poder geral à sua escolha (ou um poder único de origem, Tormenta20, p. 85).",
    },
    "half-elf-between-two-worlds": {
      name: "Entre Dois Mundos",
      description: "Você recebe +1 em perícias baseadas em Carisma.",
    },
    "half-elf-elven-blood": {
      name: "Sangue Élfico",
      description:
        "Você recebe visão na penumbra e +1 PM a cada nível ímpar (incluindo o 1º). Além disso, é considerado um elfo para efeitos relacionados a raça.",
    },
    "satyr-fey-reveler": {
      name: "Festeiro Feérico",
      description:
        "Você é uma criatura do tipo espírito, recebe visão na penumbra e +2 em Atuação e Fortitude.",
    },
    "satyr-magic-instrumentalist": {
      name: "Instrumentista Mágico",
      description:
        "Se estiver empunhando um instrumento musical, você pode lançar Amedrontar, Enfeitiçar, Hipnotismo e Sono (atributo-chave Carisma). Se aprender uma delas de novo, o custo diminui em –1 PM.",
    },
    "satyr-butt": {
      name: "Marrada",
      description:
        "Você possui uma arma natural de marrada (dano 1d6, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a marrada.",
    },
    "satyr-goat-legs": {
      name: "Pernas Caprinas",
      description:
        "Seu deslocamento é 12 m e você pode usar Destreza como atributo-chave de Atletismo (em vez de Força).",
    },
  });
