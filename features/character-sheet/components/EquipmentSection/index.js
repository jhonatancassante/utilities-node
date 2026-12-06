import Button from "@/components/Button";
import NumberField from "@/components/NumberField";
import EquipmentInventory from "@/features/character-sheet/components/EquipmentInventory";
import { initialMoneyByLevel } from "@/features/character-sheet/lib/rules/starting-money.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function EquipmentSection({ character }) {
  const {
    draft,
    actions,
    validation,
    progressionSummary,
    initialMoney,
    initialMoneyDice,
    originMoneyBonus,
  } = character;

  return (
    <section className={styles.section}>
      <div className={styles.sectionTitle}>
        <span className={styles.step}>07</span>
        <div>
          <h2>Equipamentos e carga</h2>
          <p>
            Selecione armadura, escudo e itens transportados para atualizar
            Defesa, perícias e deslocamento.
          </p>
        </div>
      </div>
      <EquipmentInventory
        value={draft.equipment}
        onChange={(equipment) => actions.set("equipment", equipment)}
        onStartingEquipmentChange={actions.applyStartingEquipment}
        onStartingEquipmentValidationChange={actions.setOriginEquipmentValid}
        onOriginMoneyChange={actions.setOriginMoneyBonus}
        originMoneyBonus={originMoneyBonus}
        classId={draft.classId}
        originId={draft.originId}
        summary={validation.equipmentLoad}
        movement={validation.derivedStats?.movement}
      />
      <div className={styles.subsection}>
        <h3>Dinheiro inicial</h3>
        <p className={styles.helper}>
          {progressionSummary?.characterLevel > 1
            ? "Valor fixo da Tabela 3-1 para o nível atual. O valor é atualizado automaticamente ao subir ou descer de nível."
            : "No 1º nível, role 4d6 e some os resultados para determinar o dinheiro inicial."}
        </p>
        {progressionSummary?.characterLevel === 1 ? (
          <div className={styles.actions}>
            <Button onClick={actions.rollInitialMoney}>Rolar 4d6 T$</Button>
            {initialMoney !== null && (
              <div className={styles.moneyResult}>
                <strong>
                  Saldo inicial: T$ {initialMoney + originMoneyBonus}
                </strong>
                {initialMoneyDice && (
                  <small>
                    ({initialMoneyDice.join(" + ")})
                    {originMoneyBonus > 0 &&
                      ` + T$ ${originMoneyBonus} da origem`}
                  </small>
                )}
              </div>
            )}
            {initialMoney === null && originMoneyBonus > 0 && (
              <strong>Bônus de origem: T$ {originMoneyBonus}</strong>
            )}
          </div>
        ) : (
          <NumberField
            label={
              <>Saldo inicial (T$ {(initialMoney ?? 0) + originMoneyBonus})</>
            }
            min="0"
            step="1"
            value={
              initialMoney ??
              initialMoneyByLevel[progressionSummary?.characterLevel] ??
              ""
            }
            onChange={(event) =>
              actions.setInitialMoney(
                progressionSummary?.characterLevel,
                Math.max(0, Number(event.target.value) || 0),
              )
            }
          />
        )}
        {progressionSummary?.characterLevel === 1 && initialMoney === null && (
          <p className={`${styles.helper} ${styles.moneyNote}`}>
            Ao retornar ao 1º nível, o saldo é zerado para uma nova rolagem de
            4d6.
          </p>
        )}
      </div>
    </section>
  );
}

export default EquipmentSection;
