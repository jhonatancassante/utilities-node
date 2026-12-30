"use client";

import { useFormState } from "react-hook-form";
import useSWR from "swr";
import { Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import requestAPI, { type RoleItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";
import type { UserRole } from "@/models/user.ts";

type RoleOption = { value: string; label: string; role: UserRole | null };

const NO_ROLE: RoleOption = {
  value: "",
  label: "Sem perfil de acesso",
  role: null,
};

function toOption(role: UserRole): RoleOption {
  return { value: role.id, label: role.name, role };
}

type RoleComboboxProps = {
  role: UserRole | null;
  canGrant: (role: RoleItem) => boolean;
  onChange: (role: UserRole | null) => void;
};

// Escolha do perfil de acesso da conta, entre os que `canGrant` aceita.
function RoleCombobox({ role, canGrant, onChange }: RoleComboboxProps) {
  const { isSubmitting } = useFormState();
  const { data, error, isLoading } = useSWR(
    "/api/v1/admin/roles",
    (path: string) => requestAPI<RoleItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  const roles = data?.filter(canGrant) ?? (role ? [role] : []);
  // O perfil de acesso da conta não traz a descrição, que só a lista de perfis de acesso tem.
  const description = data?.find((item) => item.id === role?.id)?.description;

  return (
    <Field>
      <FieldLabel htmlFor="role">Perfil de acesso da conta</FieldLabel>
      <Combobox
        items={[NO_ROLE, ...roles.map(toOption)]}
        value={role ? toOption(role) : NO_ROLE}
        onValueChange={(option) => option && onChange(option.role)}
        isItemEqualToValue={(item, value) => item.value === value.value}
        disabled={isLoading || Boolean(error) || isSubmitting}
        autoHighlight
      >
        <ComboboxTrigger
          id="role"
          render={
            <Button
              variant="outline"
              className="justify-between border-input font-normal"
            />
          }
        >
          <span className="flex min-w-0 items-center gap-2">
            <Tag className="text-primary" />
            <span className="truncate">{role?.name ?? NO_ROLE.label}</span>
          </span>
        </ComboboxTrigger>
        <ComboboxContent aria-label="Perfis de acesso">
          <ComboboxInput
            showTrigger={false}
            placeholder="Pesquisar perfis de acesso"
          />
          <ComboboxEmpty>Nenhum perfil de acesso encontrado.</ComboboxEmpty>
          <ComboboxList>
            {(option: RoleOption) => (
              <ComboboxItem key={option.value} value={option}>
                <span className="grid gap-0.5">
                  {option.label}
                  {option.role && (
                    <span className="text-xs text-muted-foreground">
                      Nível {option.role.level}, {option.role.features.length}{" "}
                      {option.role.features.length === 1
                        ? "feature"
                        : "features"}
                    </span>
                  )}
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>
        {data?.length === 0
          ? "Nenhum perfil de acesso cadastrado. Crie o primeiro em Gerenciar perfis de acesso."
          : (description ??
            "O perfil de acesso dá um conjunto de features de uma vez. Aparecem só os que você pode dar.")}
      </FieldDescription>
    </Field>
  );
}

export default RoleCombobox;
