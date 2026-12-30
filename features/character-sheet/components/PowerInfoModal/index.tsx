import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import { getPowerName } from "@/features/character-sheet/lib/labels.ts";
import { getPowerDescription } from "@/features/character-sheet/lib/sheet-view.ts";

// Descrição completa de um poder, aberta pelo "?" das listas de poderes.
function PowerInfoModal({
  powerId,
  description,
  onClose,
}: {
  powerId: string;
  description?: string;
  onClose: () => void;
}) {
  return (
    <GuideDialog title={getPowerName(powerId)} onClose={onClose}>
      <p className="leading-relaxed whitespace-pre-line">
        {description ||
          getPowerDescription(powerId) ||
          "Sem descrição cadastrada para este poder."}
      </p>
    </GuideDialog>
  );
}

export default PowerInfoModal;
