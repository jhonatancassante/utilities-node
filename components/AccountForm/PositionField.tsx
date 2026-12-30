"use client";

// components/AccountForm/PositionField.tsx
// O cargo da conta, no campo `position` do `Form`.
import useSWR from "swr";
import { useController } from "react-hook-form";

import SelectField from "@/components/SelectField";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";

function PositionField() {
  const { field, formState } = useController({ name: "position" });
  const {
    data: positions = [],
    error,
    isLoading,
  } = useSWR(
    "/api/v1/admin/users/positions",
    (path: string) => requestAPI<Pick<PositionItem, "name">[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );
  const isRegistered = positions.some(({ name }) => name === field.value);

  return (
    <SelectField
      {...field}
      label="Cargo"
      disabled={isLoading || formState.isSubmitting}
    >
      <option value="">
        {isLoading ? "Carregando cargos..." : "Selecione um cargo"}
      </option>
      {field.value && !isRegistered && (
        <option value={field.value} disabled>
          {field.value}
          {!isLoading && !error && " (não cadastrado)"}
        </option>
      )}
      {positions.map(({ name }) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </SelectField>
  );
}

export default PositionField;
