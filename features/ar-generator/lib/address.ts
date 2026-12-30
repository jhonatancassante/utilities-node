import type { Address } from "@/features/ar-generator/lib/pdf.ts";

export type CepResult = {
  logradouro?: string;
  bairro?: string;
  complemento?: string;
  uf?: string;
  localidade?: string;
};

// Completa o endereço com a resposta do CEP. `asked` é o formulário no momento da
// consulta: o que mudou de lá até `current` foi a pessoa que escreveu, e fica.
export function fillFromCep(
  asked: Address,
  current: Address,
  result: CepResult,
): Address {
  const pick = (field: "address" | "neighborhood", found?: string) =>
    (current[field] === asked[field] && found) || current[field];

  return {
    ...current,
    address: pick("address", result.logradouro),
    neighborhood: pick("neighborhood", result.bairro),
    complement: current.complement || result.complemento || "",
    ...(current.city === asked.city && {
      uf: result.uf || current.uf,
      city: result.localidade || current.city,
    }),
  };
}
