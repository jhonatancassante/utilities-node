import Button from "@/components/Button";
import HelpToggle from "@/components/HelpToggle";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import WarningList from "@/components/WarningList";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { getWeaponOptions } from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {} from "@/features/character-sheet/lib/rules/starting-items.js";

import DiceRoller from "@/features/character-sheet/components/DiceRoller";
import styles from "@/features/character-sheet/components/EquipmentInventory/EquipmentInventory.module.css";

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
    <SelectField
      label="Escolha a arma"
      compact
      value={selectedId}
      onChange={(event) =>
        updateOriginChoice(index, { weaponId: event.target.value })
      }
    >
      {options.map((weapon) => (
        <option value={weapon.id} key={weapon.id}>
          {weapon.name} — {weapon.damage}, {weapon.spaces} espaço(s)
        </option>
      ))}
    </SelectField>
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
}) {
  return (
    <section className={styles.startingSection}>
      <h3>Equipamento inicial da origem</h3>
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
                <SelectField
                  label="Escolha uma opção"
                  compact
                  value={choice.selection || entry.chooseOne[0]}
                  onChange={(event) =>
                    updateOriginChoice(index, {
                      selection: event.target.value,
                      weaponId: "",
                    })
                  }
                >
                  {entry.chooseOne.map((option) => (
                    <option value={option} key={option}>
                      {option}
                    </option>
                  ))}
                </SelectField>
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
                <p className={styles.note}>
                  Valor total máximo: T$ {entry.maximumTotalValue}. A escolha
                  depende da aprovação do mestre.
                </p>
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
                  .map((skill) => (
                    <option value={skill.id} key={skill.id}>
                      {skill.name}
                    </option>
                  ))}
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
              <p className={styles.note}>
                Selecione a perícia para concluir este item.
              </p>
            )}
            {entry.dice && (
              <DiceRoller
                dice={entry.dice}
                onRoll={onOriginMoneyChange}
                lastResult={originMoneyBonus}
              />
            )}
            {entry.effect && <p className={styles.note}>{entry.effect}</p>}
            {entry.apparentValue !== undefined && (
              <p className={styles.note}>
                Valor aparente: T$ {entry.apparentValue}; valor real: T${" "}
                {entry.actualValue}.
              </p>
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
    </section>
  );
}

export default OriginEquipment;
