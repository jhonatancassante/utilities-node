import { Badge } from "@/components/ui/badge";
import { getSourceName } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Selo discreto que indica de qual livro vem uma raça, classe, poder ou magia.
// Não renderiza nada quando a origem é desconhecida.
function SourceBadge({ source }: { source?: string }) {
  const name = getSourceName(source!);

  return (
    name && (
      <Badge
        variant="secondary"
        className="ml-1.5 align-middle"
        title={`Fonte: ${name}`}
      >
        {name}
      </Badge>
    )
  );
}

export default SourceBadge;
