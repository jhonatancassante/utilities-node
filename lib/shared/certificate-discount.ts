// Desconto da certidão, em %. O servidor calcula o valor e o PDF escreve o
// percentual com esta mesma regra.
export function getCertificateDiscountPercentage(
  record?: { owner_rg?: unknown; land_area?: unknown } | null,
) {
  if (!record?.owner_rg || !String(record.owner_rg).trim()) {
    return 0;
  }
  const area = Number(record.land_area);
  if (!Number.isFinite(area) || area < 0) {
    return 0;
  }
  if (area <= 500) {
    return 50;
  }
  if (area <= 1000) {
    return 30;
  }
  return 0;
}
