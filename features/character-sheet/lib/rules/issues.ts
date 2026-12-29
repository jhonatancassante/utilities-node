// Pendências com o campo que as causou. O passo a passo usa o campo para saber
// a etapa e onde mostrar o erro, sem depender das palavras do texto. Sem campo
// (`null`), a pendência só aparece na revisão.
export type Issue = { field: string | null; message: string };

export function createIssues() {
  const issues: Issue[] = [];

  return {
    issues,
    report(field: string | null, ...messages: string[]) {
      issues.push(...messages.map((message) => ({ field, message })));
    },
    getErrors: () => issues.map(({ message }) => message),
  };
}
