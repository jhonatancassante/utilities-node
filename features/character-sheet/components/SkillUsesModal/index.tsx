import { Badge } from "@/components/ui/badge";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import { getSkillUses } from "@/features/character-sheet/lib/rules/data/skill-uses.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

function SkillUsesModal({
  skillId,
  onClose,
}: {
  skillId: string;
  onClose: () => void;
}) {
  const skill = skills[skillId];
  const uses = getSkillUses(skillId);

  return (
    <GuideDialog
      title={`Usos de ${skill?.name || "perícia"}`}
      onClose={onClose}
    >
      {uses.length === 0 ? (
        <p>Sem usos cadastrados para esta perícia.</p>
      ) : (
        <ul className="grid divide-y">
          {uses.map((use) => (
            <li
              className="grid gap-1.5 py-3 first:pt-0 last:pb-0"
              key={use.name}
            >
              <div className="flex flex-wrap items-center gap-2">
                <strong>{use.name}</strong>
                {use.cd && (
                  <Badge variant="secondary">
                    {/^\d/.test(use.cd)
                      ? `CD ${use.cd}`
                      : use.cd.charAt(0).toUpperCase() + use.cd.slice(1)}
                  </Badge>
                )}
                {use.trainedOnly && (
                  <Badge variant="outline">Apenas treinado</Badge>
                )}
              </div>
              <p className="leading-relaxed text-muted-foreground">
                {use.summary}
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">
        Resumo para consulta rápida, conferido com o Capítulo 2 do livro. As
        regras completas estão lá.
      </p>
    </GuideDialog>
  );
}

export default SkillUsesModal;
