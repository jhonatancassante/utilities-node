import Button from "@/components/Button";
import FieldError from "@/components/FieldError";
import HelpToggle from "@/components/HelpToggle";
import { attributeValues } from "@/features/character-sheet/lib/creation-view.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  ATTRIBUTE_POINT_BUY_COSTS,
  FREE_ATTRIBUTE_MAX,
  FREE_ATTRIBUTE_MIN,
} from "@/features/character-sheet/lib/rules/constants.js";

import SheetSection, {
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";
import {
  getKhalmyrAvailableValues,
  getKhalmyrRemainingValues,
} from "@/features/character-sheet/lib/rules/attributes.js";
import styles from "./index.module.css";

const METHOD_TABS = [
  { id: "free", label: "Livre" },
  { id: "roll", label: "Dados" },
  { id: "point-buy", label: "Pontos" },
  { id: "khalmyr", label: "Khalmyr" },
];

const METHOD_DESCRIPTIONS = {
  "point-buy": "Distribua os 10 pontos da compra de atributos.",
  roll: "Distribua os modificadores obtidos nas rolagens.",
  khalmyr:
    "Distribua os valores fixos 3, 3, 2, 1, 0 e –1 entre os atributos, como preferir (Heróis de Arton, p. 281).",
  free: "Defina cada atributo com o valor que a mesa combinou.",
};

const freeValues = Array.from(
  { length: FREE_ATTRIBUTE_MAX - FREE_ATTRIBUTE_MIN + 1 },
  (_, index) => FREE_ATTRIBUTE_MIN + index,
);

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
  const method = draft.attributeMethod || "point-buy";

  return (
    <SheetSection title="Atributos" description={METHOD_DESCRIPTIONS[method]}>
      <div
        className={styles.methodTabs}
        role="tablist"
        aria-label="Método de distribuição"
      >
        {METHOD_TABS.map((tab) => (
          <button
            type="button"
            role="tab"
            key={tab.id}
            aria-selected={method === tab.id}
            className={
              method === tab.id
                ? `${styles.methodTab} ${styles.methodTabActive}`
                : styles.methodTab
            }
            onClick={() =>
              method !== tab.id && actions.setAttributeMethod(tab.id)
            }
          >
            {tab.label}
          </button>
        ))}
      </div>
      {method === "free" || method === "khalmyr" ? null : method ===
        "point-buy" ? (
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
      {method === "khalmyr" && (
        <div className={styles.rollControls}>
          <Button icon="fa-rotate-left" onClick={actions.resetKhalmyr}>
            Zerar atributos
          </Button>
          <p role="status">
            {getKhalmyrRemainingValues(draft.baseAttributes).length > 0
              ? `Falta distribuir: ${getKhalmyrRemainingValues(
                  draft.baseAttributes,
                )
                  .map((value) => (value > 0 ? `+${value}` : `${value}`))
                  .join(", ")}.`
              : "Todos os valores foram distribuídos; o 0 fica no atributo restante."}
          </p>
        </div>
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
              {method === "free" ? (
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
                  {freeValues.map((value) => (
                    <option value={value} key={value}>
                      {value > 0 ? "+" : ""}
                      {value}
                    </option>
                  ))}
                </select>
              ) : method === "khalmyr" ? (
                <select
                  value={draft.baseAttributes[attribute]}
                  onChange={(event) =>
                    actions.assignKhalmyr(attribute, Number(event.target.value))
                  }
                >
                  {getKhalmyrAvailableValues(
                    draft.baseAttributes,
                    attribute,
                  ).map((value) => (
                    <option value={value} key={value}>
                      {value > 0 ? "+" : ""}
                      {value}
                    </option>
                  ))}
                </select>
              ) : method === "point-buy" ? (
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
      <SheetHelper>
        Os modificadores raciais e as escolhas flexíveis são aplicados
        automaticamente após a distribuição.
      </SheetHelper>
    </SheetSection>
  );
}

export default AttributeSection;
