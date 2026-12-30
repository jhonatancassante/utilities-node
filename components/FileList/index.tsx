import { FileText } from "lucide-react";

import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { formatFileSize } from "@/lib/client/files.ts";

// Arquivos escolhidos em uma ferramenta, com o tamanho de cada um.
function FileList({ files }: { files: File[] }) {
  if (files.length === 0) {
    return null;
  }

  return (
    <ItemGroup
      className="mt-4 max-h-60 gap-2 overflow-y-auto"
      aria-label="Arquivos selecionados"
      // Só rola, e só precisa do foco, com muitos arquivos.
      tabIndex={files.length > 5 ? 0 : undefined}
    >
      {files.map((file, index) => (
        <Item
          key={`${index}-${file.name}`}
          variant="outline"
          size="xs"
          role="listitem"
          className="flex-nowrap"
        >
          <ItemMedia variant="icon">
            <FileText className="text-primary" />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="line-clamp-none wrap-anywhere">
              {file.name}
            </ItemTitle>
          </ItemContent>
          <ItemActions className="shrink-0 text-xs text-muted-foreground">
            {formatFileSize(file.size)}
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

export default FileList;
