// Etapas do passo a passo de criação. Cada etapa "possui" os erros de
// validação cujo texto contém algum dos seus termos (a primeira etapa, na
// ordem, que casar fica com o erro). Erros que nenhuma etapa reconhece caem na
// revisão final, então nada passa sem ser notado.

import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.js";
import { getRaceModifierSlots } from "@/features/character-sheet/lib/rules/attributes.js";
import {
  raceAllowsOrigin,
  raceHasCreationChoices,
} from "@/features/character-sheet/lib/rules/choices.js";

export const CREATION_STEPS = Object.freeze([
  {
    id: "basics",
    label: "Identidade e raça",
    terms: [
      "nome do personagem",
      "imagem",
      "uma raça válida",
      "escolha uma raça",
      "raça não encontrada",
      "classe válida",
      "faixa etária",
      "complicação de idade",
      "complicações de idade",
      "já vi coisas",
      "escolha uma classe",
      "caminho",
    ],
  },
  {
    id: "attributes",
    label: "Atributos",
    terms: [
      "pontos disponíveis",
      "compra por pontos",
      "reduzido para",
      "resultados rolados",
      "resultado rolado",
      "atributo livre",
      "distribuição khalmyr",
      "informe os seis atributos",
      "informe somente os seis atributos",
      "distribuição",
      "soma dos modificadores",
    ],
  },
  {
    id: "origin",
    label: "Origem",
    terms: ["origem", "benefício"],
  },
  {
    id: "deity",
    label: "Divindade",
    terms: [
      "divindade",
      "cultuar",
      "devoção",
      "poder(es) concedido",
      "poderes concedidos",
      "canalizar",
      "culto",
    ],
  },
  {
    id: "race",
    label: "Escolhas da raça",
    terms: [
      "bônus racial",
      "modificadores raciais abertos",
      "atributos escolhidos",
      "memória póstuma",
      "versátil",
      "deformidade",
      "habilidade racial",
      "magias escolhidas",
      "tatuagem",
      "esta raça",
      "pela raça",
      "perícias raciais",
      "vanguardista",
      "opção válida para",
      "opções escolhidas",
      "uma das opções",
      "fonte de energia",
      "informações de",
      "magia válida para",
      "perícia válida para",
      "pré-requisitos não atendidos para",
      "seja treinado para",
      "o chassi de",
      "poder de classe válido para",
      "poder de outra classe",
    ],
  },
  {
    id: "skills",
    label: "Perícias",
    terms: [
      "perícia(s) entre as opções da classe",
      "perícia(s) adicionais de inteligência",
      "inteligência concede",
      "grupo obrigatório",
      "perícia(s) selecionada(s) mais de uma vez",
      "especialista",
    ],
  },
  {
    id: "equipment",
    label: "Equipamento",
    terms: ["carga", "equipamento", "item", "protótipo"],
  },
  {
    id: "partners",
    label: "Parceiros e montaria",
    terms: ["parceiro", "montaria", "capangas"],
  },
  { id: "review", label: "Revisão", terms: [] },
]);

// Raças que não escolhem origem (como o golem) não passam pela etapa de
// origem, e raças sem escolhas próprias (como o anão) não passam pela etapa
// de escolhas da raça: elas somem do passo a passo e os erros delas caem na
// revisão.
// Com raças abertas, a etapa de escolhas da raça também aparece nas raças que
// têm modificadores de atributo fixos, para distribuí-los.
export function getCreationSteps(
  raceId,
  { openRaces = false, ageBracket } = {},
) {
  return CREATION_STEPS.filter(
    ({ id }) =>
      (id !== "origin" ||
        (raceAllowsOrigin(raceId) && ageAllowsOrigin(ageBracket))) &&
      (id !== "race" ||
        raceHasCreationChoices(raceId) ||
        (openRaces && getRaceModifierSlots(raceId).length > 0)),
  );
}

function findStepId(error, steps) {
  const text = String(error).toLocaleLowerCase("pt-BR");
  const step = steps.find((candidate) =>
    candidate.terms.some((term) => text.includes(term)),
  );

  return step ? step.id : "review";
}

// Agrupa os erros por etapa. A revisão sempre recebe os que ninguém reconhece.
// `forced` leva erros que não vêm do texto da validação e pertencem a uma
// etapa fixa (por exemplo, as magias iniciais, que são da etapa de classe).
export function groupErrorsByStep(errors, forced = {}, steps = CREATION_STEPS) {
  const groups = Object.fromEntries(steps.map(({ id }) => [id, []]));

  for (const error of errors) {
    groups[findStepId(error, steps)].push(error);
  }

  for (const [stepId, stepErrors] of Object.entries(forced)) {
    if (groups[stepId]) {
      groups[stepId].push(...stepErrors);
    }
  }

  return groups;
}

// A etapa de índice `index` só pode avançar quando nela não há pendências.
// Na revisão, qualquer pendência (inclusive da evolução) bloqueia.
export function canAdvanceFrom(
  index,
  errors,
  extraErrors = [],
  forced = {},
  steps = CREATION_STEPS,
) {
  const step = steps[index];

  if (!step) {
    return false;
  }

  const groups = groupErrorsByStep(errors, forced, steps);

  if (step.id === "review") {
    const everything = Object.values(groups).flat();

    return everything.length === 0 && extraErrors.length === 0;
  }

  return groups[step.id].length === 0;
}

// Primeira etapa com pendência; a última (revisão) se estiver tudo certo.
export function firstBlockedStepIndex(
  errors,
  forced = {},
  steps = CREATION_STEPS,
) {
  const groups = groupErrorsByStep(errors, forced, steps);
  const index = steps.findIndex(({ id }) => groups[id].length > 0);

  return index === -1 ? steps.length - 1 : index;
}
