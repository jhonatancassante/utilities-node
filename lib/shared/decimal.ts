const DECIMAL_PATTERN = /^(\d+([.,]\d+)?|\d{1,3}(\.\d{3})+,\d+)$/;
const AMBIGUOUS_PATTERN = /^[1-9]\d{0,2}[.,]\d{3}$/;

// Número escrito com vírgula ("1.234,56") ou ponto decimal ("1234.56"). Outros
// formatos devolvem NaN, inclusive "1.234" e "1,234": podem ser 1234 ou 1,234,
// e o palpite errado mudaria a área ou o valor em mil vezes.
export function parseDecimal(text: string) {
  const value = text.trim();
  if (!DECIMAL_PATTERN.test(value) || AMBIGUOUS_PATTERN.test(value)) {
    return NaN;
  }
  return Number(
    value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value,
  );
}

export function hasTwoDecimals(number: number) {
  return Number.isFinite(number) && Math.round(number * 100) / 100 === number;
}
