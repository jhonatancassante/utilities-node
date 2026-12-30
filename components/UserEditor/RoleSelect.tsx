import { useEffect } from "react";
import useSWR from "swr";

import SelectField from "@/components/SelectField";
import requestAPI, { type APIError, type RoleItem } from "@/lib/client/api.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import type { UserRole } from "@/models/user.ts";
import styles from "./index.module.css";

type RoleSelectProps = {
  role: UserRole | null;
  canGrant: (role: UserRole) => boolean;
  onChange: (role: UserRole | null) => void;
  onError: (feedback: Feedback) => void;
  disabled?: boolean;
};

// Escolha do perfil de acesso da conta, entre os que `canGrant` aceita. `onError` precisa ser
// estável (ex.: um `setState`).
function RoleSelect({
  role,
  canGrant,
  onChange,
  onError,
  disabled,
}: RoleSelectProps) {
  const { data, error, isLoading } = useSWR<RoleItem[], APIError>(
    "/api/v1/admin/roles",
    requestAPI,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );

  useEffect(() => {
    if (error) {
      onError(feedbackFromError(error));
    }
  }, [error, onError]);

  // O perfil da conta não traz a descrição, que só a lista de perfis tem.
  const roles: (UserRole & { description?: string })[] =
    data?.filter(canGrant) ?? (role ? [role] : []);
  const description = roles.find((item) => item.id === role?.id)?.description;

  return (
    <div className={styles.roleSection}>
      <h3>Perfil de acesso</h3>
      <p>
        O perfil de acesso dá um conjunto de features de uma vez. Cada conta tem
        no máximo um; o que faltar pode ser dado avulso. Aparecem só os que você
        pode dar.
      </p>
      <SelectField
        id="edit-role"
        label="Perfil de acesso da conta"
        compact
        value={role?.id ?? ""}
        onChange={(event) =>
          onChange(roles.find((item) => item.id === event.target.value) ?? null)
        }
        disabled={disabled || isLoading || Boolean(error)}
        aria-describedby="edit-role-hint"
      >
        <option value="">Sem perfil de acesso</option>
        {roles.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} (nível {item.level}, {item.features.length}{" "}
            {item.features.length === 1 ? "feature" : "features"})
          </option>
        ))}
      </SelectField>
      <small className={styles.roleHint} id="edit-role-hint">
        {data?.length === 0
          ? "Nenhum perfil de acesso cadastrado. Crie o primeiro em Gerenciar perfis de acesso."
          : description}
      </small>
    </div>
  );
}

export default RoleSelect;
