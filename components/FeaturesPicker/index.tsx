"use client";

import { useEffect, useMemo, useState } from "react";

import requestAPI, {
  type FeatureItem,
  type RoleItem,
} from "@/lib/client/api.ts";
import { feedbackFromError, type Feedback } from "@/lib/client/feedback.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Lista pesquisável das permissões, com as de `selected` marcadas. As de `role`
// (o perfil de acesso do usuário editado) aparecem marcadas e travadas, com a origem.
// `canGrant` diz quais quem edita pode marcar; as outras ficam travadas.
// Vem recolhida; `defaultOpen` a deixa aberta ao carregar.
// `onError` precisa ser estável (ex.: um `setState`).
function FeaturesPicker({
  selected,
  onToggle,
  onError,
  description,
  role = null,
  canGrant,
  defaultOpen = false,
  isEditingSelf = false,
  disabled,
}: {
  selected: string[];
  onToggle: (name: string) => void;
  onError: (feedback: Feedback) => void;
  description: string;
  role?: Pick<RoleItem, "name" | "features"> | null;
  canGrant: (name: string) => boolean;
  defaultOpen?: boolean;
  isEditingSelf?: boolean;
  disabled?: boolean;
}) {
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [isLoadingFeatures, setIsLoadingFeatures] = useState(true);
  const [featureSearch, setFeatureSearch] = useState("");
  const [privilegedOnly, setPrivilegedOnly] = useState(false);

  useEffect(() => {
    let isMounted = true;

    requestAPI<FeatureItem[]>("/api/v1/admin/features")
      .then((availableFeatures) => {
        if (isMounted) {
          setFeatures(availableFeatures);
        }
      })
      .catch((requestError) => {
        if (!isMounted) {
          return;
        }
        onError(feedbackFromError(requestError));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingFeatures(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [onError]);

  const featureGroups = useMemo(
    () =>
      [...new Set(features.map((feature) => feature.group_name))].sort((a, b) =>
        a.localeCompare(b, "pt-BR"),
      ),
    [features],
  );

  const filteredFeatures = useMemo(() => {
    const term = featureSearch.trim().toLowerCase();
    return features.filter(
      (feature) =>
        (!privilegedOnly || feature.is_privileged) &&
        (!term ||
          feature.name.toLowerCase().includes(term) ||
          feature.label.toLowerCase().includes(term) ||
          feature.description.toLowerCase().includes(term)),
    );
  }, [featureSearch, features, privilegedOnly]);

  // As ocultas que o usuário já tem não aparecem na lista.
  const standaloneCount = features.filter((feature) =>
    selected.includes(feature.name),
  ).length;

  return (
    <details className={styles.featureSection} open={defaultOpen}>
      <summary className={styles.sectionHeading}>
        <i className="fas fa-chevron-right" aria-hidden="true"></i>
        <div>
          <h3>Permissões e features</h3>
          <span>{description}</span>
        </div>
        <span className={styles.featureCount}>
          {role
            ? `${standaloneCount} avulsa(s) e ${role.features.length} do perfil de acesso`
            : `${standaloneCount} selecionada(s)`}
        </span>
      </summary>

      {isLoadingFeatures && <p>Carregando permissões disponíveis...</p>}

      <input
        className={shared.input}
        type="search"
        aria-label="Pesquisar features"
        placeholder="Pesquisar por nome ou descrição da feature"
        value={featureSearch}
        onChange={(event) => setFeatureSearch(event.target.value)}
        onKeyDown={(event) => {
          // A lista já filtra ao digitar; o Enter salvaria o formulário em volta.
          if (event.key === "Enter") {
            event.preventDefault();
          }
        }}
        disabled={disabled}
      />

      <div className={styles.searchFilters}>
        <label className={styles.filterSwitch}>
          <input
            type="checkbox"
            checked={privilegedOnly}
            onChange={(event) => setPrivilegedOnly(event.target.checked)}
            disabled={disabled}
          />
          <span className={styles.switch} aria-hidden="true"></span>
          <span>Privilegiadas</span>
        </label>
      </div>

      <div className={styles.featureGroups}>
        {featureGroups.map((group) => {
          const groupFeatures = filteredFeatures.filter(
            (feature) => feature.group_name === group,
          );
          if (groupFeatures.length === 0) {
            return null;
          }

          return (
            <div className={styles.featureGroup} key={group}>
              <h4>{group}</h4>
              <div className={styles.featureList}>
                {groupFeatures.map((feature) => {
                  const isSelected = selected.includes(feature.name);
                  const isFromRole = Boolean(
                    role?.features.includes(feature.name),
                  );
                  const isLockedForSelf =
                    isEditingSelf &&
                    feature.is_self_removable === false &&
                    isSelected;
                  const isNotGrantable =
                    !isFromRole && !isSelected && !canGrant(feature.name);
                  const isLocked =
                    isFromRole || isLockedForSelf || isNotGrantable;

                  return (
                    <label
                      className={`${styles.featureOption} ${
                        isLocked ? styles.featureOptionLocked : ""
                      } ${
                        feature.is_privileged ||
                        feature.is_self_removable === false
                          ? styles.featureOptionBadged
                          : ""
                      }`}
                      key={feature.name}
                      title={
                        isLockedForSelf
                          ? "Esta feature não pode ser removida pelo próprio usuário"
                          : undefined
                      }
                    >
                      <span className={styles.featureBadges}>
                        {feature.is_privileged && (
                          <span
                            className={`${styles.featureBadge} ${styles.privilegedBadge}`}
                            title="Permissão privilegiada"
                            role="img"
                            aria-label="Permissão privilegiada"
                          >
                            <i className="fas fa-crown" aria-hidden="true"></i>
                          </span>
                        )}
                        {feature.is_self_removable === false && (
                          <span
                            className={`${styles.featureBadge} ${styles.protectedBadge}`}
                            title="Não pode ser removida pelo próprio usuário"
                            role="img"
                            aria-label="Não pode ser removida pelo próprio usuário"
                          >
                            <i className="fas fa-ban" aria-hidden="true"></i>
                          </span>
                        )}
                      </span>
                      <input
                        type="checkbox"
                        checked={isSelected || isFromRole}
                        onChange={() => onToggle(feature.name)}
                        disabled={disabled || isLocked}
                      />
                      <span
                        className={`${styles.switch} ${
                          isLocked ? styles.switchLocked : ""
                        }`}
                        aria-hidden="true"
                      ></span>
                      <span className={styles.featureText}>
                        <strong>{feature.label}</strong>
                        <small>{feature.description}</small>
                        <code>{feature.name}</code>
                        {isNotGrantable && (
                          <span className={styles.featureOrigin}>
                            <i className="fas fa-lock" aria-hidden="true"></i>
                            <span>
                              Você não tem esta feature e não pode dá-la
                            </span>
                          </span>
                        )}
                        {isFromRole && (
                          <span className={styles.featureOrigin}>
                            <i className="fas fa-lock" aria-hidden="true"></i>
                            <span>
                              Dada pelo perfil de acesso {role!.name}
                              {isSelected && " e também avulsa"}
                            </span>
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {filteredFeatures.length === 0 && (
        <p className={styles.emptyFeatures}>
          Nenhuma feature corresponde à pesquisa ou aos filtros.
        </p>
      )}
    </details>
  );
}

export default FeaturesPicker;
