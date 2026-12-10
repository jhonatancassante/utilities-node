import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import SheetSection, {
  SheetFieldGrid,
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import { getSkillName } from "@/features/character-sheet/lib/labels.js";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { getSourceName } from "@/features/character-sheet/lib/rules/data/sources.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import {
  OUTSIDER_MODES,
  OUTSIDER_NATURES,
  TATTOO_OPTIONS,
  getFirstLevelFeatures,
  getOriginSpellOptions,
} from "@/features/character-sheet/lib/rules/origin-effects.js";
import { MUSIC_POWER_OPTIONS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/origins.js";
import { canBorrowClassPower } from "@/features/character-sheet/lib/rules/race-powers.js";

const attributeOptions = Object.entries(ATTRIBUTE_LABELS).map(([id, name]) => ({
  id,
  name,
}));

function Select({ label, value, onChange, options, placeholder }) {
  return (
    <SelectField
      label={label}
      value={value || ""}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id} disabled={option.disabled}>
          {option.name}
        </option>
      ))}
    </SelectField>
  );
}

function SpellField({ label, circleChoice, selections, onSelect }) {
  const options = getOriginSpellOptions(circleChoice)
    .filter(
      (spell, index, list) =>
        list.findIndex(({ id }) => id === spell.id) === index,
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return (
    <PowerChoiceList
      label={label}
      name={label}
      options={options}
      selected={selections.spellId || ""}
      onChange={(id) => onSelect({ spellId: id })}
      emptyLabel="Selecione uma magia"
    />
  );
}

// Origens regionais (Atlas de Arton): o benefício é fixo, então a seção mostra
// o que a origem concede e pede apenas as escolhas extras.
function RegionalOriginSection({ character, startLevel = 1 }) {
  const { draft, actions, view, getFieldErrors, selectedOrigin } = character;
  const selections = draft.originSpecialSelections;
  const benefit = originPowers[selectedOrigin.id];
  const set = (values) => actions.setRegionalOriginSelection(values);
  const unavailableSkills = view.getUnavailableSkillIds("originSkills");
  const replacements = selections.skillReplacements || {};
  const classSkillPool = new Set([
    ...(classes[draft.classId]?.trainedSkills?.fixed || []),
    ...(classes[draft.classId]?.trainedSkills?.chooseFrom || []),
  ]);

  const classPowerChoices = (classPowers[draft.classId] || [])
    .filter(canBorrowClassPower)
    .map(({ id, name, requirements }) => ({
      id: `${draft.classId}:${id}`,
      name,
      requirements,
    }));
  // Cosmopolita: o poder de classe exige 2 níveis na classe, então só é
  // oferecido quando a ficha começa (ou já está) em nível 2 ou maior.
  const canPickClassPower = startLevel > 1 || (view.summaryLevel || 1) > 1;
  const cosmopolitaKind =
    canPickClassPower &&
    (selections.powerKind === "class" || selections.classPower)
      ? "class"
      : "general";
  const featureClassId = selections.featureClassId || "";
  const features = featureClassId ? getFirstLevelFeatures(featureClassId) : [];
  const copiesSpellcasting = String(selections.featureId || "").endsWith(
    "spellcasting",
  );

  return (
    <SheetSection
      title="Benefício da origem regional"
      description={`${selectedOrigin.regions.length ? `${selectedOrigin.regions.join(", ")} · ` : ""}${getSourceName(selectedOrigin.source)}, p. ${selectedOrigin.sourcePage}`}
    >
      <SheetHelper>{benefit?.description}</SheetHelper>

      {selectedOrigin.skills.length > 0 && (
        <SheetFieldGrid>
          {selectedOrigin.skills.map((skillId) => {
            const conflict =
              unavailableSkills.includes(skillId) || replacements[skillId];

            return (
              <div key={skillId}>
                <h3>Treinado em {getSkillName(skillId)}</h3>
                {conflict ? (
                  <Select
                    label="Você já é treinado nesta perícia. Escolha outra perícia de classe"
                    value={replacements[skillId]}
                    placeholder="Selecione a perícia substituta"
                    options={skillOptions
                      .filter(({ id }) => classSkillPool.has(id))
                      .map(({ id, name }) => ({
                        id,
                        name,
                        disabled:
                          id !== replacements[skillId] &&
                          (unavailableSkills.includes(id) ||
                            selectedOrigin.skills.includes(id)),
                      }))}
                    onChange={(id) =>
                      set({
                        skillReplacements: id
                          ? { ...replacements, [skillId]: id }
                          : Object.fromEntries(
                              Object.entries(replacements).filter(
                                ([key]) => key !== skillId,
                              ),
                            ),
                      })
                    }
                  />
                ) : (
                  <SheetHelper>
                    Concedida automaticamente. Se já for treinado nela por outra
                    fonte, poderá escolher outra perícia de classe.
                  </SheetHelper>
                )}
              </div>
            );
          })}
        </SheetFieldGrid>
      )}

      <SheetFieldGrid>
        {selectedOrigin.choice === "attribute" && (
          <Select
            label="Atributo que recebe +1"
            value={selections.attribute}
            placeholder="Selecione o atributo"
            options={attributeOptions}
            onChange={(id) => set({ attribute: id })}
          />
        )}

        {selectedOrigin.choice === "generalPower" && (
          <>
            {canPickClassPower && (
              <Select
                label="Tipo de poder"
                value={cosmopolitaKind}
                placeholder="Selecione o tipo"
                options={[
                  { id: "general", name: "Poder geral" },
                  {
                    id: "class",
                    name: `Poder de ${classes[draft.classId]?.name || "classe"}`,
                  },
                ]}
                onChange={(kind) =>
                  set({
                    powerKind: kind === "class" ? "class" : "",
                    generalPower: "",
                    classPower: "",
                  })
                }
              />
            )}
            {cosmopolitaKind === "class" ? (
              <PowerChoiceList
                label={`Poder de ${classes[draft.classId]?.name || "classe"}`}
                name="Poder de classe do Cosmopolita"
                options={classPowerChoices}
                selected={selections.classPower || ""}
                onChange={(id) => set({ classPower: id, generalPower: "" })}
                emptyLabel="Selecione um poder"
              />
            ) : (
              <PowerChoiceList
                label="Poder geral"
                name="Poder geral do Cosmopolita"
                options={view.getPowerOptions(powerOptions, "originPowers")}
                selected={selections.generalPower || ""}
                onChange={(id) => set({ generalPower: id, classPower: "" })}
                emptyLabel="Selecione um poder"
              />
            )}
          </>
        )}

        {selectedOrigin.choice === "combatOrTormentaPower" && (
          <>
            <PowerChoiceList
              label="Poder de combate"
              name="Poder de combate da origem"
              options={view.getPowerOptions(
                powerOptions.filter((power) => power.category === "combat"),
                "combatPower",
              )}
              selected={selections.combatPower || ""}
              disabled={Boolean(selections.tormentaPower)}
              onChange={(id) => set({ combatPower: id })}
              emptyLabel="Selecione um poder"
            />
            <PowerChoiceList
              label="Ou poder da Tormenta"
              name="Poder da Tormenta da origem"
              options={view.getPowerOptions(
                tormentaPowerOptions,
                "tormentaPower",
              )}
              selected={selections.tormentaPower || ""}
              disabled={Boolean(selections.combatPower)}
              onChange={(id) => set({ tormentaPower: id })}
              emptyLabel="Selecione um poder"
            />
          </>
        )}

        {selectedOrigin.choice === "classPower" && (
          <PowerChoiceList
            label={`Poder de ${classes[draft.classId]?.name || "classe"}`}
            name="Poder de classe de Futura Lenda"
            options={classPowerChoices}
            selected={selections.classPower || ""}
            onChange={(id) => set({ classPower: id })}
            emptyLabel="Selecione um poder"
          />
        )}

        {selectedOrigin.choice === "classFeature" && (
          <>
            <Select
              label="Classe copiada"
              value={featureClassId}
              placeholder="Selecione a classe"
              options={Object.values(classes)
                .filter(({ id }) => id !== draft.classId)
                .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))}
              onChange={(id) =>
                set({ featureClassId: id, featureId: "", spellId: "" })
              }
            />
            {featureClassId && (
              <Select
                label="Habilidade de 1º nível"
                value={selections.featureId}
                placeholder="Selecione a habilidade"
                options={features}
                onChange={(id) => set({ featureId: id, spellId: "" })}
              />
            )}
            {copiesSpellcasting && (
              <SpellField
                label="Magia aprendida (1º círculo)"
                selections={selections}
                onSelect={set}
              />
            )}
          </>
        )}

        {selectedOrigin.choice === "arcaneSpell" && (
          <SpellField
            label="Magia arcana de 1º círculo (Inteligência)"
            circleChoice="arcaneSpell"
            selections={selections}
            onSelect={set}
          />
        )}

        {selectedOrigin.choice === "outsider" && (
          <>
            <SpellField
              label="Magia de 1º círculo"
              selections={selections}
              onSelect={set}
            />
            <Select
              label="Atributo-chave da magia"
              value={selections.attribute}
              placeholder="Selecione o atributo"
              options={attributeOptions}
              onChange={(id) => set({ attribute: id })}
            />
            <Select
              label="Origem do efeito"
              value={selections.mode}
              placeholder="Habilidade ou tecnologia"
              options={OUTSIDER_MODES}
              onChange={(id) => set({ mode: id })}
            />
            <Select
              label="Natureza do efeito"
              value={selections.nature}
              placeholder="Mágico ou mundano"
              options={OUTSIDER_NATURES}
              onChange={(id) => set({ nature: id })}
            />
          </>
        )}

        {selectedOrigin.choice === "skillAttribute" && (
          <Select
            label="Perícia que usa Carisma"
            value={selections.skill}
            placeholder="Selecione a perícia"
            options={skillOptions
              .filter(({ id }) => !["fight", "aim"].includes(id))
              .map(({ id, name }) => ({ id, name }))}
            onChange={(id) => set({ skill: id })}
          />
        )}

        {selectedOrigin.choice === "musicPower" && (
          <Select
            label="Poder de Música"
            value={selections.musicPower}
            placeholder="Selecione o poder"
            options={MUSIC_POWER_OPTIONS}
            onChange={(id) => set({ musicPower: id })}
          />
        )}

        {selectedOrigin.choice === "tattoo" && (
          <>
            <Select
              label="Tatuagem mística"
              value={selections.tattoo}
              placeholder="Selecione o benefício"
              options={TATTOO_OPTIONS}
              onChange={(id) => set({ tattoo: id, spellId: "" })}
            />
            {selections.tattoo === "spell" && (
              <SpellField
                label="Magia de 1º círculo (Sabedoria)"
                selections={selections}
                onSelect={set}
              />
            )}
          </>
        )}
      </SheetFieldGrid>

      <FieldError id="origin-benefits-error">
        {getFieldErrors(
          "origem regional",
          "perícia substituta",
          "perícia(s) selecionada(s) mais de uma vez",
          "poder(es) selecionado(s) mais de uma vez",
          "atributo que recebe",
          "poder geral do cosmopolita",
          "poder de combate ou da tormenta",
          "apenas um poder",
          "poder da sua classe",
          "classe diferente da sua",
          "habilidade de 1º nível",
          "magia de 1º círculo",
          "magia arcana",
          "tatuagem",
          "perícia (exceto Luta ou Pontaria)",
          "poder de Música",
          "atributo-chave",
          "habilidade ou uma tecnologia",
          "mágico ou mundano",
          "pré-requisitos",
          "só pode ser trocada",
          "perícia de classe",
          "exige escolhas extras",
        ).join(" ")}
      </FieldError>
    </SheetSection>
  );
}

export default RegionalOriginSection;
