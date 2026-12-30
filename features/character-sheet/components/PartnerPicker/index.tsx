"use client";

import { useId, useMemo, useState } from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import HelpIconButton from "@/features/character-sheet/components/HelpIconButton";
import Hint from "@/components/Hint";
import SelectField from "@/components/SelectField";
import InlineCheckbox from "@/features/character-sheet/components/InlineCheckbox";
import PartnerAddModal, {
  PartnerBadges,
  PartnerLevels,
} from "@/features/character-sheet/components/PartnerAddModal";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import {
  getAddablePartners,
  newPartnerEntry,
} from "@/features/character-sheet/lib/partner-options.ts";
import {
  SheetFieldGrid,
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import type {
  CharacterDraft,
  PartnerOptions,
  PartnerSelection,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import {
  PARTNER_LEVEL_LABELS,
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
  const addLabel = isMount ? "Adicionar montaria" : "Adicionar parceiro";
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
    // O botão some com o parceiro: sem isto, o foco voltaria ao começo da página.
    document.getElementById(`${helpId}-title`)?.focus();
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
        className="flex flex-col gap-3 rounded-lg border p-3"
        {...(entryError && {
          role: "group",
          "aria-label": partner.name,
          "aria-describedby": errorId,
        })}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-h-9 min-w-0 flex-wrap items-center gap-1.5">
            <strong className="mr-1">{partner.name}</strong>
            <Badge>{PARTNER_LEVEL_LABELS[entry.level]}</Badge>
            <PartnerBadges partner={partner} />
            {fixed && (
              <Badge variant="outline">
                {fromOrigin
                  ? "Concedido pela origem"
                  : "Concedido por um poder"}
              </Badge>
            )}
          </div>
          {!fixed && (
            <Hint label="Remover">
              <Button
                variant="destructive"
                size="icon"
                onClick={() => remove(index)}
                aria-label={`Remover ${partner.name}`}
              >
                <Trash2Icon />
              </Button>
            </Hint>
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
          <p className="text-sm">{partner.description}</p>
        )}
        <PartnerLevels partner={partner} current={entry.level} />
        {choice && (
          <div className="flex flex-col gap-3 text-sm">
            <span>
              Escolha {choice.count} perícia(s) (+{choice.bonus} cada):
            </span>
            <SheetFieldGrid>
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
            </SheetFieldGrid>
          </div>
        )}
        {applied && (
          <p className="text-sm font-semibold">
            Na ficha{partner.kind === "mount" ? " (montado)" : ""}: {applied}.
          </p>
        )}
        {partner.kind === "mount" && (
          <InlineCheckbox
            checked={Boolean(entry.mounted)}
            onChange={() => patch({ mounted: !entry.mounted })}
          >
            Montado (aplica os bônus na ficha)
          </InlineCheckbox>
        )}
        {partner.kind === "mount" &&
          !fixed &&
          paladinLevel >= SACRED_MOUNT_MINIMUM_LEVEL && (
            <InlineCheckbox
              checked={Boolean(entry.sacred)}
              onChange={() => update(index, { sacred: !entry.sacred })}
            >
              É a montaria sagrada do paladino (veterano; mestre no 11º nível)
            </InlineCheckbox>
          )}
        {!fixed && (
          <InlineCheckbox
            checked={Boolean(entry.outsideLimit)}
            onChange={() =>
              update(index, { outsideLimit: !entry.outsideLimit })
            }
          >
            Não conta no limite de parceiros
          </InlineCheckbox>
        )}
        {fromOrigin && entry.outsideLimit && (
          <SheetHelper>Não conta no limite de parceiros.</SheetHelper>
        )}
        <FieldError id={errorId}>{entryError}</FieldError>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1">
        <h4
          id={`${helpId}-title`}
          tabIndex={-1}
          className="text-sm font-semibold"
        >
          {isMount ? "Montarias" : "Parceiros"}
        </h4>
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
        <SheetHelper>
          {isMount
            ? "Nenhuma montaria escolhida."
            : "Nenhum parceiro escolhido."}
        </SheetHelper>
      )}

      {showOriginEntry && renderCard({ entry: originEntry!, index: -1 })}
      {grantedShown.map((entry) => renderCard({ entry, index: -1 }))}
      {shown.map(renderCard)}
      <FieldError>{listErrors.join(" ")}</FieldError>

      {options.length > 0 && (
        <Button
          className="self-start"
          variant="outline"
          onClick={() => setAdding(true)}
        >
          <PlusIcon />
          {addLabel}
        </Button>
      )}
      {adding && (
        <PartnerAddModal
          title={addLabel}
          options={options}
          onSelect={add}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}

export default PartnerPicker;
