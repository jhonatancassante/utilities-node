import { useState } from "react";

import Button from "@/components/Button";
import CharacterProgression from "@/features/character-sheet/components/CharacterProgression";
import CharacterSheet from "@/features/character-sheet/components/CharacterSheet";
import CreationWizard from "@/features/character-sheet/components/CreationWizard";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.js";

import styles from "./index.module.css";

function CharacterCreator() {
  const character = useCharacterDraft();
  const { draft, actions, validation, characterValid, progressionErrors } =
    character;
  const [wizardOpen, setWizardOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [startLevel, setStartLevel] = useState(1);
  const [levelUpRequest, setLevelUpRequest] = useState(null);

  function requestLevelUp(count) {
    setLevelUpRequest((current) => ({ id: (current?.id ?? 0) + 1, count }));
  }

  function handleCancel() {
    if (!completed) {
      actions.reset();
    }

    setWizardOpen(false);
  }

  function handleFinish() {
    const firstCompletion = !completed;

    actions.finish();
    setCompleted(true);
    setWizardOpen(false);

    // Nível inicial maior que 1: abre o fluxo de subir de nível.
    if (firstCompletion && startLevel > 1) {
      requestLevelUp(startLevel - 1);
    }
  }

  function handleNewSheet() {
    actions.reset();
    setCompleted(false);
    setStartLevel(1);
    setWizardOpen(true);
  }

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          Tormenta20 · Edição Jogo do Ano v1.3
        </span>
        <h1>Criação de personagem</h1>
        <p>
          Monte seu personagem passo a passo: o sistema só avança quando a etapa
          está completa e você pode voltar para refazer qualquer escolha.
        </p>
      </header>

      {!completed && (
        <section className={styles.start}>
          <Button onClick={() => setWizardOpen(true)}>
            {character.hasStarted ? "Continuar criação" : "Criar ficha"}
          </Button>
        </section>
      )}

      {completed && (
        <section className={styles.sheet}>
          <div className={styles.actions}>
            <Button onClick={() => setWizardOpen(true)}>Editar ficha</Button>
            <Button variant="outline" onClick={handleNewSheet}>
              Nova ficha
            </Button>
          </div>
          <CharacterSheet
            character={character}
            onLevelUp={() => requestLevelUp(1)}
          />
          <section
            className={characterValid ? styles.success : styles.errors}
            aria-live="polite"
          >
            <h2>
              {characterValid
                ? "Ficha consistente"
                : "Há escolhas que precisam de atenção"}
            </h2>
            {characterValid ? (
              <p>
                A ficha de {draft.name} está consistente com as regras de
                criação verificadas.
              </p>
            ) : (
              <ul>
                {[...validation.errors, ...progressionErrors].map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            )}
          </section>
        </section>
      )}

      {/* A evolução precisa ficar montada durante a criação: ela valida as
          escolhas do 1º nível e informa o nível total ao rascunho. */}
      <div hidden={!completed}>
        <CharacterProgression
          key={draft.classId}
          levelUpRequest={levelUpRequest}
          draft={draft}
          creationValidation={validation}
          onSpellSelectionChange={actions.setSpellSelection}
          onSchoolSelectionChange={actions.setSchool}
          onDeityPowersChange={(powers) => actions.set("deityPowers", powers)}
          onDevotionRestrictionChange={(key, value) => actions.set(key, value)}
          onInitialFeatureChoiceChange={(key, value) =>
            actions.setNested("classFeatureChoices", key, value)
          }
          onProgressionSummaryChange={actions.setProgressionSummary}
        />
      </div>

      {wizardOpen && (
        <CreationWizard
          character={character}
          editing={completed}
          startLevel={startLevel}
          onStartLevelChange={setStartLevel}
          onCancel={handleCancel}
          onFinish={handleFinish}
        />
      )}
    </main>
  );
}

export default CharacterCreator;
