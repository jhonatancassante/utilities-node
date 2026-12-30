"use client";

import { useId } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import useTransientFlag from "@/hooks/use-transient-flag.ts";

// Texto gerado por uma ferramenta, com o botão de copiar.
function TextOutput({
  title,
  text,
  format,
  emptyMessage,
  onCopyError,
}: {
  title: string;
  text: string;
  // Ex.: "JSON", para o nome do botão.
  format: string;
  // Aparece no lugar do texto quando ainda não há o que copiar.
  emptyMessage: string;
  // Recebe "" quando a cópia dá certo, para limpar o erro anterior.
  onCopyError: (message: string) => void;
}) {
  const titleId = useId();
  const [isCopied, setIsCopied] = useTransientFlag();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      onCopyError("");
    } catch {
      onCopyError(
        `Não foi possível copiar o ${format} automaticamente. Verifique as permissões do navegador.`,
      );
    }
  }

  return (
    <section className="mt-6 min-w-0" aria-labelledby={titleId}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 id={titleId} className="text-base">
          {title}
        </h2>
        {text && (
          <Button size="sm" variant="outline" onClick={handleCopy}>
            {isCopied ? <Check className="text-success" /> : <Copy />}
            <span role="status">{isCopied ? "Copiado!" : "Copiar"}</span>
            <span className="sr-only">{format}</span>
          </Button>
        )}
      </div>
      <pre
        className="mt-3 max-h-80 overflow-auto rounded-md bg-code-bg p-5 text-left font-mono text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap text-code-fg max-sm:p-3.5"
        tabIndex={0}
        aria-labelledby={titleId}
      >
        <code>{text || emptyMessage}</code>
      </pre>
    </section>
  );
}

export default TextOutput;
