"use client";

import { useState } from "react";
import { CheckIcon } from "lucide-react";

import ConfirmDialog from "@/components/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import WarningList from "@/components/WarningList";
import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import ClassLevelChoices from "@/features/character-sheet/components/ClassLevelChoices";
import LevelPowerFields from "@/features/character-sheet/components/LevelPowerFields";
import PartnersSection from "@/features/character-sheet/components/PartnersSection";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import SheetSection from "@/features/character-sheet/components/SheetSection";
import SpellPicker from "@/features/character-sheet/components/SpellPicker";
import WizardDialog from "@/features/character-sheet/components/WizardDialog";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { buildLevelModel } from "@/features/character-sheet/lib/level-model.ts";
import {
  LEVEL_UP_STEPS,
  canAdvanceLevelUp,
  describeClassGains,
  featuresGainedAt,
  partnersChangeAtLevel,
  previousClassIds,
} from "@/features/character-sheet/lib/level-up.ts";
import { classOptions } from "@/features/character-sheet/lib/progression-options.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";

function ClassCard({
  classId,
  selected,
  levelInClass,
  onSelect,
}: {
  classId: string;
  selected: boolean;
  levelInClass: number;
  onSelect: (classId: string) => void;
}) {
  const characterClass = classes[classId]!;
  const gains = describeClassGains(classId)!;

  return (
    <Item
      size="sm"
      variant="outline"
      className="text-left hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary/5"
      render={
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => onSelect(classId)}
        />
      }
    >
      <ItemContent>
        <ItemTitle className="line-clamp-none">
          <span className="mr-1">
            {characterClass.name}
            <SourceBadge source={characterClass.source} />
          </span>
          {levelInClass > 0 && (
            <Badge variant="outline">Nível {levelInClass}</Badge>
          )}
        </ItemTitle>
        <ItemDescription>
          PV/nível: +{gains.hitPoints} | PM/nível: +{gains.mana}
        </ItemDescription>
      </ItemContent>
      {selected && <CheckIcon className="size-4 text-primary" />}
    </Item>
  );
}

