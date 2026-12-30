// lib/client/real-estate-property-form.ts
// Campos, máscaras e regras do formulário de imóvel, sem depender da tela.
import type { RealEstatePropertyItem } from "@/lib/client/api.ts";
import { hasTwoDecimals } from "@/lib/shared/decimal.ts";

export type PropertyForm = ReturnType<typeof toPropertyForm>;
type FieldType = "integer" | "decimal" | "registration" | "ctm";
export type PropertyField = {
  name: Exclude<keyof PropertyForm, "annual">;
  label: string;
  type?: FieldType;
  required?: boolean;
  maxLength?: number;
  width: "quarter" | "third" | "half";
};

export const SECTIONS: {
  title: string;
  description: string;
  fields: PropertyField[];
}[] = [
  {
    title: "Identificação do imóvel",
    description: "Códigos e inscrições utilizados para localizar o cadastro.",
    fields: [
      {
        name: "year",
        label: "Ano",
        type: "integer",
        required: true,
        width: "quarter",
      },
      {
        name: "physical_property_id",
        label: "Código do imóvel",
        type: "integer",
        required: true,
        width: "quarter",
      },
      {
        name: "physical_registration",
        label: "Inscrição física",
        type: "registration",
        required: true,
        width: "half",
      },
      { name: "ctm", label: "CTM", type: "ctm", required: true, width: "half" },
      {
        name: "ctm_count",
        label: "Contador CTM",
        type: "integer",
        required: true,
        width: "quarter",
      },
      {
        name: "grouping",
        label: "Agrupamento",
        required: true,
        maxLength: 1,
        width: "quarter",
      },
    ],
  },
  {
    title: "Localização",
    description: "Endereço e identificação territorial do imóvel.",
    fields: [
      {
        name: "property_street",
        label: "Logradouro",
        required: true,
        maxLength: 150,
        width: "half",
      },
      {
        name: "property_number",
        label: "Número",
        type: "decimal",
        width: "quarter",
      },
      {
        name: "property_complement",
        label: "Complemento",
        maxLength: 150,
        width: "quarter",
      },
      {
        name: "property_neighborhood",
        label: "Bairro",
        required: true,
        maxLength: 70,
        width: "half",
      },
      {
        name: "property_block",
        label: "Quadra",
        maxLength: 20,
        width: "quarter",
      },
      {
        name: "property_lots",
        label: "Lote",
        maxLength: 20,
        width: "quarter",
      },
      {
        name: "land_sector",
        label: "Setor do terreno",
        required: true,
        maxLength: 4,
        width: "quarter",
      },
    ],
  },
  {
    title: "Áreas e características",
    description: "Dimensões e características físicas cadastradas.",
    fields: [
      {
        name: "land_area",
        label: "Área do terreno (m²)",
        type: "decimal",
        required: true,
        width: "third",
      },
      {
        name: "built_area",
        label: "Área construída (m²)",
        type: "decimal",
        width: "third",
      },
      {
        name: "construction_type",
        label: "Tipo de construção",
        type: "integer",
        width: "third",
      },
      {
        name: "ideal_fraction",
        label: "Fração ideal",
        type: "decimal",
        width: "third",
      },
      {
        name: "points",
        label: "Pontuação",
        type: "integer",
        width: "third",
      },
    ],
  },
  {
    title: "Responsáveis",
    description: "Titularidade e compromisso de compra, quando houver.",
    fields: [
      {
        name: "owner_name",
        label: "Proprietário",
        required: true,
        maxLength: 150,
        width: "half",
      },
      {
        name: "promissory_buyer",
        label: "Compromissário comprador",
        maxLength: 150,
        width: "half",
      },
    ],
  },
];

