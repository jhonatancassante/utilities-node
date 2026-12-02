function describeMissingRequirement(requirement) {
  if (requirement.minLevel) {
    return `nível de personagem ${requirement.minLevel}`;
  }

  if (requirement.minClassLevel) {
    return `nível ${requirement.minClassLevel} na classe ${requirement.classId}`;
  }

  if (requirement.attribute) {
    return `${requirement.attribute} ${requirement.minimum}`;
  }

  if (requirement.power) {
    return `poder ${requirement.power}`;
  }

  if (requirement.trainedSkill) {
    return `treinamento em ${requirement.trainedSkill}`;
  }

  if (requirement.proficiency) {
    return `proficiência: ${requirement.proficiency}`;
  }

  if (requirement.deity) {
    return `devoção a ${requirement.deity}`;
  }

  return "outro requisito";
}

function evaluateSingleRequirement(requirement, character) {
  if (requirement.all) {
    return requirement.all.flatMap((item) =>
      evaluateSingleRequirement(item, character),
    );
  }

  if (requirement.any) {
    const alternatives = requirement.any.map((item) =>
      evaluateSingleRequirement(item, character),
    );
    return alternatives.some((missing) => missing.length === 0)
      ? []
      : [`um dos seguintes requisitos: ${alternatives.map((items) => items.join(", ")).join(" ou ")}`];
  }

  if (
    requirement.minLevel &&
    (character.level || 1) < requirement.minLevel
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.minClassLevel &&
    (character.classLevels?.[requirement.classId] || 0) <
      requirement.minClassLevel
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.attribute &&
    (character.attributes?.[requirement.attribute] || 0) <
      requirement.minimum
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.power &&
    !(character.powers || []).includes(requirement.power)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.trainedSkill &&
    !(character.trainedSkills || []).includes(requirement.trainedSkill)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.proficiency &&
    !(character.proficiencies || []).includes(requirement.proficiency)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.deity &&
    character.deity !== requirement.deity
  ) {
    return [describeMissingRequirement(requirement)];
  }

  return [];
}

export function evaluateRequirements(requirements = {}, character = {}) {
  const missing = evaluateSingleRequirement(requirements, character);

  return {
    eligible: missing.length === 0,
    missing,
  };
}

export function getAvailableOptions(options, character) {
  return options.filter((option) => {
    if (option.repeatable) {
      return evaluateRequirements(option.requirements, character).eligible;
    }

    const alreadySelected = (character.selections || []).includes(option.id);

    return (
      !alreadySelected &&
      evaluateRequirements(option.requirements, character).eligible
    );
  });
}

export function resolveChoice({
  options,
  selectedIds,
  character,
  minimum = 1,
  maximum = 1,
}) {
  if (!Array.isArray(selectedIds)) {
    return { valid: false, errors: ["Selecione opções válidas."] };
  }

  const availableOptions = getAvailableOptions(options, character);
  const availableIds = new Set(availableOptions.map(({ id }) => id));
  const errors = [];

  if (selectedIds.length < minimum || selectedIds.length > maximum) {
    errors.push(`Escolha entre ${minimum} e ${maximum} opção(ões).`);
  }

  if (new Set(selectedIds).size !== selectedIds.length) {
    errors.push("Não é permitido selecionar a mesma opção mais de uma vez.");
  }

  if (selectedIds.some((id) => !availableIds.has(id))) {
    errors.push("Uma ou mais opções não atendem aos requisitos.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selectedIds : [],
  };
}
