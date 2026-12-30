// Navegação "voltar" para páginas que podem ser abertas de vários lugares.

export const FALLBACK_PATH = "/";

// Volta ao último endereço visitado (dentro ou fora do site, como o botão
// voltar do navegador). Em uma aba nova, sem histórico, não há para onde voltar,
// então vai para a página inicial.
export function goBack(
  router: { back: () => void; push: (path: string) => void },
  historyLength = window.history.length,
) {
  if (historyLength > 1) {
    router.back();
    return "back";
  }

  router.push(FALLBACK_PATH);
  return "fallback";
}
