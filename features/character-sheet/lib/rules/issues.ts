// Pendências com o campo que as causou. O passo a passo usa o campo para saber
// a etapa e onde mostrar o erro, sem depender das palavras do texto. Sem campo
// (`null`), a pendência só aparece na revisão.
export function createIssues() {
  const issues = [];

  return {
    issues,
    report(field, ...messages) {
      issues.push(...messages.map((message) => ({ field, message })));
    },
    getErrors: () => issues.map(({ message }) => message),
  };
}
