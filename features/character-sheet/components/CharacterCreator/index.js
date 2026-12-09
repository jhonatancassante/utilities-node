import { useRef, useState } from "react";

import Button from "@/components/Button";
import CharacterProgression from "@/features/character-sheet/components/CharacterProgression";
import CharacterSheet from "@/features/character-sheet/components/CharacterSheet";
import CreationWizard from "@/features/character-sheet/components/CreationWizard";
import {
  getCharacterFileName,
  parseCharacterFile,
  serializeCharacter,
  snapshotToState,
} from "@/features/character-sheet/lib/character-file.js";
import { buildCharacterPdfModel } from "@/features/character-sheet/lib/character-pdf-model.js";
import {
  generateCharacterPdf,
  getCharacterPdfFileName,
} from "@/features/character-sheet/lib/character-pdf.js";
import { downloadBlob } from "@/lib/client/files.js";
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
  // Ficha importada: alimenta a evolução (níveis e escolhas) na remontagem.
  const [imported, setImported] = useState(null);
  const [importErrors, setImportErrors] = useState([]);
  const [pdfStatus, setPdfStatus] = useState("idle");
  const fileInputRef = useRef(null);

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

  function handleExport() {
    const json = serializeCharacter({
      draft,
      progression: {
        levels: character.progressionSummary?.levels,
        classChoices: character.progressionSummary?.classChoices,
      },
      initialMoneyState: character.initialMoneyState,
      originMoneyBonus: character.originMoneyBonus,
    });

    downloadBlob(
      new Blob([json], { type: "application/json" }),
      getCharacterFileName(draft.name),
    );
  }

  // `mode`: "compact" (só nomes) ou "full" (com descrições).
  async function handleDownloadPdf(mode) {
    setPdfStatus(mode);

    try {
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(character),
        { mode },
      );
      downloadBlob(
        new Blob([bytes], { type: "application/pdf" }),
        getCharacterPdfFileName(draft.name, mode),
      );
      setPdfStatus("idle");
    } catch {
      setPdfStatus("error");
    }
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (
      completed &&
      !window.confirm("Importar substitui a ficha atual. Deseja continuar?")
    ) {
      return;
    }

    const result = parseCharacterFile(await file.text());

    if (!result.ok) {
      setImportErrors(result.errors);
      return;
    }

    const state = snapshotToState(result.snapshot);
    setImportErrors([]);
    setImported({
      id: (imported?.id ?? 0) + 1,
      levels: state.progression.levels,
      classChoices: state.progression.classChoices,
    });
    actions.load(state);
    setCompleted(true);
    setWizardOpen(false);
    setStartLevel(1);
  }

  function handleNewSheet() {
    actions.reset();
    setImported(null);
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
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar ficha
          </Button>
        </section>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label="Importar ficha (arquivo JSON)"
        onChange={handleImportFile}
        tabIndex={-1}
      />

      {importErrors.length > 0 && (
        <section className={styles.importErrors} role="alert">
          <h2>Não foi possível importar a ficha</h2>
          <ul>
            {importErrors.slice(0, 10).map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </section>
      )}

      {completed && (
        <section className={styles.sheet}>
          <div className={styles.actions}>
            <Button onClick={() => setWizardOpen(true)}>Editar ficha</Button>
            <Button
              onClick={() => handleDownloadPdf("compact")}
              disabled={pdfStatus === "compact" || pdfStatus === "full"}
            >
              {pdfStatus === "compact" ? "Gerando PDF..." : "Baixar ficha"}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleDownloadPdf("full")}
              disabled={pdfStatus === "compact" || pdfStatus === "full"}
            >
              {pdfStatus === "full"
                ? "Gerando PDF..."
                : "Baixar ficha completa"}
            </Button>
            <Button variant="outline" onClick={handleExport}>
              Exportar JSON
            </Button>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              Importar ficha
            </Button>
            <Button variant="outline" onClick={handleNewSheet}>
              Nova ficha
            </Button>
          </div>
          {pdfStatus === "error" && (
            <p className={styles.pdfError} role="alert">
              Não foi possível gerar o PDF. Tente novamente ou exporte o JSON.
            </p>
          )}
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
          key={`${draft.classId}:${imported?.id ?? 0}`}
          initialLevels={imported?.levels}
          initialClassChoices={imported?.classChoices}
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
