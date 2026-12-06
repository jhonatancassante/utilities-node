import CheckboxField from "@/components/CheckboxField";
import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function DeitySection({ character }) {
  const { draft, actions, view, getFieldErrors, selectedDeity } = character;
  const {
    getUnavailablePowerIds,
    deityPowerCount,
    deityPowers,
    getPowerOptions,
  } = view;

  return (
    <section className={styles.section}>
      <div className={styles.sectionTitle}>
        <span className={styles.step}>06</span>
        <div>
          <h2>Devoção</h2>
          <p>Uma divindade pode conceder poderes e impor obrigações.</p>
        </div>
      </div>
      <SelectField
        label="Divindade"
        errorId="deity-error"
        error={getFieldErrors("divindade", "devoção", "paladino deve").join(
          " ",
        )}
        id="deity-select"
        value={draft.deityId}
        onChange={(event) => actions.changeDeity(event.target.value)}
        aria-invalid={
          getFieldErrors("divindade", "devoção", "paladino deve").length > 0
        }
      >
        <option value="">Sem devoção</option>
        {Object.values(deities)
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
          .map((deity) => (
            <option value={deity.id} key={deity.id}>
              {deity.name}
            </option>
          ))}
      </SelectField>
      {draft.classId === "paladin" && (
        <CheckboxField
          checked={draft.worshipGood}
          onChange={(event) => {
            actions.set("worshipGood", event.target.checked);
            if (event.target.checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            }
          }}
        >
          Paladino do bem — cultuar a bondade e a justiça como um todo
        </CheckboxField>
      )}
      {draft.classId === "cleric" && (
        <CheckboxField
          checked={draft.worshipPantheon}
          onChange={(event) => {
            actions.set("worshipPantheon", event.target.checked);
            if (event.target.checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            } else {
              actions.set("pantheonEnergy", "");
            }
          }}
        >
          Clérigo do Panteão — não recebe poderes concedidos
        </CheckboxField>
      )}
      {draft.classId === "cleric" && draft.worshipPantheon && (
        <>
          <p className={styles.helper}>
            O Clérigo do Panteão não recebe poderes concedidos, usa a maça como
            arma preferida e não pode usar armas cortantes ou perfurantes.
          </p>
          <SelectField
            label="Energia canalizada"
            value={draft.pantheonEnergy}
            onChange={(event) =>
              actions.set("pantheonEnergy", event.target.value)
            }
          >
            <option value="">Selecione a energia</option>
            <option value="positive">Positiva</option>
            <option value="negative">Negativa</option>
          </SelectField>
        </>
      )}
      {selectedDeity?.specialDevoteeGroup === "duyshidakk" && (
        <CheckboxField
          checked={draft.specialDevoteeGroup === "duyshidakk"}
          onChange={(event) =>
            actions.set(
              "specialDevoteeGroup",
              event.target.checked ? "duyshidakk" : "",
            )
          }
        >
          Sou reconhecido como membro do povo Duyshidakk
        </CheckboxField>
      )}
      {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
        draft.classId === "cleric" && (
          <CheckboxField
            checked={Boolean(draft.lenaClericHasGivenBirth)}
            onChange={(event) =>
              actions.set("lenaClericHasGivenBirth", event.target.checked)
            }
          >
            A clériga já deu à luz ao menos uma vez
          </CheckboxField>
        )}
      {selectedDeity && (
        <div className={styles.subsection}>
          <p className={styles.helper}>
            <strong>Obrigações e restrições:</strong>{" "}
            {selectedDeity.obligationsAndRestrictions}
          </p>
          <h3>
            Poderes concedidos ({draft.deityPowers.length}/{deityPowerCount})
          </h3>
          <ToggleList
            name="Poderes concedidos"
            options={getPowerOptions(deityPowers, "deityPowers")}
            selected={draft.deityPowers}
            disabledIds={getUnavailablePowerIds("deityPowers")}
            maxSelection={deityPowerCount}
            onToggle={(id) => actions.changeArray("deityPowers", id)}
          />
          <FieldError id="deity-powers-error">
            {getFieldErrors(
              "poder(es) concedido(s) pela divindade",
              "poderes concedidos",
            ).join(" ")}
          </FieldError>
        </div>
      )}
    </section>
  );
}

export default DeitySection;
