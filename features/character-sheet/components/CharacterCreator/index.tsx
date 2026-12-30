"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import {
  FileInput,
  FileOutput,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Save,
} from "lucide-react";

import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import ActionsMenu, {
  type ActionItem,
} from "@/features/character-sheet/components/ActionsMenu";
import CharacterProgression, {
  type LevelUpRequest,
} from "@/features/character-sheet/components/CharacterProgression";
import CharacterSheet from "@/features/character-sheet/components/CharacterSheet";
import CreationWizard from "@/features/character-sheet/components/CreationWizard";
import SavedCharacters from "@/features/character-sheet/components/SavedCharacters";
import {
  buildCharacterSnapshot,
  getCharacterFileName,
  parseCharacterFile,
  serializeCharacter,
  snapshotToState,
  validateSnapshot,
  type CharacterState,
  type ImportedSnapshot,
} from "@/features/character-sheet/lib/character-file.ts";
import {
  createSavedCharacter,
  fetchSavedCharacter,
  updateSavedCharacter,
} from "@/features/character-sheet/lib/saved-characters-api.ts";
import { getAgeExtraLevels } from "@/features/character-sheet/lib/rules/age.ts";
import { MAX_CHARACTER_LEVEL } from "@/features/character-sheet/lib/rules/constants.ts";
import type { CharacterPdfMode } from "@/features/character-sheet/lib/character-pdf.ts";
import { buildCharacterPdfModel } from "@/features/character-sheet/lib/character-pdf-model.ts";
import type { APIError } from "@/lib/client/api.ts";
import { downloadBlob } from "@/lib/client/files.ts";
import { trackCharacterCreated } from "@/lib/client/usage.ts";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import useLocalDraft from "@/features/character-sheet/hooks/use-local-draft.ts";
import useSavedCharacters from "@/features/character-sheet/hooks/use-saved-characters.ts";

import styles from "./index.module.css";

// Espera a pessoa parar de mexer antes de gravar o rascunho.
const DRAFT_SAVE_DELAY_IN_MILLISECONDS = 800;

type ToolbarItem = ActionItem & {
  group: string;
  variant: ComponentProps<typeof Button>["variant"];
  onlyLoggedIn?: boolean;
};

type SaveState = {
  status: "idle" | "saving" | "saved" | "error";
  name?: string;
  message?: string;
};

type Confirmation = {
  title: string;
  message: string;
  label: string;
  run: () => void;
};

type ImportedProgression = CharacterState["progression"] & { id: number };

