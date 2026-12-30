import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import type { ChoiceGuide } from "@/features/character-sheet/lib/choice-guide.ts";

function EntryList({
  entries,
}: Pick<ChoiceGuide["groups"][number], "entries">) {
  return (
    <ul className="grid gap-3">
      {entries.map(({ name, badge, description }, index) => (
        <li key={index} className="leading-relaxed">
          {name && (
            <strong>
              {name}
              {badge && (
                <Badge variant="secondary" className="ml-2 align-middle">
                  {badge}
                </Badge>
              )}
            </strong>
          )}
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

type ChoiceGuideModalProps = {
  option: {
    name: string;
    guide: ChoiceGuide;
    unavailableReason?: string | null;
  };
  onClose: () => void;
  onChoose?: () => void;
};

// Guia completo de uma raça, classe, origem ou divindade (`option.guide`, de
// `lib/choice-guide.ts`). Sem `onChoose`, serve só para consulta.
function ChoiceGuideModal({
  option,
  onClose,
  onChoose,
}: ChoiceGuideModalProps) {
  const { description, facts, groups } = option.guide;

  return (
    <GuideDialog
      title={option.name}
      onClose={onClose}
      footer={
        onChoose && (
          <Button className="w-full sm:w-auto" onClick={onChoose}>
            Escolher {option.name}
          </Button>
        )
      }
    >
      <p className="leading-relaxed">{description}</p>
      {option.unavailableReason && (
        <p className="font-medium text-destructive">
          {option.unavailableReason}
        </p>
      )}
      <dl className="grid gap-2 rounded-lg bg-muted p-4">
        {facts.map(([label, value]) => (
          <div
            key={label}
            className="grid gap-x-3 sm:grid-cols-[--spacing(40)_minmax(0,1fr)]"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {groups
        .filter(({ entries, empty }) => entries.length > 0 || empty)
        .map(({ label, entries, empty, collapsed }) =>
          collapsed ? (
            <Accordion key={label}>
              <AccordionItem value={label}>
                <AccordionTrigger className="py-0 text-base font-semibold">
                  {label}
                </AccordionTrigger>
                <AccordionContent className="pt-3">
                  <EntryList entries={entries} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ) : (
            <section className="grid gap-2.5" key={label}>
              <h3 className="text-base font-semibold">{label}</h3>
              {entries.length > 0 ? (
                <EntryList entries={entries} />
              ) : (
                <p className="text-muted-foreground">{empty}</p>
              )}
            </section>
          ),
        )}
    </GuideDialog>
  );
}

export default ChoiceGuideModal;
