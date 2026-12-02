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
    const alreadySelected = (character.selections || []).includes(option.id);

    return (
      (option.repeatable || !alreadySelected) &&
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
  const optionById = new Map(
    availableOptions.map((option) => [option.id, option]),
  );
  const errors = [];

  if (selectedIds.length < minimum || selectedIds.length > maximum) {
    errors.push(`Escolha entre ${minimum} e ${maximum} opção(ões).`);
  }

  if (
    selectedIds.some((id, index) => {
      if (selectedIds.indexOf(id) === index) return false;
      return !optionById.get(id)?.repeatable;
    })
  ) {
    errors.push("Não é permitido selecionar a mesma opção mais de uma vez.");
  }

  if (selectedIds.some((id) => !optionById.has(id))) {
    errors.push("Uma ou mais opções não atendem aos requisitos.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selectedIds : [],
  };
}

export function resolveHumanVersatility({
  selectedSkills = [],
  selectedGeneralPower = null,
}) {
  const errors = [];

  if (new Set(selectedSkills).size !== selectedSkills.length) {
    errors.push("Não é permitido escolher a mesma perícia duas vezes.");
  }

  if (selectedGeneralPower) {
    if (selectedSkills.length !== 1) {
      errors.push(
        "Ao trocar uma perícia por um poder geral, escolha exatamente uma perícia.",
      );
    }
  } else if (selectedSkills.length !== 2) {
    errors.push("Escolha duas perícias para a habilidade Versátil.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0
      ? { skills: selectedSkills, generalPower: selectedGeneralPower }
      : null,
  };
}
