"use client";

import { useId, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import HelpIconButton from "@/features/character-sheet/components/HelpIconButton";
import CheckboxField from "@/components/CheckboxField";
import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import PartnerAddModal from "@/features/character-sheet/components/PartnerAddModal";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import {
  getAddablePartners,
  newPartnerEntry,
} from "@/features/character-sheet/lib/partner-options.ts";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import type {
  CharacterDraft,
  PartnerOptions,
  PartnerSelection,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import {
  PARTNER_KIND_LABELS,
  PARTNER_LEVEL_LABELS,
  PARTNER_LEVELS,
  partners as partnerCatalog,
  type PartnerEffects,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  ALIKUNHA_ELEMENTS,
  ALIKUNHA_ERROR,
  getOriginPartnerGrant,
  getPartnerLimit,
  getEntrySkillChoice,
  PARTNER_MASTER_LEVEL,
  PARTNER_VETERAN_LEVEL,
  resolvePartnerEntries,
  SACRED_MOUNT_MINIMUM_LEVEL,
  validatePartners,
  type ResolvedPartner,
} from "@/features/character-sheet/lib/rules/partners.ts";

import styles from "./index.module.css";

const skillOptions = Object.values(skills).sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

type PartnerPickerProps = {
  draft: Pick<
    CharacterDraft,
    "partners" | "originPartners" | "originId" | "divineStatus" | "deityId"
  >;
  level: number;
  classLevels?: Record<string, number>;
  kind: "mount" | "partner";
  onChange: (partners: PartnerSelection[]) => void;
  onOriginChange?: (partners: Record<string, PartnerOptions>) => void;
  grantedEntries?: ResolvedPartner[];
  grantedPartners?: Record<string, PartnerOptions>;
  onGrantedChange?: (partners: Record<string, PartnerOptions>) => void;
  errors?: string[];
};

function describeEffect(effect?: PartnerEffects) {
  if (!effect) {
    return "";
  }

  const parts: string[] = [];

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
// são uma segunda ficha: cada um dá bônus conforme o poder (iniciante,
// veterano ou mestre), que evolui com o nível do personagem. Só o que muda
// números da ficha (Defesa, resistências e perícias) é aplicado.
// `kind` separa a escolha: "mount" mostra só montarias e "partner" o resto, mas
// o limite de parceiros vale para as duas juntas.
function PartnerPicker({
  draft,
  level,
  classLevels = {},
  kind,
  onChange,
  onOriginChange,
  grantedEntries = [],
  grantedPartners = {},
  onGrantedChange,
  errors = [],
}: PartnerPickerProps) {
  const { enabledSources } = useSourceFilter();
  const [adding, setAdding] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const helpId = useId();
  const isMount = kind === "mount";
  const entries = useMemo(() => draft.partners || [], [draft.partners]);
  const originPartners = useMemo(
    () => draft.originPartners || {},
    [draft.originPartners],
  );
  const grant = getOriginPartnerGrant(draft.originId);
  // Cada erro fica no parceiro que o causou; o resto (limite, repetidos) vai no
  // quadro de parceiros.
  const getEntryErrors = (entry: ResolvedPartner) =>
    errors.length === 0
      ? []
      : validatePartners({
          entries: [entry],
          characterLevel: level,
          divineStatus: draft.divineStatus || 0,
          deityId: draft.deityId || null,
          classLevels,
        }).filter((error) => errors.includes(error));
  const resolved = resolvePartnerEntries({
    partners: entries,
    originId: draft.originId,
    originPartners,
    characterLevel: level,
    classLevels,
  });
  const limit = getPartnerLimit(level);
  const counted = resolved.filter((entry) => !entry.outsideLimit).length;
  const paladinLevel = classLevels.paladin || 0;
  const isShown = (partnerId: string) =>
    (partnerCatalog[partnerId]?.kind === "mount") === isMount;

  const shown = entries
    .map((entry, index) => ({
      // `resolved` começa pelos parceiros do rascunho, na mesma ordem.
      entry: resolved[index]!,
      index,
    }))
    .filter(({ entry }) => isShown(entry.id));
  const grantedShown = grantedEntries.filter((entry) => isShown(entry.id));
  const entryErrors = [...resolved, ...grantedEntries].flatMap(getEntryErrors);
  const listErrors = isMount
    ? []
    : errors.filter(
        (error) => error !== ALIKUNHA_ERROR && !entryErrors.includes(error),
      );
  const originEntry = resolved.find((entry) => entry.fromOrigin);
  const showOriginEntry = Boolean(originEntry) && isShown(originEntry!.id);

  const options = useMemo(
    () =>
      getAddablePartners({
        isMount,
        enabledSources,
        entries,
        deityId: draft.deityId || null,
        classLevels,
        divineStatus: draft.divineStatus || 0,
      }),
    [
      isMount,
      enabledSources,
      entries,
      draft.deityId,
      draft.divineStatus,
      classLevels,
    ],
  );

  function update(index: number, patch: Partial<PartnerSelection>) {
    onChange(
      entries.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function add(partnerId: string) {
    if (!partnerId) {
      return;
    }

    onChange([...entries, newPartnerEntry(partnerId)]);
  }

  function remove(index: number) {
    onChange(entries.filter((_, i) => i !== index));
  }

  // Só os parceiros da origem chamam: `grant` existe.
  function updateOrigin(patch: PartnerOptions) {
    onOriginChange?.({
      ...originPartners,
      [grant!.slot]: { ...originPartners[grant!.slot], ...patch },
    });
  }

  function updateGranted(key: string, patch: PartnerOptions) {
    onGrantedChange?.({
      ...grantedPartners,
      [key]: { ...grantedPartners[key], ...patch },
    });
  }

  function renderCard({
    entry,
    index,
  }: {
    entry: ResolvedPartner;
    index: number;
  }) {
    const partner = partnerCatalog[entry.id]!;
    const fromOrigin = Boolean(entry.fromOrigin);
    const fromGrant = Boolean(entry.fromGrant);
    const fixed = fromOrigin || fromGrant;
    const choice = getEntrySkillChoice(entry);
    const applied = describeEffect(partner.effects?.[entry.level]);
    const patch = (next: PartnerOptions) => {
      if (fromGrant) {
        updateGranted(entry.fromGrant!, next);
      } else if (fromOrigin) {
        updateOrigin(next);
      } else {
        update(index, next);
      }
    };
    const entryError = getEntryErrors(entry).join(" ");
    const errorId = `${helpId}-${entry.id}`;
    // Sobras de um nível maior (parceiro que voltou a exigir menos perícias)
    // não aparecem nem voltam a ser gravadas.
    const skillsChosen = (entry.skills || []).slice(0, choice?.count ?? 0);

    return (
      <div
        key={`${entry.id}-${entry.fromGrant || entry.fromOrigin || "escolha"}`}
        className={styles.item}
        {...(entryError && {
          role: "group",
          "aria-label": partner.name,
          "aria-describedby": errorId,
        })}
      >
        <div className={styles.header}>
          <strong>{partner.name}</strong>
          <span className={styles.kind}>
            {PARTNER_KIND_LABELS[partner.kind]}
            {partner.size ? ` · ${partner.size}` : ""} ·{" "}
            {PARTNER_LEVEL_LABELS[entry.level]}
            {fromOrigin ? " · concedido pela origem" : ""}
            {fromGrant ? " · concedido por um poder" : ""}
          </span>
          <SourceBadge source={partner.source} />
          {!fixed && (
            <Button
              variant="outline"
              onClick={() => remove(index)}
              aria-label={`Remover ${partner.name}`}
            >
              Remover
            </Button>
          )}
        </div>
        {entry.alternatives && (
          <SelectField
            label={`Tipo de parceiro (${partner.name})`}
            value={entry.id}
            onChange={(event) =>
              updateGranted(entry.fromGrant!, {
                partnerId: event.target.value,
                skills: [],
              })
            }
          >
            {entry.alternatives.map((alternative) => (
              <option key={alternative} value={alternative}>
                {partnerCatalog[alternative]?.name}
              </option>
            ))}
          </SelectField>
        )}
        {partner.description && (
          <p className={styles.description}>{partner.description}</p>
        )}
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
                value={skillsChosen[slot] || ""}
                onChange={(event) => {
                  const next = [...skillsChosen];

                  next[slot] = event.target.value;
                  patch({ skills: next.filter(Boolean) });
                }}
              >
                <option value="">Selecione</option>
                {skillOptions
                  .filter(
                    (skill) =>
                      !choice.excludedSkills.includes(skill.id) &&
                      (skill.id === skillsChosen[slot] ||
                        !skillsChosen.includes(skill.id)),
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
            Na ficha{partner.kind === "mount" ? " (montado)" : ""}: {applied}.
          </p>
        )}
        {partner.kind === "mount" && (
          <CheckboxField
            variant="inline"
            checked={Boolean(entry.mounted)}
            onChange={() => patch({ mounted: !entry.mounted })}
          >
            Montado (aplica os bônus na ficha)
          </CheckboxField>
        )}
        {partner.kind === "mount" &&
          !fixed &&
          paladinLevel >= SACRED_MOUNT_MINIMUM_LEVEL && (
            <CheckboxField
              variant="inline"
              checked={Boolean(entry.sacred)}
              onChange={() => update(index, { sacred: !entry.sacred })}
            >
              É a montaria sagrada do paladino (veterano; mestre no 11º nível)
            </CheckboxField>
          )}
        {!fixed && (
          <CheckboxField
            variant="inline"
            checked={Boolean(entry.outsideLimit)}
            onChange={() =>
              update(index, { outsideLimit: !entry.outsideLimit })
            }
          >
            Não conta no limite de parceiros
          </CheckboxField>
        )}
        {fromOrigin && entry.outsideLimit && (
          <p className={styles.description}>
            Não conta no limite de parceiros.
          </p>
        )}
        <FieldError id={errorId}>{entryError}</FieldError>
      </div>
    );
  }

  return (
    <div className={styles.picker}>
      <div className={styles.pickerHeading}>
        <strong>{isMount ? "Montarias" : "Parceiros"}</strong>
        <HelpIconButton
          expanded={showHelp}
          controls={helpId}
          subject={isMount ? "montarias" : "parceiros"}
          onClick={() => setShowHelp((current) => !current)}
        />
      </div>

      {showHelp && (
        <div id={helpId}>
          <ProgressionNote>
            {isMount
              ? "Montarias são parceiros: a inicial comprada é iniciante e conta no limite de parceiros. "
              : "Parceiros não têm turno nem ficha própria: cada um auxilia o personagem com bônus conforme o poder. "}
            Limite no {level}º nível: {limit} (em uso: {counted}). Aviso: o
            poder evolui sozinho com o nível do personagem, como o companheiro
            animal do druida (iniciante, veterano a partir do{" "}
            {PARTNER_VETERAN_LEVEL}º nível e mestre a partir do{" "}
            {PARTNER_MASTER_LEVEL}º); o Livro Base deixa isso a cargo do mestre,
            que pode decidir diferente na mesa. Parceiros dados por origens
            ficam sempre iniciantes; os dados por poderes de classe seguem a
            classe que os concede. Só Defesa, resistências e perícias entram na
            ficha, e parceiros não acumulam bônus entre si (vale o maior de cada
            um).
          </ProgressionNote>
        </div>
      )}

      {grant?.alikunha && !isMount && (
        <SelectField
          label="Alikunhá (parceiro da origem)"
          errorId={`${helpId}-alikunha`}
          error={errors.find((error) => error === ALIKUNHA_ERROR)}
          value={originPartners.alikunha?.choice || ""}
          onChange={(event) =>
            updateOrigin({
              choice: event.target.value,
              skills: [],
              mounted: false,
            })
          }
        >
          <option value="">Selecione o elemento e o tipo</option>
          {Object.entries(ALIKUNHA_ELEMENTS).map(
            ([element, { label, types }]) => (
              <optgroup key={element} label={label}>
                {types.map((typeId) => (
                  <option key={typeId} value={`${element}:${typeId}`}>
                    {label}: {partnerCatalog[typeId]?.name}
                  </option>
                ))}
              </optgroup>
            ),
          )}
        </SelectField>
      )}

      {shown.length === 0 && !showOriginEntry && grantedShown.length === 0 && (
        <p className={styles.empty}>
          {isMount
            ? "Nenhuma montaria escolhida."
            : "Nenhum parceiro escolhido."}
        </p>
      )}

      <div className={styles.list}>
        {showOriginEntry && renderCard({ entry: originEntry!, index: -1 })}
        {grantedShown.map((entry) => renderCard({ entry, index: -1 }))}
        {shown.map(renderCard)}
      </div>
      <FieldError>{listErrors.join(" ")}</FieldError>

      {options.length > 0 && (
        <Button
          className={styles.addButton}
          variant="outline"
          onClick={() => setAdding(true)}
          aria-label={isMount ? "Adicionar montaria" : "Adicionar parceiro"}
          title={isMount ? "Adicionar montaria" : "Adicionar parceiro"}
        >
          <Plus />
        </Button>
      )}
      {adding && (
        <PartnerAddModal
          title={isMount ? "Adicionar montaria" : "Adicionar parceiro"}
          options={options}
          onSelect={add}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}

export default PartnerPicker;
