import Button from "@/components/Button";
import HelpToggle from "@/components/HelpToggle";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import WarningList from "@/components/WarningList";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { getWeaponOptions } from "@/features/character-sheet/lib/rules/inventory-catalog.js";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import DiceRoller from "@/features/character-sheet/components/DiceRoller";
import InventorySection, {
  InventoryNote,
} from "@/features/character-sheet/components/InventorySection";
import styles from "./index.module.css";

function WeaponChoiceField({
  label,
  index,
  originChoices,
  updateOriginChoice,
}) {
  const options = getWeaponOptions(label);
  if (!options.length) {
    return null;
  }
  const selectedId = originChoices[index]?.weaponId || options[0].id;

  return (
    <PowerChoiceList
      label="Escolha a arma"
      name="Escolha a arma"
      compact
      allowEmpty={false}
      options={options.map((weapon) => ({
        id: weapon.id,
        name: weapon.name,
        source: weapon.source,
        description: `${weapon.damage}, ${weapon.spaces} espaço(s)`,
      }))}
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
  originResolution,
  onOriginMoneyChange,
  originMoneyBonus,
  trainedSkillIds,
}) {
  return (
    <InventorySection title="Equipamento inicial da origem">
      {originEntries.map((entry, index) => {
        const weaponOptions = getWeaponOptions(entry.item || "");
        const choice = originChoices[index] || {};

        return (
          <div className={styles.originEntry} key={originId + "-" + index}>
            <strong>
              {entry.item || entry.description || "Escolha de equipamento"}
            </strong>
            {entry.chooseOne && (
              <>
                <PowerChoiceList
                  label="Escolha uma opção"
                  name="Escolha uma opção"
                  compact
                  allowEmpty={false}
                  options={entry.chooseOne.map((option) => ({
                    id: option,
                    name: option,
                  }))}
                  selected={choice.selection || entry.chooseOne[0]}
                  onChange={(selection) =>
                    updateOriginChoice(index, { selection, weaponId: "" })
                  }
                />
                <WeaponChoiceField
                  label={choice.selection || entry.chooseOne[0]}
                  index={index}
                  originChoices={originChoices}
                  updateOriginChoice={updateOriginChoice}
                />
              </>
            )}
            {entry.chooseItem && (
              <div className={styles.originChoiceGrid}>
                <TextField
                  label="Nome do item"
                  compact
                  value={choice.item || ""}
                  onChange={(event) =>
                    updateOriginChoice(index, { item: event.target.value })
                  }
                  placeholder={entry.description || "Informe o item"}
                />
                <NumberField
                  label={<>Valor (T$; máximo {entry.maximumValue})</>}
                  compact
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
              <div className={styles.originChoice}>
                {(choice.items || [{ item: "", value: "" }]).map(
                  (item, itemIndex) => (
                    <div
                      className={styles.originChoiceGrid}
                      key={originId + "-" + index + "-" + itemIndex}
                    >
                      <TextField
                        label="Item escolhido"
                        compact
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
                        compact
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
                  onClick={() =>
                    updateOriginChoice(index, {
                      items: [
                        ...(choice.items || [{ item: "", value: "" }]),
                        { item: "", value: "" },
                      ],
                    })
                  }
                >
                  Adicionar outro item
                </Button>
                <InventoryNote>
                  Valor total máximo: T$ {entry.maximumTotalValue}. A escolha
                  depende da aprovação do mestre.
                </InventoryNote>
              </div>
            )}
            {entry.chooseSkill && (
              <SelectField
                label="Perícia beneficiada"
                compact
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
                label={entry.item}
                index={index}
                originChoices={originChoices}
                updateOriginChoice={updateOriginChoice}
              />
            )}
            {entry.chooseSkill && !choice.skillId && (
              <InventoryNote>
                Selecione a perícia para concluir este item.
              </InventoryNote>
            )}
            {entry.dice && (
              <DiceRoller
                dice={entry.dice}
                onRoll={onOriginMoneyChange}
                lastResult={originMoneyBonus}
              />
            )}
            {entry.effect && <InventoryNote>{entry.effect}</InventoryNote>}
            {entry.apparentValue !== undefined && (
              <InventoryNote>
                Valor aparente: T$ {entry.apparentValue}; valor real: T${" "}
                {entry.actualValue}.
              </InventoryNote>
            )}
          </div>
        );
      })}
      <WarningList
        title="Escolhas de equipamento da origem precisam de ajustes"
        items={originResolution.errors}
      />
      <div>
        <HelpToggle>
          <p>
            Itens encontrados no catálogo usam seus dados e espaços de carga.
            Descrições sem peso definido permanecem no inventário sem receber um
            peso inventado.
          </p>
        </HelpToggle>
      </div>
    </InventorySection>
  );
}

export default OriginEquipment;
