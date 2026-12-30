"use client";

import { useState } from "react";
import { CircleCheckIcon, PlusIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import WarningList from "@/components/WarningList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  MAX_CHARACTER_LEVEL,
} from "@/features/character-sheet/lib/rules/constants.ts";
import PartnersSection from "@/features/character-sheet/components/PartnersSection";
import DevotionNotices from "@/features/character-sheet/components/DevotionNotices";
import LevelCard from "@/features/character-sheet/components/LevelCard";
import LevelUpWizard from "@/features/character-sheet/components/LevelUpWizard";
import ProgressionOverview from "@/features/character-sheet/components/ProgressionOverview";
import SheetSection from "@/features/character-sheet/components/SheetSection";
import SpellPicker from "@/features/character-sheet/components/SpellPicker";
import useCharacterProgression from "@/features/character-sheet/hooks/use-character-progression.ts";

// Pedido de subir `count` níveis; cada pedido novo tem outro `id`.
export type LevelUpRequest = { id: number; count: number };

type CharacterProgressionProps = Parameters<
  typeof useCharacterProgression
>[0] & { levelUpRequest: LevelUpRequest | null; onEditDeity: () => void };

function CharacterProgression({
  levelUpRequest,
  onEditDeity,
  ...props
}: CharacterProgressionProps) {
  const progress = useCharacterProgression(props);
  const [levelUp, setLevelUp] = useState<{
    startLength: number;
    total: number;
  } | null>(null);
  const [lastAddedLevel, setLastAddedLevel] = useState<number | null>(null);
  // O pedido que já existia na montagem é da ficha que estava aberta antes.
  const [handledRequestId, setHandledRequestId] = useState(levelUpRequest?.id);
  const {
    draft,
    progression,
    currentAttributes,
    levels,
    setLevels,
    showProgression,
    setShowProgression,
  } = progress;

  // Um pedido de subir de nível (botão da ficha ou nível inicial maior que 1)
  // abre o modal acrescentando o primeiro nível novo. O pedido é tratado uma
  // única vez, ajustando o estado durante a renderização.
  if (levelUpRequest && handledRequestId !== levelUpRequest.id) {
    setHandledRequestId(levelUpRequest.id);

    if (levels.length < MAX_CHARACTER_LEVEL) {
      setLevels((current) => [
        ...current,
        { classId: current[current.length - 1]?.classId || draft.classId },
      ]);
      setLevelUp({
        startLength: levels.length,
        total: Math.min(
          levelUpRequest.count,
          MAX_CHARACTER_LEVEL - levels.length,
        ),
      });
    }
  }

  return (
    <>
      <SheetSection
        title="Evolução do personagem"
        description="Registre cada nível na ordem em que foi adquirido. A classe inicial vem da ficha criada acima; níveis posteriores podem avançar a classe atual ou iniciar uma nova classe."
      >
        <Button
          variant="outline"
          className="self-start"
          aria-expanded={showProgression}
          onClick={() => setShowProgression((current) => !current)}
        >
          {showProgression ? "Ocultar níveis" : "Ver e editar todos os níveis"}
        </Button>

        {showProgression && (
          <>
            <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted px-4 py-3 lg:grid-cols-4">
              {[
                ["Nível total", `${progression.characterLevel}/20`],
                ["PV máximos", progression.stats?.maximumHitPoints ?? "—"],
                ["PM máximos", progression.stats?.maximumMana ?? "—"],
                ["Defesa", progression.stats?.defense ?? "—"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-xl font-semibold tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col gap-3 empty:hidden">
              {levels.slice(1).map((entry, visibleIndex) => (
                <LevelCard
                  key={visibleIndex + 1}
                  progress={progress}
                  entry={entry}
                  index={visibleIndex + 1}
                  defaultOpen={visibleIndex + 1 === lastAddedLevel}
                />
              ))}
            </div>
            <Button
              variant="outline"
              className="self-start"
              disabled={levels.length >= 20}
              onClick={() => {
                setLastAddedLevel(levels.length);
                setLevels((current) => [
                  ...current,
                  {
                    classId:
                      current[current.length - 1]?.classId || draft.classId,
                  },
                ]);
              }}
            >
              <PlusIcon />
              Adicionar próximo nível
            </Button>

            <DevotionNotices progress={progress} onEditDeity={onEditDeity} />
            <PartnersSection progress={progress} defaultOpen={false} />
            <SpellPicker progress={progress} />
            <ProgressionOverview progress={progress} />

            {progression.valid ? (
              <Alert role="status">
                <CircleCheckIcon className="text-success" />
                <AlertTitle>Progressão válida</AlertTitle>
                <AlertDescription>
                  Atributos atualizados:{" "}
                  {ATTRIBUTE_IDS.map(
                    (id) =>
                      `${ATTRIBUTE_LABELS[id]} ${currentAttributes[id] ?? 0}`,
                  ).join(" · ")}
                </AlertDescription>
              </Alert>
            ) : (
              <WarningList
                title="A progressão precisa de ajustes"
                items={progression.errors}
              />
            )}
          </>
        )}
      </SheetSection>
      {levelUp && (
        <LevelUpWizard
          progress={progress}
          total={levelUp.total}
          startLength={levelUp.startLength}
          onClose={() => setLevelUp(null)}
        />
      )}
    </>
  );
}

export default CharacterProgression;
