import { useEffect, useMemo, useState } from "react";

import requestAPI from "@/lib/client/api.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Lista pesquisável das permissões, com as marcadas para o usuário editado.
// `onError` precisa ser estável (ex.: um `setState`).
function FeaturesPicker({
  selected,
  onToggle,
  onError,
  isEditingSelf,
  disabled,
}) {
  const [features, setFeatures] = useState([]);
  const [isLoadingFeatures, setIsLoadingFeatures] = useState(true);
  const [featureSearch, setFeatureSearch] = useState("");
  const [privilegedOnly, setPrivilegedOnly] = useState(false);
  const [protectedOnly, setProtectedOnly] = useState(false);

  useEffect(() => {
    let isMounted = true;

    requestAPI("/api/v1/admin/features")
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
        (!protectedOnly || feature.is_protected) &&
        (!term ||
          feature.name.toLowerCase().includes(term) ||
          feature.label.toLowerCase().includes(term) ||
          feature.description.toLowerCase().includes(term)),
    );
  }, [featureSearch, features, privilegedOnly, protectedOnly]);

  return (
    <div className={styles.featureSection}>
      <div className={styles.sectionHeading}>
        <div>
          <h3>Permissões e features</h3>
          <span>Selecione as permissões que esta conta poderá utilizar.</span>
        </div>
        <span className={styles.featureCount}>
          {selected.length} selecionada(s)
        </span>
      </div>

      {isLoadingFeatures && <p>Carregando permissões disponíveis...</p>}

      <input
        className={shared.input}
        type="search"
        aria-label="Pesquisar features"
        placeholder="Pesquisar por nome ou descrição da feature"
        value={featureSearch}
        onChange={(event) => setFeatureSearch(event.target.value)}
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
        <label className={styles.filterSwitch}>
          <input
            type="checkbox"
            checked={protectedOnly}
            onChange={(event) => setProtectedOnly(event.target.checked)}
            disabled={disabled}
          />
          <span className={styles.switch} aria-hidden="true"></span>
          <span>Protegidas</span>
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
                  const isLockedForSelf =
                    isEditingSelf && feature.is_self_removable === false;

                  return (
                    <label
                      className={`${styles.featureOption} ${
                        isLockedForSelf ? styles.featureOptionLocked : ""
                      } ${
                        feature.is_privileged ||
                        feature.is_protected ||
                        feature.is_self_removable === false
                          ? styles.featureOptionBadged
                          : ""
                      }`}
                      key={feature.name}
                      title={
                        isLockedForSelf && selected.includes(feature.name)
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
                        {feature.is_protected && (
                          <span
                            className={`${styles.featureBadge} ${styles.protectedFeatureBadge}`}
                            title="Feature protegida: não pode ser alterada ou excluída"
                            role="img"
                            aria-label="Feature protegida"
                          >
                            <i
                              className="fas fa-shield-alt"
                              aria-hidden="true"
                            ></i>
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
                        checked={selected.includes(feature.name)}
                        onChange={() => onToggle(feature.name)}
                        disabled={
                          disabled ||
                          (isLockedForSelf && selected.includes(feature.name))
                        }
                      />
                      <span
                        className={`${styles.switch} ${
                          isLockedForSelf ? styles.switchLocked : ""
                        }`}
                        aria-hidden="true"
                      ></span>
                      <span className={styles.featureText}>
                        <strong>{feature.label}</strong>
                        <small>{feature.description}</small>
                        <code>{feature.name}</code>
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
    </div>
  );
}

export default FeaturesPicker;
