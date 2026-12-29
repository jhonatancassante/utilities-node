type SelectableOption = {
  id: string;
  name: string;
  disabled?: boolean;
  missingRequirements?: string[];
};

// Opção que um Enter na busca escolhe: a primeira da lista que pode ser
// escolhida (opções bloqueadas por pré-requisito ou limite são puladas).
export function findFirstSelectable<Option extends SelectableOption>(
  options: readonly Option[],
  { selected, disabled = false }: { selected?: string; disabled?: boolean },
) {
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

// O que um Enter na busca escolhe: o valor digitado, se puder ser criado; a
// opção de nome igual; ou a primeira opção. Devolve undefined quando não há o
// que escolher (busca vazia, por exemplo).
export function chooseOnEnter(
  options: readonly SelectableOption[],
  {
    customName,
    canCreate,
    isSameName,
    selected,
    disabled,
  }: {
    customName: string;
    canCreate: boolean;
    isSameName: (name: string) => boolean;
    selected?: string;
    disabled?: boolean;
  },
) {
  if (!customName) {
    return undefined;
  }

  if (canCreate) {
    return disabled ? undefined : customName;
  }

  const exact = options.filter((option) => isSameName(option.name));

  return findFirstSelectable(exact.length > 0 ? exact : options, {
    selected,
    disabled,
  })?.id;
}
