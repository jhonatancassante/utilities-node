import HelpToggle from "@/components/HelpToggle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import { SheetSubSection } from "@/features/character-sheet/components/SheetSection";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { hunterTerrainOptions } from "@/features/character-sheet/lib/progression-options.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

function ProgressionOverview({
  progress,
}: {
  progress: Pick<CharacterProgressionState, "progression">;
}) {
  const { progression } = progress;

  return (
    <>
      {Object.keys(progression.explorerTerrainBonuses || {}).length > 0 && (
        <SheetSubSection>
          <h3>Bônus de Explorador por terreno</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(progression.explorerTerrainBonuses!).map(
              ([terrain, bonus]) => (
                <Badge variant="secondary" key={terrain}>
                  {hunterTerrainOptions.find(([id]) => id === terrain)?.[1] ||
                    terrain}
                  : +{bonus}
                </Badge>
              ),
            )}
          </div>
          <ProgressionNote>
            Aplicáveis à Defesa e a Acrobacia, Atletismo, Furtividade, Percepção
            e Sobrevivência quando estiver no terreno escolhido.
          </ProgressionNote>
        </SheetSubSection>
      )}

      <Accordion className="border-t">
        <AccordionItem value="skills">
          <AccordionTrigger className="font-semibold">
            Perícias na progressão
          </AccordionTrigger>
          <AccordionContent className="pb-0">
            <HelpToggle>
              O bônus acompanha o nível total do personagem; treinamentos
              adquiridos por poderes também são considerados.
            </HelpToggle>
            <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {Object.values(skills).map((skill) => {
                const score = progression.skillScores?.[skill.id];

                if (score === null || score === undefined) {
                  return null;
                }

                return (
                  <div
                    className="flex items-center justify-between gap-2 border-b py-2"
                    key={skill.id}
                  >
                    <span>
                      {skill.name}
                      <small className="block text-xs text-muted-foreground">
                        {progression.trainedSkills?.includes(skill.id)
                          ? "Treinada"
                          : "Não treinada"}
                      </small>
                    </span>
                    <strong className="tabular-nums">
                      {score > 0 ? "+" : ""}
                      {score}
                    </strong>
                  </div>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
}

export default ProgressionOverview;
