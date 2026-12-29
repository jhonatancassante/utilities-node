import { useCallback, useMemo, useReducer, useRef, useState } from "react";

import { buildCreationView } from "@/features/character-sheet/lib/creation-view.js";
import { rollAttributeSet } from "@/features/character-sheet/lib/rules/attribute-rolling.js";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import {
  getSpellcastingProgress,
  resolveSpellcastingLoadout,
} from "@/features/character-sheet/lib/rules/spellcasting.js";
import {
  initialMoneyByLevel,
  resolveMoneyForLevel,
  rollInitialMoneyDetailed,
} from "@/features/character-sheet/lib/rules/starting-money.js";

// Estado da criação de personagem: o rascunho (reducer puro em
// `lib/rules/creation-draft.js`), o que a tela mostra a partir dele (validação,
// magias iniciais, dinheiro inicial) e as ações com nome. Toda alteração do
// rascunho marca a ficha como "iniciada" e desfaz o "validado".
function useCharacterDraft() {
  const [draft, dispatch] = useReducer(draftReducer, initialDraft);
  const [submitted, setSubmitted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [progressionSummary, setProgressionSummary] = useState(null);
  const [initialMoneyState, setInitialMoneyState] = useState(null);
  // Saldo definido em cada nível (rolagem ou ajuste manual). Ao voltar a um
  // nível, por exemplo ao cancelar uma subida, o saldo daquele nível volta.
  const moneyByLevel = useRef({});
  const [originMoneyBonus, setOriginMoneyBonus] = useState(0);
  const [originEquipmentErrors, setOriginEquipmentErrors] = useState([]);

  const validation = useMemo(() => validateCharacterCreation(draft), [draft]);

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
        knownSpellIds: draft.knownSpellsByClass?.[draft.classId] || [],
        deityId: draft.deityId || null,
      });
    } catch (error) {
      return { valid: false, errors: [error.message] };
    }
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    draft.selectedSchoolsByClass,
    draft.knownSpellsByClass,
    draft.deityId,
  ]);

  const characterLevel = progressionSummary?.characterLevel;
  const initialMoney =
    initialMoneyState && initialMoneyState.level === characterLevel
      ? initialMoneyState.value
      : characterLevel === 1
        ? null
        : initialMoneyByLevel[characterLevel];

  const initialMoneyDice =
    initialMoneyState && initialMoneyState.level === characterLevel
      ? (initialMoneyState.dice ?? null)
      : null;

  // A evolução também valida as escolhas de nível 1 (Protótipo do Inventor,
  // perícias do Especialista, caminho do Arcanista etc.).
  const progressionErrors = progressionSummary?.errors ?? [];
  const characterValid =
    validation.valid &&
    initialSpellcastingValidation.valid &&
    originEquipmentErrors.length === 0 &&
    progressionErrors.length === 0;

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

  // Erros de validação que mencionam algum dos termos; só aparecem depois que
  // a pessoa começou a preencher a ficha.
  const getFieldErrors = useCallback(
    (...terms) =>
      hasStarted
        ? validation.errors.filter((error) =>
            terms.some((term) =>
              error.toLocaleLowerCase("pt-BR").includes(term),
            ),
          )
        : [],
    [hasStarted, validation.errors],
  );

  // Altera o rascunho e marca a ficha como iniciada e ainda não validada.
  const edit = useCallback((action) => {
    dispatch(action);
    setSubmitted(false);
    setHasStarted(true);
  }, []);

  const actions = useMemo(
    () => ({
      set: (key, value) => edit({ type: "set", key, value }),
      setNested: (key, field, value) =>
        edit({ type: "setNested", key, field, value }),
      setClassFeatureChoice: (key, value) =>
        edit({ type: "setClassFeatureChoice", key, value }),
      toggleClassFeatureValue: (key, value) =>
        edit({ type: "toggleClassFeatureValue", key, value }),
      setPrototypeItem: (itemIndex, field, value) =>
        edit({ type: "setPrototypeItem", itemIndex, field, value }),
      setSpellSelection: (key, classId, index, value) =>
        edit({ type: "setSpellSelection", key, classId, index, value }),
      setSchool: (classId, schoolId, checked) =>
        edit({ type: "setSchool", classId, schoolId, checked }),
      toggleSchool: (schoolId) => edit({ type: "toggleSchool", schoolId }),
      setAttributeMethod: (attributeMethod) =>
        edit({ type: "setAttributeMethod", attributeMethod }),
      setAgeBracket: (ageBracket) =>
        edit({ type: "setAgeBracket", ageBracket }),
      assignKhalmyr: (attribute, value) =>
        edit({ type: "assignKhalmyr", attribute, value }),
      resetKhalmyr: () => edit({ type: "resetKhalmyr" }),
      rollAttributes: () =>
        edit({ type: "setRolledResults", results: rollAttributeSet().results }),
      assignRolledAttribute: (attribute, resultId) =>
        edit({ type: "assignRolledAttribute", attribute, resultId }),
      changeArray: (key, value, mode) =>
        edit({ type: "changeArray", key, value, mode }),
      changeRace: (raceId) => edit({ type: "changeRace", raceId }),
      changeClass: (classId) => edit({ type: "changeClass", classId }),
      changeOrigin: (originId) => {
        setOriginMoneyBonus(0);
        edit({ type: "changeOrigin", originId });
      },
      setRegionalOriginSelection: (values) =>
        edit({ type: "setRegionalOriginSelection", values }),
      changeDeity: (deityId) => edit({ type: "changeDeity", deityId }),
      submit: (event) => {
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
        setOriginEquipmentErrors([]);
      },
      // Carrega uma ficha importada (já validada) no estado da criação.
      load: ({
        draft: loaded,
        initialMoneyState: money,
        originMoneyBonus: bonus,
      }) => {
        dispatch({ type: "load", draft: loaded });
        setSubmitted(true);
        setHasStarted(true);
        setProgressionSummary(null);
        setInitialMoneyState(money ?? null);
        moneyByLevel.current = money ? { [money.level]: money } : {};
        setOriginMoneyBonus(bonus ?? 0);
        setOriginEquipmentErrors([]);
      },
      rollInitialMoney: () => {
        const { dice, total } = rollInitialMoneyDetailed();
        const rolled = { level: 1, value: total, dice };
        moneyByLevel.current[1] = rolled;
        setInitialMoneyState(rolled);
      },
      setInitialMoney: (level, value) => {
        const next = { level, value };
        moneyByLevel.current[level] = next;
        setInitialMoneyState(next);
      },
      // Chamadas pelos componentes filhos (equipamento e evolução).
      applyStartingEquipment: (equipment) =>
        dispatch({ type: "applyStartingEquipment", ...equipment }),
      setOriginMoneyBonus,
      setOriginEquipmentErrors,
      setProgressionSummary: (summary) => {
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
    characterValid,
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

export default useCharacterDraft;
