import Link from "next/link";
import { Eye, Pen } from "lucide-react";

import Hint from "@/components/Hint";
import { buttonVariants } from "@/components/ui/button";

// Botão da linha de uma tabela que abre a página do registro. `name`: de quem é a
// linha, para o leitor de tela.
function RowLink({
  href,
  name,
  editable = false,
}: {
  href: string;
  name: string;
  editable?: boolean;
}) {
  const label = editable ? "Editar" : "Visualizar";

  return (
    <Hint label={label}>
      <Link
        href={href}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`${label} ${name}`}
      >
        {editable ? <Pen /> : <Eye />}
      </Link>
    </Hint>
  );
}

export default RowLink;
