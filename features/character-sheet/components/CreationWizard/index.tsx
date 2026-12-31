"use client";

import { useMemo, useState } from "react";

import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import SelectField from "@/components/SelectField";
import WarningList from "@/components/WarningList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import AttributeSection from "@/features/character-sheet/components/AttributeSection";
import CharacterSummary from "@/features/character-sheet/components/CharacterSummary";
import DeitySection from "@/features/character-sheet/components/DeitySection";
import EquipmentSection from "@/features/character-sheet/components/EquipmentSection";
import AgeSection from "@/features/character-sheet/components/AgeSection";
import IdentitySection from "@/features/character-sheet/components/IdentitySection";
import PartnerPicker from "@/features/character-sheet/components/PartnerPicker";
import OriginSection from "@/features/character-sheet/components/OriginSection";
import RaceClassOriginSection from "@/features/character-sheet/components/RaceClassOriginSection";
import SheetSection from "@/features/character-sheet/components/SheetSection";
import RaceAttributeSection from "@/features/character-sheet/components/RaceAttributeSection";
import RaceSection from "@/features/character-sheet/components/RaceSection";
import SourceFilter from "@/features/character-sheet/components/SourceFilter";
import SkillPicker from "@/features/character-sheet/components/SkillPicker";
import WizardDialog from "@/features/character-sheet/components/WizardDialog";
import { MAX_CHARACTER_LEVEL } from "@/features/character-sheet/lib/rules/constants.ts";
import type {
  CharacterDraft,
  PartnerSelection,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { hasPartners } from "@/features/character-sheet/lib/rules/partners.ts";
import {
  getCreationSteps,
  canAdvanceFrom,
  groupErrorsByStep,
} from "@/features/character-sheet/lib/creation-steps.ts";

import { getCreationLevel } from "@/features/character-sheet/lib/creation-level.ts";

const MONEY_ERROR = "Role os 4d6 do dinheiro inicial para continuar.";

type PartnersStepProps = {
  character: CharacterCreation;
  creationLevel: number;
};

function PartnersStep({ character, creationLevel }: PartnersStepProps) {
  const { draft, actions, progressionSummary, getFieldErrors } = character;
  const shared = {
    draft,
    level: creationLevel,
    classLevels: progressionSummary?.classLevels,
    onChange: (next: PartnerSelection[]) => actions.set("partners", next),
    onOriginChange: (next: CharacterDraft["originPartners"]) =>
      actions.set("originPartners", next),
    grantedEntries: (progressionSummary?.partnerEntries || []).filter(
      (entry) => entry.fromGrant,
    ),
    grantedPartners: draft.grantedPartners || {},
    onGrantedChange: (next: CharacterDraft["grantedPartners"]) =>
      actions.set("grantedPartners", next),
    errors: getFieldErrors("partners"),
  };

  return (
    <>
      <SheetSection
        title="Parceiros"
        description="Aliados que auxiliam o personagem com bônus (Tormenta20, p. 260). Passo opcional: dá para pular e voltar depois."
      >
        <PartnerPicker {...shared} kind="partner" />
      </SheetSection>
      <SheetSection
        title="Montaria"
        description="Montarias são parceiros e contam no limite. Os bônus só entram na ficha enquanto estiver montado."
      >
        <PartnerPicker {...shared} kind="mount" />
      </SheetSection>
    </>
  );
}

type StepContentProps = {
  stepId: string;
  character: CharacterCreation;
  startLevel: number;
  creationLevel: number;
  editing: boolean;
  moneyError: string;
  onStartLevelChange?: (level: number) => void;
};

function StepContent({
  stepId,
  character,
  startLevel,
  creationLevel,
  editing,
  moneyError,
  onStartLevelChange,
}: StepContentProps) {
  switch (stepId) {
    case "basics":
      return (
        <>
          <IdentitySection character={character} />
          {onStartLevelChange && (
            <SheetSection
              title="Nível inicial"
              description="Comece em um nível maior que 1: depois de concluir a ficha você escolhe a classe e as escolhas de cada nível."
            >
              <SelectField
                label="Nível inicial"
                value={startLevel}
                onChange={(event) =>
                  onStartLevelChange(Number(event.target.value))
                }
              >
                {Array.from(
                  { length: MAX_CHARACTER_LEVEL },
                  (_, i) => i + 1,
                ).map((value) => (
                  <option key={value} value={value}>
                    Nível {value}
                  </option>
                ))}
              </SelectField>
            </SheetSection>
          )}
          <SourceFilter />
          <RaceClassOriginSection character={character} />
          <AgeSection character={character} />
        </>
      );
    case "attributes":
      return (
        <>
          <AttributeSection character={character} />
          <RaceAttributeSection character={character} />
        </>
      );
    case "race":
      return (
        <SheetSection
          title="Escolhas da raça"
          description="Habilidades e perícias que a raça concede."
        >
          <RaceSection character={character} />
        </SheetSection>
      );
    case "skills":
      return <SkillPicker character={character} />;
    case "origin":
      return <OriginSection character={character} startLevel={startLevel} />;
    case "deity":
      return <DeitySection character={character} />;
    case "equipment":
      return (
        <EquipmentSection
          character={character}
          level={creationLevel}
          editing={editing}
          moneyError={moneyError}
        />
      );
    case "partners":
      return (
        <PartnersStep character={character} creationLevel={creationLevel} />
      );
    default:
      return <CharacterSummary character={character} />;
  }
}

type CreationWizardProps = {
  character: CharacterCreation;
  initialStepId: string;
  editing?: boolean;
  startLevel?: number;
  onStartLevelChange: (level: number) => void;
  onCancel: () => void;
  onFinish: () => void;
};

// Passo a passo de criação em tela cheia. Só avança quando a etapa atual não
// tem pendências; é possível voltar e refazer qualquer etapa já liberada.
function CreationWizard({
  character,
  initialStepId,
  editing = false,
  startLevel = 1,
  onStartLevelChange,
  onCancel,
  onFinish,
}: CreationWizardProps) {
  const { progressionErrors } = character;
  // Pelo id, e não pela posição: quando uma etapa surge ou some, a pessoa
  // continua onde estava.
  const [stepId, setStepId] = useState(initialStepId);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const creationLevel = getCreationLevel({
    startLevel,
    ageBracket: character.draft.ageBracket,
    progressionLevel: character.progressionSummary?.characterLevel,
    editing,
  });
  // No 1º nível o dinheiro inicial vem de uma rolagem de 4d6, obrigatória
  // para concluir a criação; do 2º em diante vale a Tabela 3-1.
  const needsMoneyRoll =
    !editing &&
    creationLevel === 1 &&
    !(
      character.initialMoneyState?.level === 1 &&
      typeof character.initialMoneyState.value === "number"
    );
  const issues = useMemo(
    () => [
      ...character.issues,
      ...(needsMoneyRoll ? [{ field: "money", message: MONEY_ERROR }] : []),
    ],
    [character.issues, needsMoneyRoll],
  );
  // Quem está na etapa continua nela ao remover o último parceiro.
  const showPartners =
    stepId === "partners" ||
    hasPartners({
      ...character.draft,
      partnerEntries: character.progressionSummary?.partnerEntries,
    });
  const steps = useMemo(
    () =>
      getCreationSteps(character.draft.raceId, {
        ageBracket: character.draft.ageBracket,
        level: creationLevel,
        showPartners,
      }),
    [
      character.draft.raceId,
      character.draft.ageBracket,
      creationLevel,
      showPartners,
    ],
  );
  const groups = groupErrorsByStep(issues, steps);
  const stepIndex = Math.max(
    0,
    steps.findIndex(({ id }) => id === stepId),
  );
  const step = steps[stepIndex]!;
  const isLast = step.id === "review";
  const stepErrors = isLast
    ? [...new Set([...Object.values(groups).flat(), ...progressionErrors])]
    : groups[step.id]!;
  const canAdvance = canAdvanceFrom(
    stepIndex,
    issues,
    progressionErrors,
    steps,
  );

  // Uma etapa à frente só é acessível se todas as anteriores estão liberadas.
  function isReachable(index: number) {
    if (index <= stepIndex) {
      return true;
    }

    return steps
      .slice(0, index)
      .every((_, previous) => canAdvanceFrom(previous, issues, [], steps));
  }

  // Editando, as escolhas já estão na ficha: fechar não perde nada.
  function handleExit() {
    if (editing) {
      onCancel();
    } else {
      setConfirmingCancel(true);
    }
  }

  return (
    <WizardDialog
      title={editing ? "Editar personagem" : "Criação de personagem"}
      steps={steps.map((candidate, index) => {
        const complete = canAdvanceFrom(index, issues, [], steps);
        const visited = index < stepIndex || editing;
        const reachable = isReachable(index);

        return {
          id: candidate.id,
          label: candidate.label,
          done:
            visited &&
            index !== stepIndex &&
            complete &&
            reachable &&
            index < steps.length - 1,
          pending: visited && index !== stepIndex && !complete,
          disabled: !reachable,
        };
      })}
      currentId={step.id}
      onSelect={setStepId}
      scrollKey={step.id}
      // Na revisão não há campos.
      contentLabel={isLast ? "Revisão da ficha" : undefined}
      onExit={handleExit}
      footer={
        <>
          <Button variant="outline" className="mr-auto" onClick={handleExit}>
            {editing ? "Fechar" : "Cancelar"}
          </Button>
          {!canAdvance && (
            <span
              className="text-sm font-medium text-destructive max-sm:order-first max-sm:w-full max-sm:text-center"
              aria-live="polite"
            >
              {stepErrors.length || 1} pendência(s) nesta etapa
            </span>
          )}
          <Button
            variant="outline"
            disabled={stepIndex === 0}
            focusableWhenDisabled
            onClick={() => setStepId(steps[stepIndex - 1]!.id)}
          >
            Voltar
          </Button>
          {isLast ? (
            <Button disabled={!canAdvance} onClick={onFinish}>
              Concluir ficha
            </Button>
          ) : (
            <Button
              disabled={!canAdvance}
              onClick={() => setStepId(steps[stepIndex + 1]!.id)}
            >
              Próximo
            </Button>
          )}
          <ConfirmDialog
            open={confirmingCancel}
            onOpenChange={setConfirmingCancel}
            title="Descartar a ficha em andamento?"
            confirmLabel="Descartar"
            cancelLabel="Continuar editando"
            onConfirm={onCancel}
            destructive
          >
            As escolhas feitas até aqui serão apagadas.
          </ConfirmDialog>
        </>
      }
    >
      {/* Na revisão, as pendências vêm antes do resumo: depois dos cards
          ficariam fora da vista. */}
      {!canAdvance && isLast && (
        <WarningList title="Ainda há pendências na ficha" items={stepErrors} />
      )}
      <StepContent
        stepId={step.id}
        character={character}
        startLevel={startLevel}
        creationLevel={creationLevel}
        moneyError={needsMoneyRoll && character.hasStarted ? MONEY_ERROR : ""}
        editing={editing}
        onStartLevelChange={editing ? undefined : onStartLevelChange}
      />
      {!canAdvance && !isLast && (
        <WarningList
          title="Resolva as pendências para continuar"
          items={stepErrors}
        />
      )}
    </WizardDialog>
  );
}

export default CreationWizard;
