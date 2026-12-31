"use client";

import { useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import FactList from "@/features/character-sheet/components/FactList";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import NumberField from "@/features/character-sheet/components/NumberField";
import {
  characterLevels,
  getCharacterLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";

const formatXp = (value: number) => `${value.toLocaleString("pt-BR")} XP`;

// Diz o nível de quem tem certa experiência e quanto falta para o próximo.
function ExperienceDialog({
  level,
  onLevelUp,
  onClose,
}: {
  level: number;
  onLevelUp?: () => void;
  onClose: () => void;
}) {
  const [experience, setExperience] = useState("");
  const total = Math.max(0, Math.trunc(Number(experience)) || 0);
  const reached = getCharacterLevel(total);
  const next = characterLevels.find((entry) => entry.level === reached + 1);

  return (
    <GuideDialog
      title="Experiência"
      regionLabel="Experiência"
      onClose={onClose}
      footer={
        onLevelUp &&
        experience &&
        reached > level && (
          <Button
            onClick={() => {
              onClose();
              onLevelUp();
            }}
          >
            <ArrowUpIcon />
            Subir para o nível {level + 1}
          </Button>
        )
      }
    >
      <NumberField
        label="Total de experiência do personagem"
        min={0}
        value={experience}
        placeholder="Ex.: 3000"
        onChange={(event) => setExperience(event.target.value)}
      />
      {experience && (
        <div role="status">
          <FactList
            facts={[
              ["Nível com essa experiência", String(reached)],
              ["Nível da ficha", String(level)],
              next
                ? [
                    `Falta para o nível ${next.level}`,
                    formatXp(next.experience - total),
                  ]
                : ["Próximo nível", "20 é o último"],
            ]}
          />
          {reached > level && (
            <p className="mt-2 font-medium">
              O personagem já pode subir de nível.
            </p>
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        A ficha não guarda este número: ela mostra a experiência mínima do nível
        atual.
      </p>
    </GuideDialog>
  );
}

export default ExperienceDialog;
