// lib/client/suspension.ts
export type SuspensionUnit = "hours" | "days" | "months";

export const SUSPENSION_UNITS: { value: SuspensionUnit; label: string }[] = [
  { value: "hours", label: "Horas" },
  { value: "days", label: "Dias" },
  { value: "months", label: "Meses" },
];

// Fim de uma suspensão que começa em `start`. Um mês sem o dia de início acaba no
// último dia dele: 31 de janeiro mais 1 mês é 28 ou 29 de fevereiro.
export function getSuspensionEnd(
  start: Date,
  amount: number,
  unit: SuspensionUnit,
) {
  const end = new Date(start);

  if (unit === "hours") {
    end.setHours(end.getHours() + amount);
  } else if (unit === "days") {
    end.setDate(end.getDate() + amount);
  } else {
    end.setDate(1);
    end.setMonth(end.getMonth() + amount);
    const lastDay = new Date(
      end.getFullYear(),
      end.getMonth() + 1,
      0,
    ).getDate();
    end.setDate(Math.min(start.getDate(), lastDay));
  }

  return end;
}
