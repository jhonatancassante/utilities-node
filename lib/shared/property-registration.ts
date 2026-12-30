// Máscara da inscrição física: 12.12345.1234.12, com 2 a 4 dígitos no fim.
export function formatRegistration(value: unknown) {
  const digits = String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, 15);
  return [
    digits.slice(0, 2),
    digits.slice(2, 7),
    digits.slice(7, 11),
    digits.slice(11, 15),
  ]
    .filter(Boolean)
    .join(".");
}

// Só completa os pontos de uma inscrição inteira; qualquer outro texto fica como está.
export function normalizeRegistration(value: string) {
  return /^\d{13,15}$/.test(value) ? formatRegistration(value) : value;
}
