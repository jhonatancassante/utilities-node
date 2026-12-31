import { DicesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import NumberField from "@/features/character-sheet/components/NumberField";
import EquipmentInventory from "@/features/character-sheet/components/EquipmentInventory";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { initialMoneyByLevel } from "@/features/character-sheet/lib/rules/starting-money.ts";
import SheetSection, {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

type EquipmentSectionProps = {
  character: CharacterCreation;
  level?: number;
  editing?: boolean;
  moneyError?: string;
};

function EquipmentSection({
  character,
  level,
  editing = false,
  moneyError,
}: EquipmentSectionProps) {
  const {
    draft,
    actions,
    validation,
    view,
    initialMoneyState,
    originMoneyBonus,
    getFieldErrors,
  } = character;
  // Na criação a evolução ainda está no 1º nível; o nível que vale é o inicial
  // escolhido (mais os extras da idade). Ao editar, vale o nível registrado.
  const characterLevel =
    level ?? character.progressionSummary?.characterLevel ?? 1;
  const savedMoney =
    initialMoneyState && initialMoneyState.level === characterLevel
      ? initialMoneyState
      : null;
  const tableMoney = initialMoneyByLevel[characterLevel] ?? null;
  const initialMoney =
    savedMoney?.value ?? (characterLevel === 1 ? null : tableMoney);
  const initialMoneyDice = savedMoney?.dice ?? null;
  // Durante a criação o valor da tabela é fixo; só a ficha pronta o ajusta.
  const fixedByTable = !editing && characterLevel > 1;

  return (
    <SheetSection
      title="Equipamentos e carga"
      description="Selecione armadura, escudo e itens transportados para atualizar Defesa, perícias e deslocamento."
    >
      <EquipmentInventory
        value={draft.equipment}
        onChange={(equipment) => actions.set("equipment", equipment)}
        onStartingEquipmentChange={actions.applyStartingEquipment}
        onOriginMoneyChange={actions.setOriginMoneyBonus}
        originMoneyBonus={originMoneyBonus}
        classId={draft.classId}
        originId={draft.originId}
        summary={view.summaryEquipmentLoad}
        movement={view.summaryMovement}
        trainedSkillIds={validation.trainedSkills}
        getFieldErrors={getFieldErrors}
      />
      <SheetSubSection
        label="Dinheiro inicial"
        error={moneyError}
        errorId="initial-money-error"
      >
        <h3>Dinheiro inicial</h3>
        <SheetHelper>
          {characterLevel > 1
            ? fixedByTable
              ? `Valor fixo da Tabela 3-1 para o nível ${characterLevel}. Ele é aplicado ao concluir a ficha.`
              : "Valor fixo da Tabela 3-1 para o nível atual. O valor é atualizado automaticamente ao subir ou descer de nível, até você mudar o dinheiro à mão."
            : "No 1º nível, role 4d6 e some os resultados para determinar o dinheiro inicial."}
        </SheetHelper>
        {characterLevel === 1 ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={actions.rollInitialMoney}>
              <DicesIcon />
              Rolar 4d6 T$
            </Button>
            {initialMoney !== null && (
              <div className="grid">
                <strong>
                  Saldo inicial: T$ {initialMoney + originMoneyBonus}
                </strong>
                {initialMoneyDice && (
                  <small className="text-muted-foreground">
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
        ) : fixedByTable ? (
          <strong>
            Saldo inicial: T$ {(tableMoney ?? 0) + originMoneyBonus}
          </strong>
        ) : (
          <NumberField
            label={
              <>Saldo inicial (T$ {(initialMoney ?? 0) + originMoneyBonus})</>
            }
            min="0"
            step="1"
            value={initialMoney ?? ""}
            onChange={(event) =>
              actions.setInitialMoney({
                level: characterLevel,
                value: Math.max(0, Number(event.target.value) || 0),
                adjusted: true,
              })
            }
          />
        )}
        {characterLevel === 1 && initialMoney === null && (
          <SheetHelper>
            Ao retornar ao 1º nível, o saldo é zerado para uma nova rolagem de
            4d6.
          </SheetHelper>
        )}
      </SheetSubSection>
    </SheetSection>
  );
}

export default EquipmentSection;
