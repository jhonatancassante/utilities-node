// Número escrito com vírgula ("1.234,56") ou ponto decimal ("1234.56").
// "1.234" devolve NaN: pode ser 1234 ou 1,234, e o palpite errado mudaria a
// área ou o valor em mil vezes.
export function parseDecimal(text) {
  const value = text.trim();
  if (/^\d{1,3}(\.\d{3})+$/.test(value)) {
    return NaN;
  }
  return Number(
    value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value,
  );
}

export function hasTwoDecimals(number) {
  return Number.isFinite(number) && Math.round(number * 100) / 100 === number;
}
