import { useState } from "react";

import Button from "@/components/Button";
import CharacterPortrait from "@/features/character-sheet/components/CharacterPortrait";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import { canLevelUp } from "@/features/character-sheet/lib/level-up.js";
import { buildSheetView } from "@/features/character-sheet/lib/sheet-view.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

import styles from "./index.module.css";

const TABS = [
  { id: "defense", label: "Defesa", icon: "fa-shield-alt" },
  { id: "powers", label: "Poderes", icon: "fa-bolt" },
  { id: "spells", label: "Magias", icon: "fa-magic" },
  { id: "equipment", label: "Equipamento", icon: "fa-suitcase" },
];

const signed = (value) => (value > 0 ? `+${value}` : String(value));

function Stat({ label, value }) {
  return (
    <div className={styles.stat}>
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );
}

function NameList({ title, names, empty }) {
  return (
    <div className={styles.block}>
      <h4>{title}</h4>
      {names.length > 0 ? (
        <ul className={styles.chips}>
          {names.map((name, index) => (
            <li key={`${name}-${index}`}>{name}</li>
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>{empty}</p>
      )}
    </div>
  );
}

function DefenseTab({ sheet }) {
  const { defense } = sheet;

  if (!defense) {
    return <p className={styles.muted}>Defesa indisponível.</p>;
  }

  const parts = [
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
    </div>
  );
}

function SpellsTab({ sheet }) {
  if (sheet.spells.length === 0) {
    return <p className={styles.muted}>Este personagem não conhece magias.</p>;
  }

  return (
    <div className={styles.spellGroups}>
      {sheet.spells.map((group) => (
        <div className={styles.block} key={group.classId}>
          <h4>{group.className}</h4>
          <ul className={styles.spellList}>
            {group.spells.map((spell) => (
              <li key={spell.id}>
                <strong>{spell.name}</strong>
                <span className={styles.badge}>{spell.circle}º círculo</span>
                {spell.description && <p>{spell.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function EquipmentTab({ sheet }) {
  const { equipment } = sheet;

  return (
    <div className={styles.block}>
      <ul className={styles.equipmentList}>
        {equipment.armorName && <li>Armadura: {equipment.armorName}</li>}
        {equipment.shieldName && <li>Escudo: {equipment.shieldName}</li>}
        {equipment.items.map((item, index) => (
          <li key={`${item.name}-${index}`}>
            {item.name}
            {item.quantity > 1 && ` ×${item.quantity}`}
          </li>
        ))}
      </ul>
      {!equipment.armorName &&
        !equipment.shieldName &&
        equipment.items.length === 0 && (
          <p className={styles.muted}>Nenhum item.</p>
        )}
      {equipment.carriedSpaces !== null && (
        <p className={equipment.overloaded ? styles.alert : styles.muted}>
          Carga: {equipment.carriedSpaces}/{equipment.carryingCapacity} espaços
          {equipment.overloaded && " — sobrecarregado"}
        </p>
      )}
    </div>
  );
}

// Ficha final do personagem: cabeçalho, atributos, deslocamento, perícias e
// abas de Defesa, Poderes, Magias e Equipamento.
function CharacterSheet({ character, onLevelUp }) {
  const { view, draft } = character;
  const sheet = buildSheetView(character);
  const [tab, setTab] = useState("defense");
  const [usesSkillId, setUsesSkillId] = useState(null);

  return (
    <article className={styles.sheet}>
      <header className={styles.header}>
        <CharacterPortrait url={sheet.imageUrl} name={draft.name} />
        <div className={styles.identity}>
          <h2>{sheet.name}</h2>
          <p>{sheet.subtitle}</p>
          <p className={styles.muted}>Nível {sheet.level}</p>
          {onLevelUp && (
            <Button
              className={styles.levelUp}
              icon="fa-arrow-up"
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

      <div className={styles.columns}>
        <section className={styles.panel} aria-label="Perícias">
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
                  aria-label={`Ver usos de ${skill.name}`}
                >
                  <span>
                    {skill.trained && (
                      <i className="fas fa-check" aria-hidden="true"></i>
                    )}{" "}
                    {skill.name}
                  </span>
                  <strong>
                    {skill.score === null || skill.score === undefined
                      ? "—"
                      : signed(skill.score)}
                  </strong>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.panel} aria-label="Detalhes da ficha">
          <div className={styles.tabs} role="tablist" aria-label="Seções">
            {TABS.map((item) => (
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
                onClick={() => setTab(item.id)}
              >
                <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <div role="tabpanel">
            {tab === "defense" && <DefenseTab sheet={sheet} />}
            {tab === "powers" && (
              <>
                <NameList
                  title="Habilidades raciais"
                  names={view.raceFeatureNames}
                  empty="Nenhuma."
                />
                <NameList
                  title="Habilidades de classe"
                  names={view.summaryClassFeatureNames}
                  empty="Nenhuma."
                />
                <NameList
                  title="Poderes e benefícios"
                  names={view.summaryPowerNames}
                  empty="Nenhum poder escolhido."
                />
              </>
            )}
            {tab === "spells" && <SpellsTab sheet={sheet} />}
            {tab === "equipment" && <EquipmentTab sheet={sheet} />}
          </div>
        </section>
      </div>

      {usesSkillId && (
        <SkillUsesModal
          initialSkillId={usesSkillId}
          onClose={() => setUsesSkillId(null)}
        />
      )}
    </article>
  );
}

export default CharacterSheet;
