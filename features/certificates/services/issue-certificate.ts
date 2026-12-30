import calculateVenalValue, {
  type CalculationInput,
} from "@/features/certificates/services/calculate-venal-value.ts";
import certificate from "@/models/certificate.ts";

// Os valores e os dados do imóvel vêm sempre do cálculo, nunca de quem pediu.
async function issueCertificate(
  inputValues: CalculationInput & Record<string, unknown>,
  userId: string,
) {
  const { is_updated: isUpdated = true, ...certificateInput } = inputValues;
  const calculatedValues = await calculateVenalValue({
    physical_property_id: certificateInput.physical_property_id,
    year: certificateInput.year,
    owner_rg: certificateInput.owner_rg,
    is_updated: isUpdated,
  });

  return certificate.create(
    { ...certificateInput, ...calculatedValues, is_updated: isUpdated },
    userId,
  );
}

export default issueCertificate;
