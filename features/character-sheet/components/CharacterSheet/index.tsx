"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import {
  ArrowUpIcon,
  BackpackIcon,
  CheckIcon,
  DicesIcon,
  GraduationCapIcon,
  PawPrintIcon,
  PlusIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

import ConfirmDialog from "@/components/ConfirmDialog";
import StatCard from "@/components/StatCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdjustmentField from "@/features/character-sheet/components/AdjustmentField";
import AttacksCard from "@/features/character-sheet/components/AttacksCard";
import CarriedItems from "@/features/character-sheet/components/CarriedItems";
import CharacterPortrait from "@/features/character-sheet/components/CharacterPortrait";
import CollapsibleList from "@/features/character-sheet/components/CollapsibleList";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import LoadMeter from "@/features/character-sheet/components/LoadMeter";
import PartnerAddModal from "@/features/character-sheet/components/PartnerAddModal";
import RollDialog, {
  type TestRoll,
} from "@/features/character-sheet/components/RollDialog";
import SkillLegend from "@/features/character-sheet/components/SkillLegend";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import SpellDialog from "@/features/character-sheet/components/SpellDialog";
import TableTools from "@/features/character-sheet/components/TableTools";
import VitalsCard from "@/features/character-sheet/components/VitalsCard";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import {
  getAddablePartners,
  newPartnerEntry,
} from "@/features/character-sheet/lib/partner-options.ts";
import {
  describeAdjustment,
  getProficiencyLabel,
  signed,
} from "@/features/character-sheet/lib/labels.ts";
import { canLevelUp } from "@/features/character-sheet/lib/level-up.ts";
import {
  buildSheetView,
  getLevelExperience,
  needsInitialMoneyRoll,
  type SheetEntry,
} from "@/features/character-sheet/lib/sheet-view.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import {
  buildSpellCasting,
  buildTableContext,
  buildAttacks,
  getLastingEffects,
  getSkillEffects,
  getTestBoosts,
  raiseAttributes,
  type SpellCasting,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";
import type { PartnerSelection } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { getCharacterLevel } from "@/features/character-sheet/lib/rules/progression.ts";
import {
  adjust,
  changeMana,
  getAvailableMana,
  startTurn,
  toPoints,
  type Adjustment,
  type ManaPool,
  type Vitals,
} from "@/features/character-sheet/lib/vitals.ts";

type LastingEffect = ReturnType<typeof getLastingEffects>[number];
type SheetView = ReturnType<typeof buildSheetView>;

const formatScore = (score: number | null | undefined) =>
  score == null ? "—" : signed(score);

const formatXp = (experience: number) => experience.toLocaleString("pt-BR");

const formatMoney = (money: number | null) =>
  (money ?? 0).toLocaleString("pt-BR");

const formatPoints = (total: number | null, lost: number) =>
  total === null ? "—" : `${total - lost}/${total}`;
const formatTemporary = (points: number) =>
  points
    ? `+${points} ${points === 1 ? "temporário" : "temporários"}`
    : undefined;

const WIDE_SCREEN = "(min-width: 901px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE_SCREEN);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

// Aba com ícone. No cartão estreito, só a escolhida mostra o nome. Com a quinta
// aba (Melhor amigo), os nomes precisam de um cartão mais largo.
function IconTab({
  value,
  icon: Icon,
  children,
}: {
  value: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <TabsTrigger
      value={value}
      className="group/tab @max-[17.5rem]/sections:px-1"
    >
      <Icon />
      <span className="@max-[34rem]/sections:group-has-[>:nth-child(5)]/tabs-list:group-not-data-active/tab:sr-only @max-[26rem]/sections:group-not-data-active/tab:sr-only">
        {children}
      </span>
    </TabsTrigger>
  );
}

