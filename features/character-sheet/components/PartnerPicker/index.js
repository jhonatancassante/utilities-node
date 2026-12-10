import { useMemo } from "react";

import Button from "@/components/Button";
import CheckboxField from "@/components/CheckboxField";
import SelectField from "@/components/SelectField";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.js";
import {
  PARTNER_KIND_LABELS,
  PARTNER_LEVEL_LABELS,
  PARTNER_LEVELS,
  partnerList,
} from "@/features/character-sheet/lib/rules/data/partners.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  getPartnerLimit,
  getPartnerSkillChoice,
} from "@/features/character-sheet/lib/rules/partners.js";

import styles from "./index.module.css";

const skillOptions = Object.values(skills).sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

function isRequirementMet(partner, { deityId, classIds, divineStatus }) {
  const requirement = partner.requirement;

  if (!requirement) {
    return true;
  }

  return (
    (!requirement.deity || requirement.deity === deityId) &&
    (!requirement.classId || classIds.includes(requirement.classId)) &&
    (!requirement.divineStatus || divineStatus > 0)
  );
}

function describeEffect(effect) {
  if (!effect) {
    return "";
  }

  const parts = [];

  if (effect.defense) {
    parts.push(`Defesa +${effect.defense}`);
  }
  if (effect.savingThrows) {
    parts.push(`testes de resistência +${effect.savingThrows}`);
  }
  for (const [skillId, bonus] of Object.entries(effect.skills || {})) {
    parts.push(`${skills[skillId]?.name || skillId} +${bonus}`);
  }

  return parts.join("; ");
}

