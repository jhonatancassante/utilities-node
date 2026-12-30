import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { getFeatureLabel } from "@/features/character-sheet/lib/labels.ts";
import { hunterTerrainOptions } from "@/features/character-sheet/lib/progression-options.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import type { LevelFeatureChoice } from "@/features/character-sheet/lib/rules/progression-validation.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

type LevelFeaturesProps = {
  progression: CharacterProgressionState["progression"];
  characterLevel: number;
};

function describeChoice(
  choice: LevelFeatureChoice,
  progression: LevelFeaturesProps["progression"],
) {
  if (choice.specialistSkillIds) {
    return `Especialista: ${choice.specialistSkillIds
      .map((id) => skills[id]?.name || id)
      .join(", ")}`;
  }
  if (choice.prototype) {
    if (choice.prototype.type === "superior-item") {
      return `Protótipo: ${choice.prototype.description}`;
    }
    const items = choice.prototype.items || [];
    const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0);

    return `Protótipo alquímico (${total} T$): ${items
      .map((item) => item.name)
      .filter(Boolean)
      .join(", ")}`;
  }
  if (choice.explorer) {
    const terrain =
      hunterTerrainOptions.find(
        ([id]) => id === choice.explorer!.terrainId,
      )?.[1] || choice.explorer.terrainId;

    return `Explorador: ${terrain} (${choice.explorer.mode === "improve" ? "bônus aprimorado" : "novo terreno"}; bônus atual +${progression.explorerTerrainBonuses?.[choice.explorer.terrainId!] || 0})`;
  }
  if (choice.variantChoice) {
    const variantChoice = classes[choice.classId]?.featureChoice;
    const optionName = variantChoice?.options.find(
      ({ id }) => id === choice.variantChoice!.value,
    )?.name;

    return `${variantChoice?.label || "Escolha"}: ${optionName || choice.variantChoice.value}`;
  }
  if (choice.knightPath) {
    return `Caminho do Cavaleiro: ${choice.knightPath === "bastion" ? "Bastião" : "Montaria"}`;
  }
  if (choice.paladinBlessing) {
    return `Bênção da Justiça: ${choice.paladinBlessing === "sacred-aegis" ? "Égide Sagrada" : "Montaria Sagrada"}`;
  }

  return "";
}

// Habilidades de classe recebidas em um nível, mostradas no próprio card do
// nível (logo após a classe escolhida).
function LevelFeatures({ progression, characterLevel }: LevelFeaturesProps) {
  const entry = (progression.classFeaturesByLevel || []).find(
    (item) => item.characterLevel === characterLevel,
  );
  const choices = (progression.classFeatureChoicesByLevel || [])
    .filter((choice) => choice.characterLevel === characterLevel)
    .map((choice) => describeChoice(choice, progression))
    .filter(Boolean);

  if (!entry) {
    return null;
  }

  return (
    <div className="grid gap-1 rounded-md bg-muted px-3 py-2.5 text-sm [&>span]:text-muted-foreground">
      <strong>Habilidades de classe adquiridas</strong>
      <span>
        {entry.features.length
          ? entry.features
              .map((feature) => getFeatureLabel(feature))
              .join(" · ")
          : "Nenhuma habilidade nova neste nível"}
      </span>
      {choices.map((description) => (
        <span key={description}>{description}</span>
      ))}
    </div>
  );
}

export default LevelFeatures;
