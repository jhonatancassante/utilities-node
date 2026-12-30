import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import SelectField from "@/components/SelectField";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { SheetHelper } from "@/features/character-sheet/components/SheetSection";
import {
  DIVINE_STATUS_RANGE,
  divineChallenges,
  divineStatusDescriptions,
  maxDivineGifts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";

// Jogar como um deus menor (Deuses de Arton, pp. 233–237): o personagem perde
// a devoção, vira devoto de si mesmo e passa a escolher dádivas nos níveis.
function MinorGodFields({
  draft,
  actions,
}: Pick<CharacterCreation, "draft" | "actions">) {
  const status = draft.divineStatus || 0;
  const statusOptions = Array.from(
    { length: DIVINE_STATUS_RANGE.maximum },
    (_, index) => index + 1,
  );

  return (
    <>
      <CheckboxField
        checked={status > 0}
        onChange={(checked) => {
          actions.set("divineStatus", checked ? 1 : 0);
          if (checked) {
            actions.set("deityId", "");
            actions.set("deityPowers", []);
          }
        }}
      >
        Deus menor (mortal ascendido) — o personagem é a própria divindade
      </CheckboxField>
      {status > 0 && (
        <>
          <SelectField
            label="Status divino"
            value={String(status)}
            onChange={(event) =>
              actions.set("divineStatus", Number(event.target.value))
            }
          >
            {statusOptions.map((value) => (
              <option key={value} value={value}>
                Status {value}
              </option>
            ))}
          </SelectField>
          <SheetHelper>
            {divineStatusDescriptions[status]} Pode ter até{" "}
            {maxDivineGifts(status)} dádivas, escolhidas nos níveis como “Dádiva
            divina”. O personagem perde qualquer devoção e é devoto de si mesmo.
            A ascensão e o aumento de status vêm de buscas (duas recompensas) e
            o mestre decide quando acontecem.
          </SheetHelper>
          <Accordion>
            <AccordionItem value="challenges">
              <AccordionTrigger className="py-1">
                Desafios divinos (1d10 + status, a cada tempo entre aventuras)
              </AccordionTrigger>
              <AccordionContent className="pt-2 pb-0">
                <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                  {divineChallenges.map((challenge) => (
                    <li key={challenge.id}>
                      <strong>
                        {challenge.minimum}
                        {challenge.maximum === Infinity
                          ? "+"
                          : challenge.maximum !== challenge.minimum
                            ? ` a ${challenge.maximum}`
                            : ""}
                        . {challenge.name}.
                      </strong>{" "}
                      {challenge.description}
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </>
      )}
    </>
  );
}

export default MinorGodFields;
