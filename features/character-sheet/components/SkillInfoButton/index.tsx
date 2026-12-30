import { CircleHelp } from "lucide-react";

import { Button } from "@/components/ui/button";

type SkillInfoButtonProps = {
  label: string;
  onClick: () => void;
  verb?: string;
};

// Botão "?" ao lado de uma opção: abre a consulta dela e nunca a escolhe. Sem `Hint`: o
// nome já está ao lado, e centenas de dicas deixavam a lista lenta.
function SkillInfoButton({
  label,
  onClick,
  verb = "Ver usos de",
}: SkillInfoButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground pointer-coarse:size-11"
      aria-label={`${verb} ${label}`}
      onClick={onClick}
    >
      <CircleHelp />
    </Button>
  );
}

export default SkillInfoButton;