function DefenseTab({
  sheet,
  effectDefense,
}: {
  sheet: SheetView;
  // O que os efeitos ligados somam.
  effectDefense: number;
}) {
  const { defense } = sheet;

  if (!defense) {
    return <p className="text-muted-foreground">Defesa indisponível.</p>;
  }

  const parts: [label: string, value: number][] = [
    ["Base", defense.base],
    ["Armadura", defense.armor],
    ["Escudo", defense.shield],
    ["Atributos e habilidades", defense.other],
  ];

  if (effectDefense) {
    parts.push(["Efeitos ativos", effectDefense]);
  }

  return (
    <div className="flex flex-col gap-4">
      <dl className="divide-y">
        {parts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">{signed(value)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 py-2 text-base font-semibold text-primary">
          <dt>Defesa</dt>
          <dd className="tabular-nums">{defense.total + effectDefense}</dd>
        </div>
      </dl>
      <p className="text-muted-foreground">
        Penalidade de armadura: {defense.armorPenalty}
      </p>
      {sheet.defenseTraits.length > 0 && (
        <ul className="list-disc space-y-1 pl-4.5">
          {sheet.defenseTraits.map((line) => (
            <li key={line}>{line}</li>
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
    <div className="flex flex-col gap-5">
      {companions.map((companion) => (
        <div key={companion.id} className="flex flex-col gap-3">
          <h3 className="text-base font-semibold">{companion.title}</h3>
          {companion.lines.map((line) => (
            <p key={line} className="text-muted-foreground">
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
    </div>
  );
}

function SpellsTab({
  sheet,
  context,
  mana,
}: {
  sheet: SheetView;
  context: TableContext;
  mana: ManaPool;
}) {
  const [casting, setCasting] = useState<SpellCasting | null>(null);

  return (
    <>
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
            action: (
              <Button
                variant="outline"
                aria-label={`Lançar ${spell.name}`}
                onClick={() =>
                  setCasting(
                    buildSpellCasting(context, {
                      spellId: spell.id,
                      groupId: group.classId,
                      attribute: spell.attribute,
                    }),
                  )
                }
              >
                <DicesIcon />
                Lançar
              </Button>
            ),
          })),
        }))}
      />
      {casting && (
        <SpellDialog
          casting={casting}
          mana={mana}
          onClose={() => setCasting(null)}
        />
      )}
    </>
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
      icon: UsersIcon,
      entries: partners,
      empty: "Nenhum parceiro selecionado.",
    },
    {
      id: "mounts",
      label: "Montarias",
      icon: PawPrintIcon,
      entries: mounts,
      empty: "Nenhuma montaria selecionada.",
    },
  ];
  const isMount = selected === "mounts";
  const { draft, progressionSummary } = character;
  const entries = draft.partners || [];
  const options = onPartnersChange
    ? getAddablePartners({
        isMount,
        enabledSources,
        entries,
        deityId: draft.deityId || null,
        classLevels: progressionSummary?.classLevels || {},
        divineStatus: draft.divineStatus || 0,
      })
    : [];
  const addLabel = isMount ? "Adicionar montaria" : "Adicionar parceiro";

  return (
    <Card role="region" aria-label="Parceiros e montarias">
      <CardContent className="gap-4">
        <Tabs value={selected} onValueChange={setSelected} className="gap-4">
          <TabsList className="w-full" aria-label="Parceiros e montarias">
            {tabs.map(({ id, label, icon: Icon, entries }) => (
              <TabsTrigger key={id} value={id}>
                <Icon />
                {label} ({entries.length})
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map(({ id, label, entries, empty }) => (
            <TabsContent key={id} value={id}>
              <CollapsibleList
                empty={empty}
                groups={[{ id, label, entries }]}
              />
            </TabsContent>
          ))}
        </Tabs>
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
      </CardContent>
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
    </Card>
  );
}

function EquipmentTab({
  character,
  sheet,
  needsMoneyRoll = false,
  onRollMoney,
  onMoneyChange,
}: {
  character: CharacterCreation;
  sheet: SheetView;
  needsMoneyRoll?: boolean;
  onRollMoney: () => void;
  onMoneyChange: (adjustment: Adjustment) => string | void;
}) {
  const { equipment, money } = sheet;
  const { draft, view, actions, getFieldErrors } = character;
  const [editing, setEditing] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="outline"
        className="self-start"
        onClick={() => setEditing(true)}
      >
        <BackpackIcon />
        Adicionar ou remover itens
      </Button>
      {editing && (
        <GuideDialog
          title="Adicionar ou remover itens"
          regionLabel="Equipamento"
          onClose={() => setEditing(false)}
        >
          <CarriedItems
            equipment={draft.equipment}
            onChange={(next) => actions.set("equipment", next)}
            classId={draft.classId}
            summary={view.summaryEquipmentLoad}
            movement={view.summaryMovement}
            getFieldErrors={getFieldErrors}
          />
        </GuideDialog>
      )}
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
      {equipment.carriedSpaces !== null &&
        equipment.carryingCapacity !== null && (
          <LoadMeter
            carried={equipment.carriedSpaces}
            capacity={equipment.carryingCapacity}
            overloaded={equipment.overloaded}
          />
        )}
      <div className="w-48 max-w-full">
        <AdjustmentField
          label="Dinheiro (T$)"
          value={formatMoney(money)}
          onApply={onMoneyChange}
        />
      </div>
      {needsMoneyRoll && (
        <Alert role="note" className="items-center sm:grid-cols-[1fr_auto]">
          <AlertDescription className="text-foreground">
            O dinheiro inicial do 1º nível ainda não foi rolado (4d6 T$).
          </AlertDescription>
          <Button
            variant="outline"
            className="justify-self-start max-sm:mt-2"
            onClick={onRollMoney}
          >
            Rolar dinheiro inicial
          </Button>
        </Alert>
      )}
    </div>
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
  const baseTable = buildTableContext(character, sheet);
  const hasCompanion = sheet.trainer.companions.length > 0;
  const [usesSkillId, setUsesSkillId] = useState<string | null>(null);
  const [testRoll, setTestRoll] = useState<TestRoll | null>(null);
  const [confirmingLevel, setConfirmingLevel] = useState(false);
  // Em telas menores, informações e perícias viram duas abas.
  const [mobileView, setMobileView] = useState("info");
  const isWide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_SCREEN).matches,
    () => true,
  );
  // Mudanças de PV, PM, experiência e dinheiro desde que a ficha abriu, para o
  // "Desfazer".
  const [history, setHistory] = useState<
    { label: string; revert: (level: number) => void }[]
  >([]);
  const { vitals } = draft;
  const remember = (label: string, revert: (level: number) => void) =>
    setHistory([...history, { label, revert }]);
  const totalHitPoints = view.summaryHitPoints ?? null;
  const totalMana = view.summaryMana ?? null;
  const changeVitals = (label: string, next: Vitals) => {
    remember(label, () => character.actions.set("vitals", vitals));
    character.actions.set("vitals", next);
  };
  const undo = () => {
    history.at(-1)!.revert(sheet.level);
    setHistory(history.slice(0, -1));
  };
  const nextExperience = getLevelExperience(sheet.level + 1);
  const canReachNext = getCharacterLevel(sheet.experience) > sheet.level;
  const changeExperience = (adjustment: Adjustment) => {
    const experience = adjust(sheet.experience, adjustment);
    const minimum = getLevelExperience(sheet.level) ?? 0;

    if (experience < minimum) {
      return `O nível ${sheet.level} começa em ${formatXp(minimum)}.`;
    }

    remember(describeAdjustment(adjustment, "experiência"), () =>
      character.actions.set("experience", draft.experience),
    );
    character.actions.set("experience", toPoints(experience));
  };
  const changeMoney = (adjustment: Adjustment) => {
    const { initialMoneyState, initialMoney = null, actions } = character;
    const money = adjust(sheet.money ?? 0, adjustment);

    if (money < 0) {
      return `O personagem só tem T$ ${formatMoney(sheet.money)}.`;
    }

    remember(describeAdjustment(adjustment, "T$"), (level) =>
      actions.setInitialMoney({
        ...(initialMoneyState ?? { value: initialMoney }),
        level,
      }),
    );
    actions.setInitialMoney({
      level: sheet.level,
      // O bônus da origem é guardado à parte e somado de volta.
      value: toPoints(money) - character.originMoneyBonus,
      adjusted: true,
    });
  };
  const mana: ManaPool =
    totalMana === null
      ? { available: 0, spend: () => {} }
      : {
          available: getAvailableMana(vitals, totalMana),
          spend: (cost, label) => {
            if (cost > 0) {
              changeVitals(
                `${label} (−${cost} PM)`,
                changeMana(vitals, -cost, totalMana),
              );
            }
          },
        };
  const currentHitPoints = (totalHitPoints ?? 0) - vitals.hitPointsLost;
  const halfHitPoints = (totalHitPoints ?? 0) / 2;
  // Os efeitos ligados e os que a ficha sabe quando valem.
  const effects = [
    ...vitals.activeEffects,
    ...(currentHitPoints <= halfHitPoints ? ["coragem-aguerrida"] : []),
    ...(currentHitPoints < halfHitPoints ? ["under-half"] : []),
    "avenging-aura",
  ];
  const lasting = getLastingEffects(buildAttacks(baseTable), effects);
  const activeEffects = lasting.filter(({ id }) => effects.includes(id));
  const table = raiseAttributes(baseTable, activeEffects);
  const effectDefense = activeEffects.reduce(
    (sum, { effect }) => sum + (effect.defense || 0),
    0,
  );
  const newTurn = activeEffects.some(
    ({ sustained, oneTurn, effect }) =>
      sustained ||
      oneTurn ||
      effect.turnHitPoints ||
      effect.turnTemporaryHitPoints,
  )
    ? () =>
        changeVitals(
          "novo turno",
          startTurn(
            vitals,
            activeEffects,
            totalMana ?? 0,
            table.healingOverflow === "always" ? 2 * table.rest.level : 0,
          ),
        )
    : undefined;
  const changeEffect = (option: LastingEffect, active: boolean) => {
    const { id, label, mana: cost, effect } = option;

    if (!active) {
      const others = vitals.activeEffects.filter((other) => other !== id);
      // O que só vale com ele, como a Fúria Rústica com a Fúria, acaba junto.
      const possible = getLastingEffects(buildAttacks(baseTable), others);

      changeVitals(`fim de ${label}`, {
        ...vitals,
        activeEffects: others.filter((other) =>
          possible.some(({ id }) => id === other),
        ),
      });
      return;
    }

    const paid = changeMana(vitals, -cost, totalMana ?? 0);
    // Uma postura de combate tira a outra, a não ser com Mestre das Posturas.
    const kept =
      id.startsWith("stance-") && !table.abilities.includes("stance-master")
        ? paid.activeEffects.filter((other) => !other.startsWith("stance-"))
        : paid.activeEffects;

    changeVitals(`${label}${cost > 0 ? ` (−${cost} PM)` : ""}`, {
      ...paid,
      temporaryHitPoints:
        paid.temporaryHitPoints + (effect.temporaryHitPoints || 0),
      temporaryMana: paid.temporaryMana + (effect.temporaryMana || 0),
      activeEffects: [...kept, id],
    });
  };
  const skillRows = view.summarySkillRows.map((skill) => {
    const base = table.skillScores[skill.id] ?? skill.score;
    const bonuses = getSkillEffects(table, activeEffects, skill.id);

    return {
      ...skill,
      base,
      bonuses,
      score:
        base == null
          ? base
          : bonuses.reduce((sum, { value }) => sum + value, base),
    };
  });
  // Em tela larga as duas partes aparecem juntas, sem abas: não há painel a anunciar.
  const getPanelProps = (view: string) => ({
    id: `sheet-${view}`,
    ...(!isWide && {
      role: "tabpanel",
      "aria-labelledby": `sheet-${view}-tab`,
    }),
  });

  return (
    <article className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="flex-row items-center gap-4">
            <CharacterPortrait url={sheet.imageUrl} name={draft.name} />
            <div className="flex min-w-0 flex-col items-start gap-1">
              <h2 className="text-xl font-semibold wrap-anywhere">
                {sheet.name}
              </h2>
              <p>{sheet.subtitle}</p>
              <p className="text-muted-foreground">Nível {sheet.level}</p>
              <div className="mt-1 w-40 max-w-full">
                <AdjustmentField
                  label="Experiência"
                  value={formatXp(sheet.experience)}
                  onApply={changeExperience}
                />
              </div>
              <p
                role="status"
                className={cn(
                  "text-sm",
                  canReachNext
                    ? "font-medium text-success"
                    : "text-muted-foreground",
                )}
              >
                {nextExperience === undefined
                  ? "Nível máximo"
                  : canReachNext
                    ? `Já pode subir para o nível ${sheet.level + 1}!`
                    : `Nível ${sheet.level + 1} com ${formatXp(nextExperience)}`}
              </p>
              {onLevelUp && (
                <Button
                  className="mt-1"
                  variant={canReachNext ? "default" : "outline"}
                  disabled={!canLevelUp(sheet.level)}
                  onClick={() =>
                    canReachNext ? onLevelUp() : setConfirmingLevel(true)
                  }
                >
                  <ArrowUpIcon />
                  Subir de nível
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-2 gap-3 max-sm:*:last:col-span-2 sm:grid-cols-3">
          <StatCard
            label="PV"
            value={formatPoints(totalHitPoints, vitals.hitPointsLost)}
            hint={formatTemporary(vitals.temporaryHitPoints)}
          />
          <StatCard
            label="PM"
            value={formatPoints(
              totalMana,
              Math.min(vitals.manaLost, totalMana ?? 0),
            )}
            hint={formatTemporary(vitals.temporaryMana)}
          />
          <StatCard
            label="Defesa"
            value={
              view.summaryDefense == null
                ? "—"
                : view.summaryDefense + effectDefense
            }
            hint={
              effectDefense
                ? `${signed(effectDefense)} dos efeitos ativos`
                : undefined
            }
          />
        </div>
      </div>

      {totalHitPoints !== null && totalMana !== null && (
        <VitalsCard
          vitals={vitals}
          hitPoints={totalHitPoints}
          mana={totalMana}
          healingOverflow={table.healingOverflow}
          rest={table.rest}
          undoLabel={history.at(-1)?.label}
          onChange={changeVitals}
          onUndo={undo}
        />
      )}

      <Card role="region" aria-label="Atributos">
        <CardContent>
          <ul className="grid grid-cols-3 gap-y-4 text-center md:grid-cols-6 md:divide-x">
            {ATTRIBUTE_IDS.map((id) => (
              <li key={id} className="flex flex-col items-center">
                <strong className="text-2xl text-primary tabular-nums">
                  {table.attributes[id] === undefined
                    ? "—"
                    : signed(table.attributes[id])}
                </strong>
                <span className="text-xs text-muted-foreground">
                  {ATTRIBUTE_LABELS[id]}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="mt-2"
                  disabled={table.attributes[id] === undefined}
                  aria-label={`Rolar ${ATTRIBUTE_LABELS[id]}`}
                  onClick={() =>
                    setTestRoll({
                      title: `Teste de ${ATTRIBUTE_LABELS[id]}`,
                      parts: [
                        {
                          label: ATTRIBUTE_LABELS[id],
                          value: table.attributes[id] || 0,
                        },
                      ],
                    })
                  }
                >
                  <DicesIcon />
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Tabs
        value={mobileView}
        onValueChange={setMobileView}
        className="lg:hidden"
      >
        <TabsList className="w-full" aria-label="Informações ou perícias">
          <TabsTrigger
            id="sheet-info-tab"
            value="info"
            aria-controls="sheet-info"
          >
            Informações
          </TabsTrigger>
          <TabsTrigger
            id="sheet-skills-tab"
            value="skills"
            aria-controls="sheet-skills"
          >
            Perícias
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div
          {...getPanelProps("info")}
          className={cn(
            "flex min-w-0 flex-col gap-4",
            mobileView !== "info" && "max-lg:hidden",
          )}
        >
          <Card role="region" aria-label="Tamanho e deslocamento">
            <CardContent>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(--spacing(30),1fr))]">
                {[
                  ["Tamanho", sheet.size],
                  ...sheet.movement.map(({ label, meters, squares }) => [
                    label,
                    `${meters} m (${squares} q)`,
                  ]),
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          {sheet.proficiencies.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>
                  <h3 className="text-lg">Proficiências</h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-wrap gap-1.5">
                  {sheet.proficiencies.map((proficiency) => (
                    <li key={proficiency}>
                      <Badge variant="secondary">
                        {getProficiencyLabel(proficiency)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {view.summaryAttributes && (
            <AttacksCard
              context={table}
              lasting={lasting.filter(({ automatic }) => !automatic)}
              effects={effects}
              mana={mana}
              onEffectChange={changeEffect}
              onNewTurn={newTurn}
            />
          )}

          <Card role="region" aria-label="Detalhes da ficha">
            <CardContent>
              <Tabs
                defaultValue="defense"
                className="@container/sections gap-4"
              >
                <TabsList className="w-full" aria-label="Seções">
                  <IconTab value="defense" icon={ShieldIcon}>
                    Defesa
                  </IconTab>
                  <IconTab value="powers" icon={ZapIcon}>
                    Poderes
                  </IconTab>
                  <IconTab value="spells" icon={SparklesIcon}>
                    Magias
                  </IconTab>
                  {hasCompanion && (
                    <IconTab value="companion" icon={PawPrintIcon}>
                      Melhor amigo
                    </IconTab>
                  )}
                  <IconTab value="equipment" icon={BackpackIcon}>
                    Equipamento
                  </IconTab>
                </TabsList>
                <TabsContent value="defense">
                  <DefenseTab sheet={sheet} effectDefense={effectDefense} />
                </TabsContent>
                <TabsContent value="powers">
                  <PowersTab sheet={sheet} />
                </TabsContent>
                <TabsContent value="spells">
                  <SpellsTab sheet={sheet} context={table} mana={mana} />
                </TabsContent>
                {hasCompanion && (
                  <TabsContent value="companion">
                    <CompanionTab sheet={sheet} />
                  </TabsContent>
                )}
                <TabsContent value="equipment">
                  <EquipmentTab
                    character={character}
                    sheet={sheet}
                    needsMoneyRoll={needsInitialMoneyRoll(character)}
                    onRollMoney={character.actions.rollInitialMoney}
                    onMoneyChange={changeMoney}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
          <PartnersPanel
            sheet={sheet}
            character={character}
            onPartnersChange={onPartnersChange}
          />
          <TableTools
            context={table}
            effects={effects}
            mana={mana}
            divineStatus={draft.divineStatus || 0}
            craftSkills={view.summarySkillRows.filter(
              ({ id, trained }) => id.startsWith("craft") && trained,
            )}
          />
        </div>

        <Card
          {...getPanelProps("skills")}
          className={mobileView === "skills" ? "" : "max-lg:hidden"}
        >
          <CardHeader>
            <CardTitle>
              <h3 className="text-lg">Perícias</h3>
            </CardTitle>
          </CardHeader>
          <CardContent className="gap-3">
            <ul className="divide-y">
              {skillRows.map((skill) => (
                <li key={skill.id} className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    className={cn(
                      "h-10 min-w-0 flex-1 justify-start gap-1.5 px-2",
                      skill.trained
                        ? "font-semibold"
                        : "font-normal text-muted-foreground",
                    )}
                    onClick={() =>
                      setUsesSkillId(skills[skill.id] ? skill.id : "craft")
                    }
                    aria-label={`${skill.name} ${formatScore(skill.score)}${skill.trained ? ", treinada" : ""}, ver usos`}
                  >
                    {skill.trained && <CheckIcon className="text-success" />}
                    <span className="truncate">{skill.name}</span>
                    {skill.trainedOnly && (
                      <GraduationCapIcon className="size-3.5" />
                    )}
                    {skills[skill.id]?.armorPenalty && (
                      <ShieldIcon className="size-3.5" />
                    )}
                    <strong className="ml-auto tabular-nums">
                      {formatScore(skill.score)}
                    </strong>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    // Sem treinamento, algumas perícias não podem ser usadas.
                    disabled={skill.score == null}
                    aria-label={`Rolar ${skill.name}`}
                    onClick={() =>
                      setTestRoll({
                        title: `Teste de ${skill.name}`,
                        parts: [
                          { label: skill.name, value: skill.base || 0 },
                          ...skill.bonuses,
                        ],
                        boosts: getTestBoosts(table, skill.id),
                      })
                    }
                  >
                    <DicesIcon />
                  </Button>
                </li>
              ))}
            </ul>
            <SkillLegend />
          </CardContent>
        </Card>
      </div>

      {onLevelUp && nextExperience !== undefined && (
        <ConfirmDialog
          open={confirmingLevel}
          onOpenChange={setConfirmingLevel}
          title={`Subir para o nível ${sheet.level + 1}?`}
          confirmLabel="Subir de nível"
          onConfirm={onLevelUp}
        >
          Ainda não há experiência para isso. Se continuar, ela muda de{" "}
          {formatXp(sheet.experience)} para {formatXp(nextExperience)}, o mínimo
          do nível {sheet.level + 1}.
        </ConfirmDialog>
      )}
      {testRoll && (
        <RollDialog
          {...testRoll}
          mana={mana}
          onClose={() => setTestRoll(null)}
        />
      )}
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
