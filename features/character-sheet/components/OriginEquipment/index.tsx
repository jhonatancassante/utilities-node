import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import NumberField from "@/features/character-sheet/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/features/character-sheet/components/TextField";
import type { OriginItem } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  findCatalogItem,
  getWeaponOptions,
  toItemOption,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import type { OriginItemChoice } from "@/features/character-sheet/lib/rules/starting-items.ts";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import DiceRoller from "@/features/character-sheet/components/DiceRoller";
import {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

type OriginChoiceProps = {
  // Escolha de cada item inicial, pelo índice dele.
  originChoices: Record<number, OriginItemChoice | undefined>;
  updateOriginChoice: (index: number, changes: OriginItemChoice) => void;
};

type OriginEquipmentProps = OriginChoiceProps & {
  originId: string;
  originEntries: OriginItem[];
  error?: string;
  onOriginMoneyChange?: (total: number) => void;
  originMoneyBonus: number;
  trainedSkillIds?: string[];
};

function WeaponChoiceField({
  label,
  index,
  originChoices,
  updateOriginChoice,
}: OriginChoiceProps & { label: string; index: number }) {
  const savedId = originChoices[index]?.weaponId;
  const options = getWeaponOptions(label, savedId);
  if (!options.length) {
    return null;
  }
  const selectedId = savedId || options[0]!.id;

  return (
    <PowerChoiceList
      label="Escolha a arma"
      showDescription
      name="Escolha a arma"
      allowEmpty={false}
      options={options.map(toItemOption)}
      selected={selectedId}
      onChange={(weaponId) => updateOriginChoice(index, { weaponId })}
    />
  );
}

function OriginEquipment({
  originId,
  originEntries,
  originChoices,
  updateOriginChoice,
  error,
  onOriginMoneyChange,
  originMoneyBonus,
  trainedSkillIds,
}: OriginEquipmentProps) {
  return (
    <SheetSubSection
      as="section"
      label="Equipamento inicial da origem"
      error={error}
      errorId="origin-equipment-error"
    >
      <h3>Equipamento inicial da origem</h3>
      <SheetHelper>
        Itens encontrados no catálogo usam seus dados e espaços de carga.
        Descrições sem peso definido permanecem no inventário sem receber um
        peso inventado.
      </SheetHelper>
      {originEntries.map((entry, index) => {
        const weaponOptions = getWeaponOptions(entry.item || "");
        const choice = originChoices[index] || {};

        return (
          <div
            className="flex flex-col gap-3 border-l-3 pl-3"
            key={originId + "-" + index}
          >
            <strong className="text-sm">
              {entry.item || entry.description || "Escolha de equipamento"}
            </strong>
            {entry.chooseOne && (
              <>
                <PowerChoiceList
                  label="Escolha uma opção"
                  showDescription
                  name="Escolha uma opção"
                  allowEmpty={false}
                  options={entry.chooseOne.map((option) => {
                    const match = findCatalogItem(option);

                    return {
                      ...(match && toItemOption(match.item)),
                      id: option,
                      name: option,
                    };
                  })}
                  selected={choice.selection || entry.chooseOne[0]}
                  onChange={(selection) =>
                    updateOriginChoice(index, { selection, weaponId: "" })
                  }
                />
                <WeaponChoiceField
                  label={choice.selection || entry.chooseOne[0]!}
                  index={index}
                  originChoices={originChoices}
                  updateOriginChoice={updateOriginChoice}
                />
              </>
            )}
            {entry.chooseItem && (
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_--spacing(44)]">
                <TextField
                  label="Nome do item"
                  value={choice.item || ""}
                  onChange={(event) =>
                    updateOriginChoice(index, { item: event.target.value })
                  }
                  placeholder={entry.description || "Informe o item"}
                />
                <NumberField
                  label={<>Valor (T$; máximo {entry.maximumValue})</>}
                  min="0"
                  max={entry.maximumValue}
                  value={choice.value ?? ""}
                  onChange={(event) =>
                    updateOriginChoice(index, { value: event.target.value })
                  }
                />
              </div>
            )}
            {entry.chooseItems && (
              <div className="flex flex-col gap-3">
                {(choice.items || [{ item: "", value: "" }]).map(
                  (item, itemIndex) => (
                    <div
                      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_--spacing(44)]"
                      key={originId + "-" + index + "-" + itemIndex}
                    >
                      <TextField
                        label="Item escolhido"
                        value={item.item}
                        onChange={(event) =>
                          updateOriginChoice(index, {
                            items: (
                              choice.items || [{ item: "", value: "" }]
                            ).map((current, currentIndex) =>
                              currentIndex === itemIndex
                                ? { ...current, item: event.target.value }
                                : current,
                            ),
                          })
                        }
                      />
                      <NumberField
                        label="Valor (T$)"
                        min="0"
                        value={item.value}
                        onChange={(event) =>
                          updateOriginChoice(index, {
                            items: (
                              choice.items || [{ item: "", value: "" }]
                            ).map((current, currentIndex) =>
                              currentIndex === itemIndex
                                ? { ...current, value: event.target.value }
                                : current,
                            ),
                          })
                        }
                      />
                    </div>
                  ),
                )}
                <Button
                  variant="outline"
                  className="self-start"
                  onClick={() =>
                    updateOriginChoice(index, {
                      items: [
                        ...(choice.items || [{ item: "", value: "" }]),
                        { item: "", value: "" },
                      ],
                    })
                  }
                >
                  <PlusIcon />
                  Adicionar outro item
                </Button>
                <SheetHelper>
                  Valor total máximo: T$ {entry.maximumTotalValue}. A escolha
                  depende da aprovação do mestre.
                </SheetHelper>
              </div>
            )}
            {entry.chooseSkill && (
              <SelectField
                label="Perícia beneficiada"
                value={choice.skillId || ""}
                onChange={(event) =>
                  updateOriginChoice(index, { skillId: event.target.value })
                }
              >
                <option value="">Selecione uma perícia</option>
                {Object.values(skills)
                  .filter((skill) =>
                    Array.isArray(entry.chooseSkill)
                      ? entry.chooseSkill.includes(skill.id)
                      : skill.attribute === entry.chooseSkill,
                  )
                  .map((skill) => {
                    const needsTraining =
                      Array.isArray(trainedSkillIds) &&
                      skill.trainedOnly &&
                      !trainedSkillIds.includes(skill.id);

                    return (
                      <option
                        value={skill.id}
                        key={skill.id}
                        disabled={needsTraining}
                      >
                        {skill.name}
                        {needsTraining ? " — exige treinamento" : ""}
                      </option>
                    );
                  })}
              </SelectField>
            )}
            {weaponOptions.length > 0 && !entry.chooseOne && (
              <WeaponChoiceField
                label={entry.item!}
                index={index}
                originChoices={originChoices}
                updateOriginChoice={updateOriginChoice}
              />
            )}
            {entry.chooseSkill && !choice.skillId && (
              <SheetHelper>
                Selecione a perícia para concluir este item.
              </SheetHelper>
            )}
            {entry.dice && (
              <DiceRoller
                dice={entry.dice}
                onRoll={onOriginMoneyChange}
                lastResult={originMoneyBonus}
              />
            )}
            {entry.effect && <SheetHelper>{entry.effect}</SheetHelper>}
            {entry.apparentValue !== undefined && (
              <SheetHelper>
                Valor aparente: T$ {entry.apparentValue}; valor real: T${" "}
                {entry.actualValue}.
              </SheetHelper>
            )}
          </div>
        );
      })}
    </SheetSubSection>
  );
}

export default OriginEquipment;
