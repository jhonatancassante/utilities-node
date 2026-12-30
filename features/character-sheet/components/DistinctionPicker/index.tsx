import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionList,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import {
  getDistinctionChoiceIndex,
  getLevelDistinctionId,
} from "@/features/character-sheet/lib/rules/distinctions.ts";

const options = distinctionList.map(({ id, name, source }) => ({
  id,
  name,
  source,
}));

// Distinção do personagem, escolhida a partir do 5º nível (Deuses e Heróis de
// Arton). A admissão é narrativa e decidida em jogo; aqui só se registra o
// resultado. O nível da escolha mostra a lista; os níveis seguintes mostram a
// distinção já escolhida, bloqueada. Escolher num nível anterior troca a
// distinção de todos os seguintes. Os poderes dela saem da categoria "Poder de
// distinção" do nível.
function DistinctionPicker({
  progress,
  index,
}: {
  progress: CharacterProgressionState;
  index: number;
}) {
  const { levels, handleDistinctionChange } = progress;

  if (index + 1 < DISTINCTION_MINIMUM_LEVEL) {
    return null;
  }

  const chosenAt = getDistinctionChoiceIndex(levels);
  const locked = chosenAt >= 0 && chosenAt < index;
  const distinctionId = getLevelDistinctionId(levels, index);
  const distinction = distinctionList.find(({ id }) => id === distinctionId);

  return (
    <div className="flex flex-col gap-2">
      <PowerChoiceList
        label="Distinção"
        name="Distinção"
        options={options}
        selected={distinctionId}
        readOnly={locked}
        emptyLabel="Nenhuma distinção"
        searchPlaceholder="Buscar distinção..."
        onChange={(value) => handleDistinctionChange(index, value)}
      />
      {locked && distinction && (
        <ProgressionNote>
          Distinção escolhida no {chosenAt + 1}º nível. Para trocá-la, altere a
          escolha naquele nível.
        </ProgressionNote>
      )}
      {!locked && distinction && (
        <Accordion>
          <AccordionItem value="admission">
            <AccordionTrigger className="py-1">
              Admissão e Marca da Distinção
            </AccordionTrigger>
            <AccordionContent className="pt-2 pb-0 leading-relaxed">
              <p>{distinction.summary}</p>
              <p>
                <strong>Admissão.</strong> {distinction.admission}
              </p>
              <p>
                <strong>{distinction.mark.name}.</strong>{" "}
                {distinction.mark.description}
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
      {!distinction && (
        <ProgressionNote>
          A admissão acontece na história e o mestre tem a palavra final.
          Escolha aqui a distinção conquistada: a Marca vale de imediato e os
          poderes dela ficam disponíveis em “Poder de distinção”.
        </ProgressionNote>
      )}
    </div>
  );
}

export default DistinctionPicker;
