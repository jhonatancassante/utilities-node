"use client";

import { useState } from "react";

import Button from "@/components/Button";
import CharacterPortrait from "@/features/character-sheet/components/CharacterPortrait";
import CollapsibleList from "@/features/character-sheet/components/CollapsibleList";
import PartnerAddModal from "@/features/character-sheet/components/PartnerAddModal";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import {
  getAddablePartners,
  newPartnerEntry,
} from "@/features/character-sheet/lib/partner-options.ts";
import { getProficiencyLabel } from "@/features/character-sheet/lib/labels.ts";
import { canLevelUp } from "@/features/character-sheet/lib/level-up.ts";
import {
  buildSheetView,
  needsInitialMoneyRoll,
  type SheetEntry,
} from "@/features/character-sheet/lib/sheet-view.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import type { PartnerSelection } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

import styles from "./index.module.css";

type SheetView = ReturnType<typeof buildSheetView>;

const TABS = [
  { id: "defense", label: "Defesa", icon: "fa-shield-alt" },
  { id: "powers", label: "Poderes", icon: "fa-bolt" },
  { id: "spells", label: "Magias", icon: "fa-magic" },
  { id: "companion", label: "Melhor amigo", icon: "fa-paw" },
  { id: "equipment", label: "Equipamento", icon: "fa-suitcase" },
];

const signed = (value: number) => (value > 0 ? `+${value}` : String(value));
const formatScore = (score: number | null | undefined) =>
  score == null ? "—" : signed(score);

function Stat({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className={styles.stat}>
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );
}