// Modal de subir de nível: escolhe a classe, mostra os ganhos e pede as
// escolhas do nível. Repete o ciclo `total` vezes (usado também para o nível
// inicial maior que 1). Cancelar desfaz os níveis adicionados nesta sessão.
function LevelUpWizard({
  progress,
  total = 1,
  startLength,
  onClose,
}: {
  progress: CharacterProgressionState;
  total?: number;
  startLength: number;
  onClose: () => void;
}) {
  const { levels, setLevels, progression, handleClassChange, classLevels } =
    progress;
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(0);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const index = startLength + done;
  const entry = levels[index];

  if (!entry) {
    return null;
  }

  const characterLevel = index + 1;
  const level = buildLevelModel(progress, entry, index);
  const existingClassIds = previousClassIds(levels, index);
  const otherClasses = classOptions.filter(
    ({ id }) => !existingClassIds.includes(id),
  );
  const canAdvance = canAdvanceLevelUp(progression.errors);
  const isLastStep = step === LEVEL_UP_STEPS.length - 1;
  const isLastLevel = done + 1 >= total;
  const features = featuresGainedAt(
    progression.classFeaturesByLevel,
    characterLevel,
  );
  const targetLevel = startLength + total;

  function handleCancel() {
    setLevels((current) => current.slice(0, startLength));
    onClose();
  }

  function handleNext() {
    if (!isLastStep) {
      setStep((current) => current + 1);
      return;
    }

    if (isLastLevel) {
      onClose();
      return;
    }

    setLevels((current) => [
      ...current,
      { classId: current[current.length - 1]?.classId as string },
    ]);
    setDone((current) => current + 1);
    setStep(0);
  }

  return (
    <WizardDialog
      title={`Progressão de nível — Nível ${characterLevel}`}
      description={`Progresso geral: nível ${characterLevel} de ${targetLevel}`}
      steps={LEVEL_UP_STEPS.map((candidate, candidateIndex) => ({
        ...candidate,
        done: candidateIndex < step,
      }))}
      currentId={LEVEL_UP_STEPS[step]!.id}
      scrollKey={`${done}-${step}`}
      onExit={() => setConfirmingCancel(true)}
      footer={
        <>
          <Button
            variant="outline"
            className="mr-auto"
            onClick={() => setConfirmingCancel(true)}
          >
            Cancelar
          </Button>
          <Button
            variant="outline"
            disabled={step === 0}
            focusableWhenDisabled
            onClick={() => setStep((current) => current - 1)}
          >
            Voltar
          </Button>
          <Button disabled={isLastStep && !canAdvance} onClick={handleNext}>
            {isLastStep
              ? isLastLevel
                ? "Concluir"
                : "Próximo nível"
              : "Próximo"}
          </Button>
          <ConfirmDialog
            open={confirmingCancel}
            onOpenChange={setConfirmingCancel}
            title={
              done > 0
                ? "Desfazer os níveis adicionados?"
                : "Desfazer o nível adicionado?"
            }
            confirmLabel="Desfazer"
            cancelLabel="Continuar"
            onConfirm={handleCancel}
            destructive
          >
            {done > 0
              ? "Os níveis desta subida e as escolhas deles serão apagados."
              : "O nível desta subida e as escolhas dele serão apagados."}
          </ConfirmDialog>
        </>
      }
    >
      {step === 0 && (
        <SheetSection
          title="Escolha a classe para este nível"
          description="Continue numa classe que o personagem já tem ou comece uma nova."
        >
          {existingClassIds.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3>Suas classes atuais</h3>
              {existingClassIds.map((id) => (
                <ClassCard
                  key={id}
                  classId={id}
                  levelInClass={
                    (classLevels[id] || 0) - (entry.classId === id ? 1 : 0)
                  }
                  selected={entry.classId === id}
                  onSelect={(value) => handleClassChange(index, value)}
                />
              ))}
            </div>
          )}
          <PowerChoiceList
            label="Outras classes (multiclasse)"
            name="Outras classes"
            options={otherClasses.map(({ id, name }) => ({ id, name }))}
            selected={
              existingClassIds.includes(entry.classId)
                ? ""
                : entry.classId || ""
            }
            onChange={(value) => value && handleClassChange(index, value)}
            emptyLabel="Buscar outra classe"
          />
          {!existingClassIds.includes(entry.classId) && entry.classId && (
            <ClassCard
              classId={entry.classId}
              levelInClass={0}
              selected
              onSelect={(value) => handleClassChange(index, value)}
            />
          )}
        </SheetSection>
      )}

      {step === 1 && (
        <SheetSection
          title={`${classes[level.classId]?.name} — ${level.classLevel}º nível de classe`}
          description="O que o personagem ganha neste nível."
        >
          <ul className="list-disc space-y-1 pl-5">
            <li>
              PV: +{describeClassGains(level.classId)?.hitPoints} e o
              modificador de Constituição
            </li>
            <li>PM: +{describeClassGains(level.classId)?.mana}</li>
            <li>
              Totais após este nível:{" "}
              {progression.stats?.maximumHitPoints ?? "—"} PV,{" "}
              {progression.stats?.maximumMana ?? "—"} PM
            </li>
          </ul>
          <h3>Habilidades deste nível</h3>
          {features.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5">
              {features.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              Nenhuma habilidade nova de classe neste nível.
            </p>
          )}
        </SheetSection>
      )}

      {step === 2 && (
        <SheetSection
          title={`Escolhas do nível ${characterLevel}`}
          description="Poderes, magias e outras escolhas que este nível libera."
        >
          <LevelPowerFields progress={progress} level={level} />
          <ArcanistLevelChoices progress={progress} level={level} />
          <ClassLevelChoices progress={progress} level={level} />
          <SpellPicker progress={progress} />
          {partnersChangeAtLevel({
            characterLevel,
            classId: level.classId,
            classLevel: level.classLevel,
            errors: progression.errors,
          }) && <PartnersSection progress={progress} />}
        </SheetSection>
      )}

      {isLastStep && !canAdvance && (
        <WarningList
          title="Resolva as pendências para concluir o nível"
          items={progression.errors}
        />
      )}
    </WizardDialog>
  );
}

export default LevelUpWizard;
