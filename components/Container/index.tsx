import type { ReactNode } from "react";
import { cn } from "cn";

// Área central da página, entre o cabeçalho e o rodapé. `wide` é a largura das
// telas de administração.
function Container({
  wide = false,
  children,
}: {
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "flex w-full flex-1 items-center justify-center px-6 py-8 max-sm:px-4 max-sm:py-5 max-[401px]:px-3 max-[401px]:py-4 print:block print:p-0",
        wide && "mx-auto max-w-7xl",
      )}
    >
      {children}
    </main>
  );
}

export default Container;