function DefenseTab({ sheet }: { sheet: SheetView }) {
  const { defense } = sheet;

  if (!defense) {
    return <p className={styles.muted}>Defesa indisponível.</p>;
  }

  const parts: [label: string, value: number][] = [
    ["Base", defense.base],
    ["Armadura", defense.armor],
    ["Escudo", defense.shield],
    ["Atributos e habilidades", defense.other],
  ];

  return (
    <div className={styles.defense}>
      <div className={styles.defenseTotal}>
        <strong>{defense.total}</strong>
        <span>Defesa</span>
      </div>
      <ul className={styles.defenseParts}>
        {parts.map(([label, value]) => (
          <li key={label}>
            <span>{label}</span>
            <strong>{signed(value)}</strong>
          </li>
        ))}
      </ul>
      <p className={styles.muted}>
        Penalidade de armadura: {defense.armorPenalty}
      </p>
      {sheet.defenseTraits?.length > 0 && (
        <ul className={styles.defenseParts}>
          {sheet.defenseTraits.map((line) => (
            <li key={line}>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PowersTab({ sheet }: { sheet: SheetView }) {
  const { racial, classFeatures, powers } = sheet.powerGroups;

  return (
    <CollapsibleList
      empty="Nenhum poder ou habilidade."
      groups={[
        { id: "racial", label: "Habilidades raciais", entries: racial },
        {
          id: "class",
          label: "Habilidades e poderes de classe",
          entries: classFeatures,
        },
        { id: "powers", label: "Poderes e benefícios", entries: powers },
      ]}
    />
  );
}

function CompanionTab({ sheet }: { sheet: SheetView }) {
  const { companions, mascots } = sheet.trainer;

  return (
    <>
      {companions.map((companion) => (
        <div key={companion.id}>
          <h3>{companion.title}</h3>
          {companion.lines.map((line) => (
            <p key={line} className={styles.muted}>
              {line}
            </p>
          ))}
          <CollapsibleList
            empty="Nenhum truque."
            groups={[
              {
                id: `${companion.id}-tricks`,
                label: "Truques",
                entries: companion.tricks,
              },
            ]}
          />
        </div>
      ))}
      {mascots.length > 0 && (
        <CollapsibleList
          empty="Nenhum mascote."
          groups={[
            {
              id: "mascots",
              label: "Mascotes",
              // `buildSheetView` só manda mascotes do catálogo, com id.
              entries: mascots as SheetEntry[],
            },
          ]}
        />
      )}
    </>
  );
}

function SpellsTab({ sheet }: { sheet: SheetView }) {
  return (
    <CollapsibleList
      empty="Este personagem não conhece magias."
      groups={sheet.spells.map((group) => ({
        id: group.classId,
        label: group.label || `Magias de ${group.className}`,
        entries: group.spells.map((spell) => ({
          id: spell.id,
          name: spell.name,
          badge: `${spell.circle}º círculo`,
          description: spell.description,
        })),
      }))}
    />
  );
}

type PartnersPanelProps = {
  sheet: SheetView;
  character: CharacterCreation;
  onPartnersChange?: (partners: PartnerSelection[]) => void;
};

// Parceiros e montarias da ficha pronta: o card está sempre visível, com uma
// aba para cada tipo e o botão de adicionar (a edição completa fica na Evolução).
function PartnersPanel({
  sheet,
  character,
  onPartnersChange,
}: PartnersPanelProps) {
  const { partners, mounts } = sheet.partnerGroups;
  const { enabledSources } = useSourceFilter();
  const [selected, setSelected] = useState("partners");
  const [adding, setAdding] = useState(false);
  const tabs = [
    {
      id: "partners",
      label: "Parceiros",
      icon: "fa-users",
      entries: partners,
      isMount: false,
      empty: "Nenhum parceiro selecionado.",
    },
    {
      id: "mounts",
      label: "Montarias",
      icon: "fa-horse",
      entries: mounts,
      isMount: true,
      empty: "Nenhuma montaria selecionada.",
    },
  ];
  const current = tabs.find((item) => item.id === selected) || tabs[0]!;
  const { draft, progressionSummary } = character;
  const entries = draft.partners || [];
  const options = onPartnersChange
    ? getAddablePartners({
        isMount: current.isMount,
        enabledSources,
        entries,
        deityId: draft.deityId || null,
        classLevels: progressionSummary?.classLevels || {},
        divineStatus: draft.divineStatus || 0,
      })
    : [];
  const addLabel = current.isMount
    ? "Adicionar montaria"
    : "Adicionar parceiro";

  return (
    <section className={styles.panel} aria-label="Parceiros e montarias">
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Parceiros e montarias"
      >
        {tabs.map((item) => (
          <button
            type="button"
            role="tab"
            key={item.id}
            aria-selected={current.id === item.id}
            className={
              current.id === item.id
                ? `${styles.tab} ${styles.tabActive}`
                : styles.tab
            }
            title={item.label}
            onClick={() => setSelected(item.id)}
          >
            <i className={`fas ${item.icon}`} aria-hidden="true"></i>
            <span className={styles.tabLabel}>
              {item.label} ({item.entries.length})
            </span>
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <CollapsibleList
          empty={current.empty}
          groups={[
            {
              id: current.id,
              label: current.label,
              entries: current.entries,
            },
          ]}
        />
        {options.length > 0 && (
          <Button
            className={styles.addPartner}
            variant="outline"
            icon="fa-plus"
            onClick={() => setAdding(true)}
            aria-label={addLabel}
            title={addLabel}
          />
        )}
      </div>
      {adding && (
        <PartnerAddModal
          title={addLabel}
          options={options}
          onSelect={(partnerId: string) =>
            onPartnersChange!([...entries, newPartnerEntry(partnerId)])
          }
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  );
}

function EquipmentTab({
  sheet,
  needsMoneyRoll = false,
  onRollMoney,
}: {
  sheet: SheetView;
  needsMoneyRoll?: boolean;
  onRollMoney: () => void;
}) {
  const { equipment, money } = sheet;

  return (
    <>
      <CollapsibleList
        empty="Nenhum item."
        groups={equipment.groups.map((group) => ({
          id: group.id,
          label: group.label,
          entries: group.entries.map((entry) => ({
            id: entry.id,
            name: entry.name,
            badge:
              entry.quantity > 1
                ? `×${entry.quantity}`
                : entry.worn
                  ? "Em uso"
                  : undefined,
            details: entry.details,
            description: entry.description,
          })),
        }))}
      />
      <div className={styles.equipmentFooter}>
        {equipment.carriedSpaces !== null && (
          <span className={equipment.overloaded ? styles.alertText : undefined}>
            Carga: {equipment.carriedSpaces}/{equipment.carryingCapacity}{" "}
            espaços
            {equipment.overloaded && " — sobrecarregado"}
          </span>
        )}
        <span className={styles.money}>
          Dinheiro: T$ {(money ?? 0).toLocaleString("pt-BR")}
        </span>
      </div>
      {needsMoneyRoll && (
        <div className={styles.moneyRoll}>
          <span>
            O dinheiro inicial do 1º nível ainda não foi rolado (4d6 T$).
          </span>
          <Button variant="outline" onClick={onRollMoney}>
            Rolar dinheiro inicial
          </Button>
        </div>
      )}
    </>
  );
}

type CharacterSheetProps = {
  character: CharacterCreation;
  onLevelUp?: () => void;
  onPartnersChange?: (partners: PartnerSelection[]) => void;
};

// Ficha final do personagem: cabeçalho, atributos, deslocamento, perícias e
// abas de Defesa, Poderes, Magias e Equipamento.
function CharacterSheet({
  character,
  onLevelUp,
  onPartnersChange,
}: CharacterSheetProps) {
  const { view, draft } = character;
  const sheet = buildSheetView(character);
  const [tab, setTab] = useState("defense");
  const [usesSkillId, setUsesSkillId] = useState<string | null>(null);
  // Em telas menores, informações e perícias viram duas abas.
  const [mobileView, setMobileView] = useState<"info" | "skills">("info");

  return (
    <article className={styles.sheet}>
      <header className={styles.header}>
        <CharacterPortrait url={sheet.imageUrl} name={draft.name} />
        <div className={styles.identity}>
          <h2>{sheet.name}</h2>
          <p>{sheet.subtitle}</p>
          <p className={styles.muted}>
            Nível {sheet.level}
            {sheet.experience !== null &&
              ` (${sheet.experience.toLocaleString("pt-BR")} exp.)`}
          </p>
          {onLevelUp && (
            <Button
              className={styles.levelUp}
              icon="fa-arrow-up"
              iconOnlyOnMobile
              disabled={!canLevelUp(sheet.level)}
              onClick={onLevelUp}
            >
              Subir de nível
            </Button>
          )}
        </div>
        <div className={styles.vitals}>
          <Stat label="PV" value={view.summaryHitPoints} />
          <Stat label="PM" value={view.summaryMana} />
          <Stat label="Defesa" value={view.summaryDefense} />
        </div>
      </header>

      <section className={styles.panel} aria-label="Atributos">
        <ul className={styles.attributes}>
          {ATTRIBUTE_IDS.map((id) => (
            <li key={id}>
              <strong>
                {view.summaryAttributes?.[id] === undefined
                  ? "—"
                  : signed(view.summaryAttributes[id])}
              </strong>
              <span>{ATTRIBUTE_LABELS[id]}</span>
            </li>
          ))}
        </ul>
      </section>

      <div
        className={styles.viewTabs}
        role="tablist"
        aria-label="Informações ou perícias"
      >
        {(
          [
            ["info", "Informações"],
            ["skills", "Perícias"],
          ] as const
        ).map(([id, label]) => (
          <button
            type="button"
            role="tab"
            key={id}
            aria-selected={mobileView === id}
            className={
              mobileView === id
                ? `${styles.viewTab} ${styles.viewTabActive}`
                : styles.viewTab
            }
            onClick={() => setMobileView(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.columns}>
        <div
          className={`${styles.mainColumn} ${
            mobileView === "info" ? "" : styles.hiddenOnSmall
          }`}
        >
          <section className={styles.panel} aria-label="Tamanho e deslocamento">
            <div className={styles.movement}>
              <div>
                <span>Tamanho</span>
                <strong>{sheet.size}</strong>
              </div>
              {sheet.movement.map((row) => (
                <div key={row.label}>
                  <span>{row.label}</span>
                  <strong>
                    {row.meters} m ({row.squares} q)
                  </strong>
                </div>
              ))}
            </div>
          </section>

          {sheet.proficiencies.length > 0 && (
            <section className={styles.panel} aria-label="Proficiências">
              <h2 className={styles.proficienciesTitle}>Proficiências</h2>
              <ul className={styles.proficiencies}>
                {sheet.proficiencies.map((proficiency) => (
                  <li key={proficiency}>{getProficiencyLabel(proficiency)}</li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.panel} aria-label="Detalhes da ficha">
            <div className={styles.tabs} role="tablist" aria-label="Seções">
              {TABS.filter(
                (item) =>
                  item.id !== "companion" ||
                  sheet.trainer.companions.length > 0,
              ).map((item) => (
                <button
                  type="button"
                  role="tab"
                  key={item.id}
                  aria-selected={tab === item.id}
                  className={
                    tab === item.id
                      ? `${styles.tab} ${styles.tabActive}`
                      : styles.tab
                  }
                  title={item.label}
                  onClick={() => setTab(item.id)}
                >
                  <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                  <span className={styles.tabLabel}>{item.label}</span>
                </button>
              ))}
            </div>
            <div role="tabpanel">
              {tab === "defense" && <DefenseTab sheet={sheet} />}
              {tab === "powers" && <PowersTab sheet={sheet} />}
              {tab === "spells" && <SpellsTab sheet={sheet} />}
              {tab === "companion" && <CompanionTab sheet={sheet} />}
              {tab === "equipment" && (
                <EquipmentTab
                  sheet={sheet}
                  needsMoneyRoll={needsInitialMoneyRoll(character)}
                  onRollMoney={character.actions.rollInitialMoney}
                />
              )}
            </div>
          </section>
          <PartnersPanel
            sheet={sheet}
            character={character}
            onPartnersChange={onPartnersChange}
          />
        </div>

        <section
          className={`${styles.panel} ${
            mobileView === "skills" ? "" : styles.hiddenOnSmall
          }`}
          aria-label="Perícias"
        >
          <h3>Perícias</h3>
          <ul className={styles.skills}>
            {view.summarySkillRows.map((skill) => (
              <li
                key={skill.id}
                className={skill.trained ? styles.trained : ""}
              >
                <button
                  type="button"
                  className={styles.skillButton}
                  onClick={() =>
                    setUsesSkillId(skills[skill.id] ? skill.id : "craft")
                  }
                  aria-label={`${skill.name} ${formatScore(skill.score)}, ver usos`}
                >
                  <span>
                    {skill.trained && (
                      <i className="fas fa-check" aria-hidden="true"></i>
                    )}{" "}
                    {skill.name}
                    {skill.trainedOnly && (
                      <span title="Exige treinamento"> ⭐</span>
                    )}
                    {skills[skill.id]?.armorPenalty && (
                      <span title="Sofre penalidade de armadura"> 🛡️</span>
                    )}
                  </span>
                  <strong>{formatScore(skill.score)}</strong>
                </button>
              </li>
            ))}
          </ul>
          <p className={styles.muted}>
            ⭐ Exige treinamento · 🛡️ Sofre penalidade de armadura
          </p>
        </section>
      </div>

      {usesSkillId && (
        <SkillUsesModal
          skillId={usesSkillId}
          onClose={() => setUsesSkillId(null)}
        />
      )}
    </article>
  );
}

export default CharacterSheet;
