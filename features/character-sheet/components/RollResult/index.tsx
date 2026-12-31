import type { ReactNode } from "react";

import type { RollPart } from "@/features/character-sheet/lib/rules/attacks.ts";
import { signed } from "@/features/character-sheet/lib/labels.ts";

// Resultado de uma rolagem: o total, o que saiu nos dados e o que foi somado.
// Ponha dentro de um `role="status"` que já esteja na tela, para o leitor de tela
// anunciar cada rolagem.
function RollResult({
  label,
  total,
  dice,
  parts = [],
  note,
}: {
  label: string;
  total: number;
  dice: readonly number[];
  parts?: readonly RollPart[];
  note?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border bg-muted/40 p-3 text-center">
      <span className="text-sm text-muted-foreground">{label}</span>
      <strong className="text-4xl text-primary tabular-nums">{total}</strong>
      <span className="text-sm">
        {dice.length === 1 ? "Dado" : "Dados"}: {dice.join(", ") || "nenhum"}
        {parts
          .filter(({ value }) => value !== 0)
          .map(({ label, value }) => `, ${label} ${signed(value)}`)}
      </span>
      {note && <strong className="text-sm">{note}</strong>}
    </div>
  );
}

export default RollResult;
