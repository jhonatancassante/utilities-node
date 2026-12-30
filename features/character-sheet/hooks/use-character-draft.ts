import { useCallback, useMemo, useReducer, useRef, useState } from "react";

import type {
  CharacterState,
  InitialMoneyState,
} from "@/features/character-sheet/lib/character-file.ts";
import {
  buildCreationView,
  type ProgressionSummary,
} from "@/features/character-sheet/lib/creation-view.ts";
import { mergeErrors } from "@/features/character-sheet/lib/creation-steps.ts";
import { rollAttributeSet } from "@/features/character-sheet/lib/rules/attribute-rolling.ts";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  draftReducer,
  initialDraft,
  type CharacterDraft,
  type DraftAction,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { getOriginEquipmentErrors } from "@/features/character-sheet/lib/rules/origin-equipment.ts";
import {
  getSpellcastingProgress,
  resolveSpellcastingLoadout,
} from "@/features/character-sheet/lib/rules/spellcasting.ts";
import {
  initialMoneyByLevel,
  resolveMoneyForLevel,
  rollInitialMoneyDetailed,
} from "@/features/character-sheet/lib/rules/starting-money.ts";

type ActionOf<Type extends DraftAction["type"]> = Extract<
  DraftAction,
  { type: Type }
>;

// Estado da criação de personagem: o rascunho (reducer puro em
// `lib/rules/creation-draft.ts`), o que a tela mostra a partir dele (validação,
// magias iniciais, dinheiro inicial) e as ações com nome. Toda alteração do
// rascunho marca a ficha como "iniciada" e desfaz o "validado".
function useCharacterDraft() {
  const [draft, dispatch] = useReducer(draftReducer, initialDraft);
  const [submitted, setSubmitted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [progressionSummary, setProgressionSummary] =
    useState<ProgressionSummary | null>(null);
  const [initialMoneyState, setInitialMoneyState] =
    useState<InitialMoneyState | null>(null);
  // Saldo definido em cada nível (rolagem ou ajuste manual). Ao voltar a um
  // nível, por exemplo ao cancelar uma subida, o saldo daquele nível volta.
  const moneyByLevel = useRef<Record<number, InitialMoneyState>>({});
  const [originMoneyBonus, setOriginMoneyBonus] = useState(0);

  // Em texto: a evolução depende da validação e refaz `classLevels` a cada vez.
  const classIds = Object.keys(progressionSummary?.classLevels ?? {}).join();
  const validation = useMemo(
    () =>
      validateCharacterCreation(
        draft,
        classIds ? classIds.split(",") : undefined,
      ),
    [draft, classIds],
  );

  const originEquipmentErrors = useMemo(
    () =>
      getOriginEquipmentErrors({
        originId: draft.originId,
        startingEquipment: draft.equipment.startingEquipment,
        trainedSkillIds: validation.trainedSkills,
      }),
    [draft.originId, draft.equipment.startingEquipment, validation],
  );

  const initialSpellcastingProgress = useMemo(() => {
    if (!SPELLCASTING_CLASS_IDS.includes(draft.classId)) {
      return null;
    }

    try {
      return getSpellcastingProgress({
        classId: draft.classId,
        classLevel: 1,
        classPath: draft.classChoices.magicPath,
        selectedSchools: draft.selectedSchoolsByClass?.[draft.classId] || [],
      });
    } catch {
      return null;
    }
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    draft.selectedSchoolsByClass,
  ]);

  const initialSpellcastingValidation = useMemo(() => {
    if (!SPELLCASTING_CLASS_IDS.includes(draft.classId)) {
      return { valid: true, errors: [] };
    }

    try {
      return resolveSpellcastingLoadout({
        classId: draft.classId,
        classLevel: 1,
        classPath: draft.classChoices.magicPath,
        selectedSchools: draft.selectedSchoolsByClass?.[draft.classId] || [],
        // As magias seguintes da lista são dos outros níveis: a evolução confere.
        // O espaço ainda vazio conta como magia faltando, e não como incompatível.
        knownSpellIds: (draft.knownSpellsByClass?.[draft.classId] || [])
          .slice(0, initialSpellcastingProgress?.knownSpells)
          .filter(Boolean),
        deityId: draft.deityId || null,
      });
    } catch (error) {
      return { valid: false, errors: [(error as Error).message] };
    }
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    draft.selectedSchoolsByClass,
    draft.knownSpellsByClass,
    draft.deityId,
    initialSpellcastingProgress,
  ]);

  const characterLevel = progressionSummary?.characterLevel;
  const initialMoney =
    initialMoneyState && initialMoneyState.level === characterLevel
      ? initialMoneyState.value
      : characterLevel === 1
        ? null
        : initialMoneyByLevel[characterLevel!];

  const initialMoneyDice =
    initialMoneyState && initialMoneyState.level === characterLevel
      ? (initialMoneyState.dice ?? null)
      : null;

  // A evolução também valida as escolhas de nível 1 (Protótipo do Inventor,
  // perícias do Especialista, caminho do Arcanista etc.).
  const progressionErrors = progressionSummary?.errors ?? [];
  const pendingErrors = mergeErrors({
    className: classes[draft.classId]?.name,
    errors: [...validation.errors, ...originEquipmentErrors],
    spellErrors: initialSpellcastingValidation.errors,
    progressionErrors,
  });

  const pointBuy = validation.pointBuy;
  const availablePoints = pointBuy?.availablePoints ?? 10;
  const pointsSpent = pointBuy?.pointsSpent ?? 0;
  const remainingPoints =
    pointBuy?.remainingPoints ?? availablePoints - pointsSpent;

  const sortedRollResults = useMemo(
    () =>
      [...(draft.rolledAttributeResults || [])].sort(
        (a, b) => b.modifier - a.modifier || b.roll - a.roll,
      ),
    [draft.rolledAttributeResults],
  );

  // Tudo o que impede a ficha de avançar, com o campo de cada pendência.
  const issues = useMemo(() => {
    const spellField = initialSpellcastingProgress
      ? "spells"
      : draft.classId === "arcanist" && !draft.classChoices.magicPath
        ? "classPath"
        : "schools";

    return [
      ...validation.issues,
      ...initialSpellcastingValidation.errors.map((message) => ({
        field: spellField,
        message,
      })),
      ...originEquipmentErrors.map((message) => ({
        field: "originEquipment",
        message,
      })),
      ...(progressionSummary?.issues ?? []),
    ];
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    validation.issues,
    initialSpellcastingProgress,
    initialSpellcastingValidation,
    originEquipmentErrors,
    progressionSummary?.issues,
  ]);

  // Erros dos campos indicados; só aparecem depois que a pessoa começou a
  // preencher a ficha.
  const getFieldErrors = useCallback(
    (...fields: string[]) =>
      hasStarted
        ? [
            ...new Set(
              issues
                .filter(({ field }) => fields.includes(field!))
                .map(({ message }) => message),
            ),
          ]
        : [],
    [hasStarted, issues],
  );

  // Altera o rascunho e marca a ficha como iniciada e ainda não validada.
  const edit = useCallback((action: DraftAction) => {
    dispatch(action);
    setSubmitted(false);
    setHasStarted(true);
  }, []);

  const actions = useMemo(
    () => ({
      set: <Key extends keyof CharacterDraft>(
        key: Key,
        value: CharacterDraft[Key],
      ) => edit({ type: "set", key, value }),
      setNested: (
        key: ActionOf<"setNested">["key"],
        field: string | number,
        value: unknown,
      ) => edit({ type: "setNested", key, field, value }),
      setClassFeatureChoice: (key: string, value: unknown) =>
        edit({ type: "setClassFeatureChoice", key, value }),
      toggleClassFeatureValue: (key: string, value: string) =>
        edit({ type: "toggleClassFeatureValue", key, value }),
      setPrototypeItem: (
        itemIndex: number,
        field: "name" | "price",
        value: string | number,
      ) => edit({ type: "setPrototypeItem", itemIndex, field, value }),
      setSpellSelection: (
        key: ActionOf<"setSpellSelection">["key"],
        classId: string,
        index: number,
        value: string,
      ) => edit({ type: "setSpellSelection", key, classId, index, value }),
      setSchool: (classId: string, schoolId: string, checked: boolean) =>
        edit({ type: "setSchool", classId, schoolId, checked }),
      toggleSchool: (schoolId: string) =>
        edit({ type: "toggleSchool", schoolId }),
      setAttributeMethod: (attributeMethod: string) =>
        edit({ type: "setAttributeMethod", attributeMethod }),
      setAgeBracket: (ageBracket: string) =>
        edit({ type: "setAgeBracket", ageBracket }),
      assignKhalmyr: (attribute: AttributeId, value: number) =>
        edit({ type: "assignKhalmyr", attribute, value }),
      resetKhalmyr: () => edit({ type: "resetKhalmyr" }),
      rollAttributes: () =>
        edit({ type: "setRolledResults", results: rollAttributeSet().results }),
      assignRolledAttribute: (attribute: AttributeId, resultId: string) =>
        edit({ type: "assignRolledAttribute", attribute, resultId }),
      changeArray: (
        key: ActionOf<"changeArray">["key"],
        value: string,
        mode?: ActionOf<"changeArray">["mode"],
      ) => edit({ type: "changeArray", key, value, mode }),
      changeRace: (raceId: string) => edit({ type: "changeRace", raceId }),
      changeClass: (classId: string) => edit({ type: "changeClass", classId }),
      changeOrigin: (originId: string) => {
        setOriginMoneyBonus(0);
        edit({ type: "changeOrigin", originId });
      },
      setRegionalOriginSelection: (
        values: ActionOf<"setRegionalOriginSelection">["values"],
      ) => edit({ type: "setRegionalOriginSelection", values }),
      changeDeity: (deityId: string) => edit({ type: "changeDeity", deityId }),
      submit: (event: React.SubmitEvent) => {
        event.preventDefault();
        setSubmitted(true);
        setHasStarted(true);
      },
      finish: () => {
        setSubmitted(true);
        setHasStarted(true);
      },
      reset: () => {
        dispatch({ type: "reset" });
        setSubmitted(false);
        setHasStarted(false);
        setInitialMoneyState(null);
        moneyByLevel.current = {};
        setOriginMoneyBonus(0);
      },
      // Carrega uma ficha importada (já validada) no estado da criação.
      load: ({
        draft: loaded,
        initialMoneyState: money,
        originMoneyBonus: bonus,
      }: Omit<CharacterState, "progression">) => {
        dispatch({ type: "load", draft: loaded });
        setSubmitted(true);
        setHasStarted(true);
        setProgressionSummary(null);
        setInitialMoneyState(money ?? null);
        moneyByLevel.current = money ? { [money.level]: money } : {};
        setOriginMoneyBonus(bonus ?? 0);
      },
      rollInitialMoney: () => {
        const { dice, total } = rollInitialMoneyDetailed();
        const rolled = { level: 1, value: total, dice };
        moneyByLevel.current[1] = rolled;
        setInitialMoneyState(rolled);
      },
      setInitialMoney: (level: number, value: number | null) => {
        const next = { level, value };
        moneyByLevel.current[level] = next;
        setInitialMoneyState(next);
      },
      // Chamadas pelos componentes filhos (equipamento e evolução).
      applyStartingEquipment: (
        equipment: Omit<ActionOf<"applyStartingEquipment">, "type">,
      ) => dispatch({ type: "applyStartingEquipment", ...equipment }),
      setOriginMoneyBonus,
      setProgressionSummary: (summary: ProgressionSummary | null) => {
        setProgressionSummary(summary);
        const level = summary?.characterLevel;
        if (!level || level < 1 || level > 20) {
          return;
        }

        setInitialMoneyState((current) => {
          if (current?.level === level) {
            return current;
          }

          return resolveMoneyForLevel(moneyByLevel.current, level);
        });
      },
    }),
    [edit],
  );

  const selectedRace = races[draft.raceId];
  const selectedClass = classes[draft.classId];
  const selectedOrigin = origins.find(({ id }) => id === draft.originId);
  const selectedDeity = deities[draft.deityId];

  const view = useMemo(
    () =>
      buildCreationView({
        draft,
        validation,
        selectedRace,
        selectedClass,
        selectedOrigin,
        selectedDeity,
        progressionSummary,
      }),
    [
      draft,
      validation,
      selectedRace,
      selectedClass,
      selectedOrigin,
      selectedDeity,
      progressionSummary,
    ],
  );

  return {
    draft,
    actions,
    view,
    validation,
    submitted,
    hasStarted,
    pendingErrors,
    getFieldErrors,
    progressionSummary,
    initialMoney,
    initialMoneyDice,
    originMoneyBonus,
    initialMoneyState,
    initialSpellcastingProgress,
    initialSpellcastingValidation,
    issues,
    progressionErrors,
    pointBuy: { availablePoints, pointsSpent, remainingPoints },
    sortedRollResults,
    selectedRace,
    selectedClass,
    selectedOrigin,
    selectedDeity,
  };
}

// O que a tela recebe deste hook.
export type CharacterCreation = ReturnType<typeof useCharacterDraft>;

export default useCharacterDraft;
