// Etapas do passo a passo de criação. Cada etapa "possui" os erros de
// validação cujo texto contém algum dos seus termos (a primeira etapa, na
// ordem, que casar fica com o erro). Erros que nenhuma etapa reconhece caem na
// revisão final, então nada passa sem ser notado.

export const CREATION_STEPS = Object.freeze([
  {
    id: "basics",
    label: "Identidade e raça",
    terms: [
      "nome do personagem",
      "imagem",
      "raça",
      "classe válida",
      "bônus racial",
      "atributos escolhidos",
      "memória póstuma",
      "versátil",
      "deformidade",
      "concedida(s) pela raça",
      "perícias raciais",
      "escolha uma classe",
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
      "informe os seis atributos",
      "informe somente os seis atributos",
      "distribuição",
      "soma dos modificadores",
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
    id: "equipment",
    label: "Equipamento",
    terms: ["carga", "equipamento", "item", "protótipo"],
  },
  { id: "review", label: "Revisão", terms: [] },
]);

function findStepId(error) {
  const text = String(error).toLocaleLowerCase("pt-BR");
  const step = CREATION_STEPS.find((candidate) =>
    candidate.terms.some((term) => text.includes(term)),
  );

  return step ? step.id : "review";
}

// Agrupa os erros por etapa. A revisão sempre recebe os que ninguém reconhece.
export function groupErrorsByStep(errors) {
  const groups = Object.fromEntries(CREATION_STEPS.map(({ id }) => [id, []]));

  for (const error of errors) {
    groups[findStepId(error)].push(error);
  }

  return groups;
}

// A etapa de índice `index` só pode avançar quando nela não há pendências.
// Na revisão, qualquer pendência (inclusive da evolução) bloqueia.
export function canAdvanceFrom(index, errors, extraErrors = []) {
  const step = CREATION_STEPS[index];

  if (!step) {
    return false;
  }

  const groups = groupErrorsByStep(errors);

  if (step.id === "review") {
    return errors.length === 0 && extraErrors.length === 0;
  }

  return groups[step.id].length === 0;
}

// Primeira etapa com pendência; a última (revisão) se estiver tudo certo.
export function firstBlockedStepIndex(errors) {
  const groups = groupErrorsByStep(errors);
  const index = CREATION_STEPS.findIndex(({ id }) => groups[id].length > 0);

  return index === -1 ? CREATION_STEPS.length - 1 : index;
}