function CharacterCreator() {
  const character = useCharacterDraft();
  const { draft, actions, validation, pendingErrors } = character;
  const characterValid = pendingErrors.length === 0;
  // Etapa em que o passo a passo abre; vazia com ele fechado.
  const [wizardStep, setWizardStep] = useState("");
  const [completed, setCompleted] = useState(false);
  const [startLevel, setStartLevel] = useState(1);
  const [levelUpRequest, setLevelUpRequest] = useState<LevelUpRequest | null>(
    null,
  );
  // Ficha importada: alimenta a evolução (níveis e escolhas) na remontagem.
  const [imported, setImported] = useState<ImportedProgression | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [pdfStatus, setPdfStatus] = useState<
    CharacterPdfMode | "idle" | "error"
  >("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const saved = useSavedCharacters();
  const localDraft = useLocalDraft();
  // Personagem salvo que está aberto (Salvar passa a atualizá-lo).
  const [savedId, setSavedId] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [savedPanelOpen, setSavedPanelOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  // Ação à espera de confirmação, por apagar uma ficha.
  const [confirming, setConfirming] = useState<Confirmation | null>(null);
  const { save: saveLocalDraft, clear: clearLocalDraft } = localDraft;

  function currentSnapshotInput() {
    return {
      draft,
      progression: {
        levels: character.progressionSummary?.levels,
        classChoices: character.progressionSummary?.classChoices,
      },
      initialMoneyState: character.initialMoneyState,
      originMoneyBonus: character.originMoneyBonus,
    };
  }

  // Ficha pronta e ainda não salva na conta: guarda um rascunho neste
  // navegador para sobreviver a um recarregamento (e ao login/cadastro).
  useEffect(() => {
    if (!completed || savedId) {
      return undefined;
    }

    const timer = setTimeout(() => {
      saveLocalDraft(
        serializeCharacter({
          draft,
          progression: {
            levels: character.progressionSummary?.levels,
            classChoices: character.progressionSummary?.classChoices,
          },
          initialMoneyState: character.initialMoneyState,
          originMoneyBonus: character.originMoneyBonus,
        }),
      );
    }, DRAFT_SAVE_DELAY_IN_MILLISECONDS);

    return () => clearTimeout(timer);
  }, [
    completed,
    savedId,
    draft,
    character.progressionSummary,
    character.initialMoneyState,
    character.originMoneyBonus,
    saveLocalDraft,
  ]);

  function requestLevelUp(count: number) {
    setLevelUpRequest((current) => ({ id: (current?.id ?? 0) + 1, count }));
  }

  function handleCancel() {
    if (!completed) {
      actions.reset();
    }

    setWizardStep("");
  }

  function handleFinish() {
    const firstCompletion = !completed;

    actions.finish();
    setCompleted(true);
    setWizardStep("");

    // Nível inicial maior que 1 (ou níveis extras da idade): abre o fluxo de
    // subir de nível.
    const levelUps = Math.min(
      MAX_CHARACTER_LEVEL - 1,
      startLevel - 1 + getAgeExtraLevels(draft.ageBracket),
    );

    if (firstCompletion) {
      trackCharacterCreated();
    }

    if (firstCompletion && levelUps > 0) {
      requestLevelUp(levelUps);
    }
  }

  function handleExport() {
    const json = serializeCharacter(currentSnapshotInput());

    downloadBlob(
      new Blob([json], { type: "application/json" }),
      getCharacterFileName(draft.name),
    );
  }

  // `mode`: "compact" (só nomes) ou "full" (com descrições).
  async function handleDownloadPdf(mode: CharacterPdfMode) {
    setPdfStatus(mode);

    try {
      // O pdf-lib é pesado: só é baixado quando o PDF é pedido.
      const { generateCharacterPdf, getCharacterPdfFileName } =
        await import("@/features/character-sheet/lib/character-pdf.ts");
      const bytes = await generateCharacterPdf(
        buildCharacterPdfModel(character),
        { mode },
      );
      downloadBlob(
        // O pdf-lib nunca devolve memória compartilhada, que o `Blob` não aceita.
        new Blob([bytes as Uint8Array<ArrayBuffer>], {
          type: "application/pdf",
        }),
        getCharacterPdfFileName(draft.name, mode),
      );
      setPdfStatus("idle");
    } catch {
      setPdfStatus("error");
    }
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const result = parseCharacterFile(await file.text());

    if (!result.ok) {
      setImportErrors(result.errors);
      return;
    }

    replaceSheet(() => applySnapshot(result.snapshot, null));
  }

  // A evolução da ficha carregada só vale enquanto a classe do 1º nível é a
  // mesma; se a classe foi trocada na edição, a evolução recomeça da classe nova.
  const importedProgression =
    imported?.levels?.[0]?.classId === draft.classId ? imported : null;

  // Carrega uma ficha já validada (importada, salva ou do rascunho local).
  function applySnapshot(snapshot: ImportedSnapshot, id: string | null) {
    const state = snapshotToState(snapshot);
    setImportErrors([]);
    setImported({
      id: (imported?.id ?? 0) + 1,
      levels: state.progression.levels,
      classChoices: state.progression.classChoices,
    });
    actions.load(state);
    setSavedId(id);
    setSaveState({ status: "idle" });
    setCompleted(true);
    setWizardStep("");
    setStartLevel(1);
  }

  // Há uma ficha a perder se ela está aberta ou guardada neste navegador.
  function replaceSheet(run: () => void) {
    if (!completed && !localDraft.stored) {
      run();
      return;
    }

    setConfirming({
      title: "Substituir a ficha?",
      message: completed
        ? "Isto substitui a ficha atual. Deseja continuar?"
        : "Isto substitui a ficha guardada neste navegador. Deseja continuar?",
      label: "Substituir",
      run,
    });
  }

  function handleStartCreation() {
    if (character.hasStarted) {
      setWizardStep("basics");
    } else {
      replaceSheet(() => setWizardStep("basics"));
    }
  }

  function handleDiscardLocalDraft() {
    setConfirming({
      title: "Descartar a ficha?",
      message:
        "Deseja descartar a ficha guardada neste navegador? Não é possível desfazer.",
      label: "Descartar",
      run: clearLocalDraft,
    });
  }

  async function handleSave() {
    // Visitantes não veem o botão de salvar; a checagem protege o atalho.
    if (!saved.isLoggedIn) {
      return;
    }

    if (!saved.canSave) {
      setSaveState({
        status: "error",
        message: "Sua conta não tem permissão para salvar personagens.",
      });
      return;
    }

    setSaveState({ status: "saving" });

    try {
      const content = buildCharacterSnapshot(currentSnapshotInput());
      const record = savedId
        ? await updateSavedCharacter(savedId, content)
        : await createSavedCharacter(content);

      setSavedId(record.id);
      clearLocalDraft();
      await saved.refresh();
      setSaveState({ status: "saved", name: record.name });
    } catch (error) {
      // Personagem apagado em outra aba: o próximo "Salvar" cria um novo.
      if ((error as APIError).statusCode === 404) {
        setSavedId(null);
      }

      setSaveState({
        status: "error",
        message: [(error as APIError).message, (error as APIError).action]
          .filter(Boolean)
          .join(" "),
      });
    }
  }

  async function openSaved(id: string) {
    setOpeningId(id);

    try {
      const record = await fetchSavedCharacter(id);
      const result = validateSnapshot(record.content);

      if (!result.ok) {
        setImportErrors(result.errors);
        return;
      }

      applySnapshot(result.snapshot, record.id);
      setSavedPanelOpen(false);
    } catch (error) {
      setImportErrors([(error as Error).message]);
    } finally {
      setOpeningId(null);
    }
  }

  async function handleDeleteSaved(id: string) {
    await saved.remove(id);

    if (id === savedId) {
      setSavedId(null);
    }
  }

  function handleRestoreLocalDraft() {
    if (localDraft.stored) {
      applySnapshot(localDraft.stored, null);
    }
  }

  function startNewSheet() {
    actions.reset();
    clearLocalDraft();
    setSavedId(null);
    setSaveState({ status: "idle" });
    setImported(null);
    setCompleted(false);
    setStartLevel(1);
    setWizardStep("basics");
  }

  const saveLabel =
    saveState.status === "saving"
      ? "Salvando..."
      : savedId
        ? "Salvar alterações"
        : "Salvar";
  // Trocar de ficha enquanto uma é salva (ou salvar enquanto outra abre) faria o
  // próximo "Salvar" gravar por cima do personagem errado.
  const isSwitching = saveState.status === "saving" || openingId !== null;
  const pdfBusy = pdfStatus === "compact" || pdfStatus === "full";

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  // As mesmas ações servem à barra (telas largas) e ao menu (telas estreitas).
  // `group` separa os blocos da barra: fichas, edição, PDF e JSON.
  const allActionItems: ToolbarItem[] = [
    {
      id: "saved",
      onlyLoggedIn: true,
      group: "sheets",
      label: "Meus Personagens",
      icon: FolderOpen,
      variant: "outline",
      onClick: () => setSavedPanelOpen((open) => !open),
      expanded: savedPanelOpen,
    },
    {
      id: "new",
      group: "sheets",
      label: "Nova",
      icon: Plus,
      variant: "outline",
      onClick: () => replaceSheet(startNewSheet),
      disabled: isSwitching,
    },
    {
      id: "save",
      onlyLoggedIn: true,
      group: "edit",
      label: saveLabel,
      icon: Save,
      variant: "default",
      onClick: handleSave,
      disabled: isSwitching,
    },
    {
      id: "edit",
      group: "edit",
      label: "Editar",
      icon: Pencil,
      variant: "default",
      onClick: () => setWizardStep("basics"),
    },
    {
      id: "pdf",
      group: "pdf",
      label: pdfStatus === "compact" ? "Gerando PDF..." : "Baixar PDF",
      icon: FileText,
      variant: "outline",
      onClick: () => handleDownloadPdf("compact"),
      disabled: pdfBusy,
    },
    {
      id: "pdf-full",
      group: "pdf",
      label: pdfStatus === "full" ? "Gerando PDF..." : "Baixar PDF Completo",
      icon: FileText,
      variant: "outline",
      onClick: () => handleDownloadPdf("full"),
      disabled: pdfBusy,
    },
    {
      id: "export",
      group: "json",
      label: "Exportar JSON",
      icon: FileOutput,
      variant: "outline",
      onClick: handleExport,
    },
    {
      id: "import",
      group: "json",
      label: "Importar JSON",
      icon: FileInput,
      variant: "outline",
      onClick: handleImportClick,
      disabled: isSwitching,
    },
  ];
  const actionItems = allActionItems.filter(
    (item) => !item.onlyLoggedIn || saved.isLoggedIn,
  );

  return (
    <main id="content" tabIndex={-1} className={styles.main}>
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
          <Button onClick={handleStartCreation}>
            {character.hasStarted ? "Continuar criação" : "Criar ficha"}
          </Button>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar ficha
          </Button>
          {saved.isLoggedIn && (
            <Button
              variant="outline"
              onClick={() => setSavedPanelOpen((open) => !open)}
              aria-expanded={savedPanelOpen}
            >
              Meus personagens
            </Button>
          )}
        </section>
      )}

      {!completed && localDraft.stored && (
        <section className={styles.notice} aria-label="Ficha neste navegador">
          <p>
            Há uma ficha em andamento guardada neste navegador:{" "}
            <strong>{localDraft.stored.draft.name || "sem nome"}</strong>.
          </p>
          <div className={styles.actions}>
            <Button onClick={handleRestoreLocalDraft}>Retomar</Button>
            <Button variant="outline" onClick={handleDiscardLocalDraft}>
              Descartar
            </Button>
          </div>
        </section>
      )}

      {savedPanelOpen && saved.isLoggedIn && (
        <SavedCharacters
          saved={saved}
          currentId={savedId}
          openingId={openingId}
          disabled={isSwitching}
          onOpen={(id) => replaceSheet(() => openSaved(id))}
          onDelete={handleDeleteSaved}
        />
      )}

      {confirming && (
        <ConfirmDialog
          open
          onOpenChange={() => setConfirming(null)}
          title={confirming.title}
          confirmLabel={confirming.label}
          onConfirm={confirming.run}
          destructive
        >
          {confirming.message}
        </ConfirmDialog>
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
          <div
            className={styles.toolbar}
            role="toolbar"
            aria-label="Ações da ficha"
          >
            {actionItems.map((item, index) => (
              <Fragment key={item.id}>
                {index > 0 && actionItems[index - 1]!.group !== item.group && (
                  <span className={styles.toolbarDivider} aria-hidden="true" />
                )}
                <Button
                  variant={item.variant}
                  onClick={item.onClick}
                  disabled={item.disabled}
                  aria-expanded={item.expanded}
                >
                  <item.icon />
                  {item.label}
                </Button>
              </Fragment>
            ))}
          </div>
          {/* Em telas estreitas a barra vira "Nova" à esquerda e o menu (com
              Salvar e as demais ações) à direita. */}
          <div
            className={styles.compactActions}
            role="toolbar"
            aria-label="Ações da ficha"
          >
            <Button
              variant="outline"
              onClick={() => replaceSheet(startNewSheet)}
              disabled={isSwitching}
            >
              <Plus />
              Nova
            </Button>
            <ActionsMenu
              items={actionItems.filter((item) => item.id !== "new")}
            />
          </div>
          {saveState.status === "saved" && (
            <p className={styles.saveMessage} role="status">
              &quot;{saveState.name}&quot; foi salvo na sua conta.
            </p>
          )}
          {saveState.status === "error" && (
            <p className={styles.pdfError} role="alert">
              {saveState.message}
            </p>
          )}
          {pdfStatus === "error" && (
            <p className={styles.pdfError} role="alert">
              Não foi possível gerar o PDF. Tente novamente ou exporte o JSON.
            </p>
          )}
          <CharacterSheet
            character={character}
            onLevelUp={() => requestLevelUp(1)}
            onPartnersChange={(next) => actions.set("partners", next)}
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
                {pendingErrors.map((error) => (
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
          initialLevels={importedProgression?.levels}
          initialClassChoices={importedProgression?.classChoices}
          levelUpRequest={levelUpRequest}
          onEditDeity={() => setWizardStep("deity")}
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

      {wizardStep && (
        <CreationWizard
          character={character}
          initialStepId={wizardStep}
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