// Parceiros e montarias (Tormenta20, pp. 260 a 263 e livros de expansão). Não
// são uma segunda ficha: cada um dá bônus conforme o poder escolhido
// (iniciante, veterano ou mestre). Só o que muda números da ficha (Defesa,
// resistências e perícias) é aplicado; o restante fica descritivo.
// `kind` separa a escolha: "mount" mostra só montarias e "partner" o resto, mas
// o limite de parceiros vale para as duas juntas.
function PartnerPicker({ draft, level, kind, onChange, classIds = [] }) {
  const { enabledSources } = useSourceFilter();
  const isMount = kind === "mount";
  const entries = useMemo(() => draft.partners || [], [draft.partners]);
  const limit = getPartnerLimit(level);
  const counted = entries.filter((entry) => !entry.outsideLimit).length;
  const shown = entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) =>
      isMount
        ? partnerList.find((p) => p.id === entry.id)?.kind === "mount"
        : partnerList.find((p) => p.id === entry.id)?.kind !== "mount",
    );

  const options = useMemo(
    () =>
      partnerList.filter(
        (partner) =>
          (partner.kind === "mount") === isMount &&
          enabledSources.includes(partner.source) &&
          !entries.some((entry) => entry.id === partner.id) &&
          isRequirementMet(partner, {
            deityId: draft.deityId || null,
            classIds,
            divineStatus: draft.divineStatus || 0,
          }),
      ),
    [
      isMount,
      enabledSources,
      entries,
      draft.deityId,
      draft.divineStatus,
      classIds,
    ],
  );

  function update(index, patch) {
    onChange(
      entries.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function add(partnerId) {
    if (!partnerId) {
      return;
    }

    onChange([
      ...entries,
      {
        id: partnerId,
        level: "beginner",
        skills: [],
        outsideLimit: false,
        mounted: false,
      },
    ]);
  }

  function changeLevel(index, nextLevel) {
    const entry = entries[index];
    const choice = getPartnerSkillChoice(entry.id, nextLevel);

    update(index, {
      level: nextLevel,
      skills: choice ? (entry.skills || []).slice(0, choice.count) : [],
    });
  }

  function remove(index) {
    onChange(entries.filter((_, i) => i !== index));
  }

  return (
    <div className={styles.picker}>
      <ProgressionNote>
        {isMount
          ? "Montarias são parceiros: a inicial comprada é iniciante e conta no limite de parceiros. "
          : "Parceiros não têm turno nem ficha própria: cada um auxilia o personagem com bônus conforme o poder. "}
        Limite no {level}º nível: {limit} (em uso: {counted}). O mestre decide
        quando o parceiro evolui. Só Defesa, resistências e perícias entram na
        ficha; o restante é descritivo.
      </ProgressionNote>

      {shown.length === 0 && (
        <p className={styles.empty}>
          {isMount
            ? "Nenhuma montaria escolhida."
            : "Nenhum parceiro escolhido."}
        </p>
      )}

      <div className={styles.list}>
        {shown.map(({ entry, index }) => {
          const partner = partnerList.find((p) => p.id === entry.id);

          if (!partner) {
            return null;
          }

          const choice = getPartnerSkillChoice(entry.id, entry.level);
          const applied = describeEffect(partner.effects?.[entry.level]);

          return (
            <div key={entry.id} className={styles.item}>
              <div className={styles.header}>
                <strong>{partner.name}</strong>
                <span className={styles.kind}>
                  {PARTNER_KIND_LABELS[partner.kind]}
                  {partner.size ? ` · ${partner.size}` : ""}
                </span>
                <SourceBadge source={partner.source} />
                <Button
                  variant="outline"
                  onClick={() => remove(index)}
                  aria-label={`Remover ${partner.name}`}
                >
                  Remover
                </Button>
              </div>
              {partner.description && (
                <p className={styles.description}>{partner.description}</p>
              )}
              <SelectField
                label={`Poder de ${partner.name}`}
                value={entry.level}
                onChange={(event) => changeLevel(index, event.target.value)}
              >
                {PARTNER_LEVELS.map((value) => (
                  <option key={value} value={value}>
                    {PARTNER_LEVEL_LABELS[value]}
                  </option>
                ))}
              </SelectField>
              <ul className={styles.levels}>
                {PARTNER_LEVELS.map((value) => (
                  <li
                    key={value}
                    className={value === entry.level ? styles.current : ""}
                  >
                    <strong>{PARTNER_LEVEL_LABELS[value]}:</strong>{" "}
                    {partner.levels[value]}
                  </li>
                ))}
              </ul>
              {choice && (
                <div className={styles.skills}>
                  <span>
                    Escolha {choice.count} perícia(s) (+{choice.bonus} cada):
                  </span>
                  {Array.from({ length: choice.count }, (_, slot) => (
                    <SelectField
                      key={slot}
                      label={`Perícia ${slot + 1} de ${partner.name}`}
                      value={entry.skills?.[slot] || ""}
                      onChange={(event) => {
                        const next = [...(entry.skills || [])];

                        next[slot] = event.target.value;
                        update(index, { skills: next.filter(Boolean) });
                      }}
                    >
                      <option value="">Selecione</option>
                      {skillOptions
                        .filter(
                          (skill) =>
                            !choice.excludedSkills.includes(skill.id) &&
                            (skill.id === entry.skills?.[slot] ||
                              !entry.skills?.includes(skill.id)),
                        )
                        .map((skill) => (
                          <option key={skill.id} value={skill.id}>
                            {skill.name}
                          </option>
                        ))}
                    </SelectField>
                  ))}
                </div>
              )}
              {applied && (
                <p className={styles.applied}>
                  Na ficha{isMount ? " (montado)" : ""}: {applied}.
                </p>
              )}
              {isMount && (
                <CheckboxField
                  variant="inline"
                  checked={Boolean(entry.mounted)}
                  onChange={() => update(index, { mounted: !entry.mounted })}
                >
                  Montado (aplica os bônus na ficha)
                </CheckboxField>
              )}
              <CheckboxField
                variant="inline"
                checked={Boolean(entry.outsideLimit)}
                onChange={() =>
                  update(index, { outsideLimit: !entry.outsideLimit })
                }
              >
                Não conta no limite de parceiros
              </CheckboxField>
            </div>
          );
        })}
      </div>

      {options.length > 0 && (
        <SelectField
          label={isMount ? "Adicionar montaria" : "Adicionar parceiro"}
          value=""
          onChange={(event) => add(event.target.value)}
        >
          <option value="">Selecione</option>
          {options.map((partner) => (
            <option key={partner.id} value={partner.id}>
              {partner.name} ({PARTNER_KIND_LABELS[partner.kind]})
            </option>
          ))}
        </SelectField>
      )}
    </div>
  );
}

export default PartnerPicker;