function digitsOnly(value: unknown) {
  return String(value ?? "").replace(/\D/g, "");
}
function formatRegistration(value: unknown) {
  const digits = digitsOnly(value).slice(0, 15);
  return [
    digits.slice(0, 2),
    digits.slice(2, 7),
    digits.slice(7, 11),
    digits.slice(11, 15),
  ]
    .filter(Boolean)
    .join(".");
}
function formatCtm(value: unknown) {
  const digits = digitsOnly(value).slice(0, 11);
  return [digits.slice(0, 2), digits.slice(2, 7), digits.slice(7, 11)]
    .filter(Boolean)
    .join(".");
}
function decimalDisplay(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "";
  }
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(2).replace(".", ",") : "";
}
function maskDecimal(value: string) {
  const digits = digitsOnly(value).slice(0, 12);
  if (!digits) {
    return "";
  }
  const cents = digits.slice(-2).padStart(2, "0");
  const integer = digits.slice(0, -2).replace(/^0+(?=\d)/, "") || "0";
  return integer + "," + cents;
}
// Sem `record`, o formulário de um imóvel novo.
export function toPropertyForm(record?: RealEstatePropertyItem) {
  return {
    year: String(record?.year ?? new Date().getFullYear()),
    physical_property_id: String(record?.physical_property_id ?? ""),
    physical_registration: formatRegistration(record?.physical_registration),
    ctm: formatCtm(record?.ctm),
    ctm_count: String(record?.ctm_count ?? ""),
    grouping: record?.grouping ?? "",
    property_block: record?.property_block ?? "",
    property_lots: record?.property_lots ?? "",
    land_area: decimalDisplay(record?.land_area),
    built_area: decimalDisplay(record?.built_area ?? 0),
    property_neighborhood: record?.property_neighborhood ?? "",
    owner_name: record?.owner_name ?? "",
    promissory_buyer: record?.promissory_buyer ?? "",
    land_sector: String(record?.land_sector ?? ""),
    property_street: record?.property_street ?? "",
    property_number: decimalDisplay(record?.property_number),
    property_complement: record?.property_complement ?? "",
    construction_type: String(record?.construction_type ?? ""),
    ideal_fraction: decimalDisplay(record?.ideal_fraction),
    points: String(record?.points ?? ""),
    annual: record?.annual ?? false,
  };
}

export const MASKS: Partial<Record<FieldType, (value: string) => string>> = {
  registration: formatRegistration,
  ctm: formatCtm,
  decimal: maskDecimal,
};

// O valor na forma que a API espera, ou a mensagem do que falta corrigir.
export function parsePropertyField(
  { label, type, required }: PropertyField,
  text: string,
): { value: string | number | null } | { error: string } {
  const raw = text.trim();

  if (!raw) {
    return required ? { error: `Preencha o campo ${label}.` } : { value: null };
  }
  if (type === "registration") {
    const digits = digitsOnly(raw);
    return [13, 14, 15].includes(digits.length)
      ? { value: digits }
      : {
          error:
            "A inscrição física deve seguir um dos formatos 12.12345.1234.12, 12.12345.1234.123 ou 12.12345.1234.1234.",
        };
  }
  if (type === "ctm") {
    const digits = digitsOnly(raw);
    return digits.length === 11
      ? { value: digits }
      : { error: "O CTM deve conter 11 dígitos, no formato 12.12345.1234." };
  }
  if (type === "decimal") {
    const number = Number(raw.replace(",", "."));
    return hasTwoDecimals(number)
      ? { value: number }
      : { error: `Informe um valor válido no campo ${label}.` };
  }
  if (type === "integer") {
    const number = Number(raw);
    return Number.isInteger(number) && number >= 0
      ? { value: number }
      : { error: `Informe um número inteiro válido no campo ${label}.` };
  }
  return { value: raw };
}

export function toPropertyPayload(form: PropertyForm) {
  return {
    ...Object.fromEntries(
      SECTIONS.flatMap(({ fields }) => fields).map((field) => {
        const result = parsePropertyField(field, form[field.name]);
        return [field.name, "value" in result ? result.value : null];
      }),
    ),
    annual: form.annual,
  };
}
