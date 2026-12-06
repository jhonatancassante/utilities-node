import Button from "@/components/Button";
import FieldError from "@/components/FieldError";
import HelpToggle from "@/components/HelpToggle";
import SelectField from "@/components/SelectField";
import { attributeValues } from "@/features/character-sheet/lib/creation-view.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  ATTRIBUTE_POINT_BUY_COSTS,
} from "@/features/character-sheet/lib/rules/constants.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function AttributeSection({ character }) {
  const {
    draft,
    actions,
    validation,
    getFieldErrors,
    pointBuy,
    sortedRollResults,
  } = character;
  const { pointsSpent, remainingPoints } = pointBuy;

  return (
    <section className={styles.section}>
      <div className={styles.sectionTitle}>
        <span className={styles.step}>03</span>
        <div>
          <h2>Atributos</h2>
          <p>
            {draft.attributeMethod === "point-buy"
              ? "Distribua os 10 pontos da compra de atributos."
              : "Distribua os modificadores obtidos nas rolagens."}
          </p>
        </div>
      </div>
      <SelectField
        label="Método de distribuição"
        value={draft.attributeMethod}
        onChange={(event) => actions.setAttributeMethod(event.target.value)}
      >
        <option value="point-buy">Compra de pontos</option>
        <option value="roll">Rolagem de atributos</option>
      </SelectField>
      {draft.attributeMethod === "point-buy" ? (
        <div className={styles.pointBuy}>
          <div>
            <span>Pontos utilizados</span>
            <strong>{pointsSpent} / 10</strong>
          </div>
          <div>
            <span>Saldo</span>
            <strong className={remainingPoints < 0 ? styles.negative : ""}>
              {remainingPoints}
            </strong>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.rollControls}>
            <Button icon="fa-dice" onClick={actions.rollAttributes}>
              Fazer rolagens
            </Button>
            {sortedRollResults.length > 0 && (
              <div className={styles.rolledResults}>
                <strong>Resultados — maior para menor</strong>
                <div className={styles.rolledValues}>
                  {sortedRollResults.map((result) => (
                    <span className={styles.rolledValue} key={result.id}>
                      <strong>
                        {result.modifier > 0 ? "+" : ""}
                        {result.modifier}
                      </strong>
                      <small>4d6: {result.roll}</small>
                      {result.rerolls > 0 && <small>Re-rolado</small>}
                    </span>
                  ))}
                </div>
                <p>
                  Soma dos modificadores:{" "}
                  <strong>
                    {sortedRollResults.reduce(
                      (sum, result) => sum + result.modifier,
                      0,
                    )}
                  </strong>
                  . Distribua cada resultado uma única vez.
                </p>
              </div>
            )}
          </div>
          <HelpToggle label="Como funciona a rolagem?">
            <p>
              Role 4d6, descarte o menor dado e some os três restantes. O
              sistema repete a menor rolagem até a soma dos modificadores
              atingir pelo menos 6.
            </p>
          </HelpToggle>
        </>
      )}
      <div className={styles.attributeGrid}>
        {ATTRIBUTE_IDS.map((attribute) => {
          const assignedId =
            draft.rolledAttributeAssignments?.[attribute] || "";
          const unavailableIds = new Set(
            Object.entries(draft.rolledAttributeAssignments || {})
              .filter(([assignedAttribute]) => assignedAttribute !== attribute)
              .map(([, resultId]) => resultId)
              .filter(Boolean),
          );

          return (
            <label className={styles.attribute} key={attribute}>
              <span>{ATTRIBUTE_LABELS[attribute]}</span>
              {draft.attributeMethod === "point-buy" ? (
                <select
                  value={draft.baseAttributes[attribute]}
                  onChange={(event) =>
                    actions.setNested(
                      "baseAttributes",
                      attribute,
                      Number(event.target.value),
                    )
                  }
                >
                  {attributeValues.map((value) => (
                    <option value={value} key={value}>
                      {value > 0 ? "+" : ""}
                      {value} ({ATTRIBUTE_POINT_BUY_COSTS[value]} pt)
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={assignedId}
                  disabled={sortedRollResults.length === 0}
                  onChange={(event) =>
                    actions.assignRolledAttribute(attribute, event.target.value)
                  }
                >
                  <option value="">Selecione um resultado</option>
                  {sortedRollResults.map((result) => (
                    <option
                      value={result.id}
                      key={result.id}
                      disabled={
                        unavailableIds.has(result.id) &&
                        result.id !== assignedId
                      }
                    >
                      {result.modifier > 0 ? "+" : ""}
                      {result.modifier} (rolagem {result.roll})
                    </option>
                  ))}
                </select>
              )}
              <small>
                Final:{" "}
                {validation.attributes
                  ? (validation.attributes[attribute] > 0 ? "+" : "") +
                    validation.attributes[attribute]
                  : "—"}
              </small>
            </label>
          );
        })}
      </div>
      <FieldError id="attributes-error">
        {getFieldErrors("pontos disponíveis", "distribuição", "atributo")
          .filter(
            (error) =>
              !error.toLocaleLowerCase("pt-BR").includes("bônus racial") &&
              !error
                .toLocaleLowerCase("pt-BR")
                .includes("atributos escolhidos"),
          )
          .join(" ")}
      </FieldError>
      <p className={styles.helper}>
        Os modificadores raciais e as escolhas flexíveis são aplicados
        automaticamente após a distribuição.
      </p>
    </section>
  );
}

export default AttributeSection;
