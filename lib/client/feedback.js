// Converte um erro de requisição no objeto de feedback do StatusMessage.
// Erros devolvidos pela API (com statusCode) levam `name` e são exibidos em
// modal; falhas sem resposta (rede, navegador) viram aviso simples (toast).
export function feedbackFromError(error) {
  return {
    type: "error",
    name: error.statusCode ? error.name : undefined,
    message: error.message,
    action: error.action,
  };
}
