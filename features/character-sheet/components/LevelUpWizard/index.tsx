"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import WarningList from "@/components/WarningList";
import useDialogFocus from "@/hooks/use-dialog-focus.ts";
import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import ClassLevelChoices from "@/features/character-sheet/components/ClassLevelChoices";
import LevelPowerFields from "@/features/character-sheet/components/LevelPowerFields";
import PartnersSection from "@/features/character-sheet/components/PartnersSection";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import SpellPicker from "@/features/character-sheet/components/SpellPicker";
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

import styles from "./index.module.css";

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
    <button
      type="button"
      className={
        selected
          ? `${styles.classCard} ${styles.classSelected}`
          : styles.classCard
      }
      aria-pressed={selected}
      onClick={() => onSelect(classId)}
    >
      <span className={styles.className}>
        {characterClass.name}
        <SourceBadge source={characterClass.source} />
        {levelInClass > 0 && (
          <span className={styles.levelChip}>Nível {levelInClass}</span>
        )}
      </span>
      <small>
        PV/nível: +{gains.hitPoints} | PM/nível: +{gains.mana}
      </small>
    </button>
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
  const dialogRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Ao trocar de etapa ou de nível, o conteúdo volta ao topo.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step, done]);

  useDialogFocus(dialogRef, { onEscape: () => setConfirmingCancel(true) });

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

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
    <div className={styles.overlay}>
      <section
        className={styles.wizard}
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-up-title"
      >
        <header className={styles.header}>
          <h2 id="level-up-title">
            Progressão de nível — Nível {characterLevel}
          </h2>
          <p>
            Progresso geral: nível {characterLevel} de {targetLevel}
          </p>
          <ol className={styles.stepper}>
            {LEVEL_UP_STEPS.map((candidate, candidateIndex) => (
              <li
                key={candidate.id}
                className={
                  candidateIndex === step
                    ? `${styles.step} ${styles.stepCurrent}`
                    : styles.step
                }
                aria-current={candidateIndex === step ? "step" : undefined}
              >
                <span className={styles.stepNumber}>{candidateIndex + 1}</span>
                <span className={styles.stepLabel}>{candidate.label}</span>
              </li>
            ))}
          </ol>
        </header>

        <div className={styles.body} ref={bodyRef}>
          {step === 0 && (
            <>
              <h3>Escolha a classe para este nível</h3>
              {existingClassIds.length > 0 && (
                <div className={styles.group}>
                  <span className={styles.groupTitle}>Suas classes atuais</span>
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
              <div className={styles.group}>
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
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3>
                {classes[level.classId]?.name} — {level.classLevel}º nível de
                classe
              </h3>
              <ul className={styles.gains}>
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
              <h4>Habilidades deste nível</h4>
              {features.length > 0 ? (
                <ul className={styles.features}>
                  {features.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              ) : (
                <p className={styles.muted}>
                  Nenhuma habilidade nova de classe neste nível.
                </p>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <h3>Escolhas do nível {characterLevel}</h3>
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
            </>
          )}

          {isLastStep && !canAdvance && (
            <WarningList
              title="Resolva as pendências para concluir o nível"
              items={progression.errors}
            />
          )}
        </div>

        <footer className={styles.footer}>
          {confirmingCancel ? (
            <div className={styles.confirm} role="alert">
              <span>
                Desfazer {done + 1 > 1 ? "os níveis" : "o nível"} adicionado(s)?
              </span>
              <Button variant="destructive" onClick={handleCancel}>
                Desfazer
              </Button>
              <Button
                variant="outline"
                onClick={() => setConfirmingCancel(false)}
              >
                Continuar
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setConfirmingCancel(true)}>
              Cancelar
            </Button>
          )}
          <div className={styles.navigation}>
            <Button
              variant="outline"
              disabled={step === 0}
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
          </div>
        </footer>
      </section>
    </div>
  );
}

export default LevelUpWizard;
