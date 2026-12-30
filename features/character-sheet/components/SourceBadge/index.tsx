import { Badge } from "@/components/ui/badge";
import { getSourceName } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Selo discreto que indica de qual livro vem uma raça, classe, poder ou magia.
// Não renderiza nada quando a origem é desconhecida.
function SourceBadge({ source }: { source?: string }) {
  const name = getSourceName(source!);

  return (
    name && (
      <>
        {/* O espaço separa o selo do texto e some quando ele quebra de linha. */}{" "}
        <Badge
          variant="secondary"
          className="align-middle"
          title={`Fonte: ${name}`}
        >
          {name}
        </Badge>
      </>
    )
  );
}

export default SourceBadge;
