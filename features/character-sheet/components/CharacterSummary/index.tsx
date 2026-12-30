import type { ReactNode } from "react";
import { CheckIcon, GraduationCapIcon, ShieldIcon } from "lucide-react";

import Hint from "@/components/Hint";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

function SummaryCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card size="sm" className="shrink-0">
      <CardHeader>
        <CardTitle className="font-semibold">
          <h3>{title}</h3>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function NameList({ names }: { names: string[] }) {
  return (
    <ul className="list-disc space-y-1 gap-x-6 pl-5 sm:columns-2">
      {names.map((name, index) => (
        <li key={`${name}-${index}`}>{name}</li>
      ))}
    </ul>
  );
}

function CharacterSummary({ character }: { character: CharacterCreation }) {
  const { draft, view, selectedRace, selectedDeity } = character;
  const {
    raceFeatureNames,
    summaryAttributes,
    summaryHitPoints,
    summaryMana,
    summaryDefense,
    summaryEquipmentLoad,
    summaryLevel,
    summaryClassLabel,
    summarySkillRows,
    summaryClassFeatureNames,
    summaryPowerNames,
  } = view;

  return (
    <>
      <div>
        <h2 className="text-2xl font-semibold wrap-anywhere">
          {draft.name.trim() || "Personagem sem nome"}
        </h2>
        <p className="text-muted-foreground">
          {selectedRace?.name || "Raça"} · {summaryClassLabel}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Pontos de vida" value={summaryHitPoints ?? "—"} />
        <StatCard label="Pontos de mana" value={summaryMana ?? "—"} />
        <StatCard label="Defesa" value={summaryDefense ?? "—"} />
        <StatCard
          label="Carga"
          value={
            summaryEquipmentLoad
              ? `${summaryEquipmentLoad.carriedSpaces}/${summaryEquipmentLoad.carryingCapacity}`
              : "—"
          }
        />
        <StatCard label="Nível" value={summaryLevel} />
      </div>
      <SummaryCard title="Atributos finais">
        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {ATTRIBUTE_IDS.map((attribute) => (
            <li key={attribute} className="flex justify-between gap-2">
              {ATTRIBUTE_LABELS[attribute]}
              <strong className="tabular-nums">
                {summaryAttributes
                  ? signed(summaryAttributes[attribute]!)
                  : "—"}
              </strong>
            </li>
          ))}
        </ul>
      </SummaryCard>
      <SummaryCard title="Perícias">
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {summarySkillRows.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center gap-1.5 border-b py-1.5"
            >
              {skill.trained ? (
                <CheckIcon
                  role="img"
                  className="size-4 shrink-0 text-success"
                  aria-label="Treinada:"
                />
              ) : (
                <span
                  role="img"
                  className="size-4 shrink-0"
                  aria-label="Não treinada:"
                />
              )}
              <span className={skill.trained ? "font-medium" : ""}>
                {skill.name}
              </span>
              {skill.trainedOnly && (
                <Hint label="Exige treinamento">
                  <GraduationCapIcon
                    role="img"
                    className="size-3.5 shrink-0 text-muted-foreground"
                    aria-label="Exige treinamento"
                  />
                </Hint>
              )}
              {skills[skill.id]?.armorPenalty && (
                <Hint label="Sofre penalidade de armadura">
                  <ShieldIcon
                    role="img"
                    className="size-3.5 shrink-0 text-muted-foreground"
                    aria-label="Sofre penalidade de armadura"
                  />
                </Hint>
              )}
              <strong className="ml-auto tabular-nums">
                {skill.score === null || skill.score === undefined
                  ? "—"
                  : signed(skill.score)}
              </strong>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CheckIcon className="size-3.5 text-success" />
            Treinada
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCapIcon className="size-3.5" />
            Exige treinamento
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldIcon className="size-3.5" />
            Sofre penalidade de armadura
          </span>
        </p>
      </SummaryCard>
      <SummaryCard title="Habilidades raciais">
        <NameList names={raceFeatureNames} />
      </SummaryCard>
      <SummaryCard title="Habilidades de classe">
        <NameList names={summaryClassFeatureNames} />
      </SummaryCard>
      <SummaryCard title="Benefícios e poderes escolhidos">
        {summaryPowerNames.length ? (
          <NameList names={summaryPowerNames} />
        ) : (
          <p className="text-muted-foreground">
            Os benefícios escolhidos aparecerão aqui.
          </p>
        )}
      </SummaryCard>
      {draft.deityId && (
        <SummaryCard title="Devoção">
          <p>{selectedDeity?.name}</p>
        </SummaryCard>
      )}
      <p className="text-xs text-muted-foreground">
        Cálculos e requisitos são consultados no motor de regras da edição Jogo
        do Ano v1.3. A ficha inicial pode ser evoluída na seção de progressão
        logo abaixo.
      </p>
    </>
  );
}

export default CharacterSummary;
