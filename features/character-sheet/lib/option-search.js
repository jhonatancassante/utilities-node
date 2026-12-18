// Opção que um Enter na busca escolhe: a primeira da lista que pode ser
// escolhida (opções bloqueadas por pré-requisito ou limite são puladas).
export function findFirstSelectable(options, { selected, disabled = false }) {
  return options.find(
    (option) =>
      selected === option.id ||
      !(
        disabled ||
        option.disabled ||
        (option.missingRequirements || []).length > 0
      ),
  );
}
