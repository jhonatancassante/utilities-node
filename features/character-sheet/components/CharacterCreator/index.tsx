"use client";

import {
  Fragment,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import {
  CircleCheckIcon,
  FileInput,
  FileOutput,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Save,
  ScrollTextIcon,
  TriangleAlertIcon,
} from "lucide-react";

import ConfirmDialog from "@/components/ConfirmDialog";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
  describeCharacterError,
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

// Espera a pessoa parar de mexer antes de gravar o rascunho.
const DRAFT_SAVE_DELAY_IN_MILLISECONDS = 800;
// Na conta espera mais: vários golpes seguidos viram um salvamento só.
const ACCOUNT_SAVE_DELAY_IN_MILLISECONDS = 2000;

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

type LoadErrors = { title: string; messages: string[] };

type ImportedProgression = CharacterState["progression"] & { id: number };

// A ficha salva e a da tela são iguais, a não ser pelo que muda na mesa: PV, PM,
// efeitos, experiência, equipamento e dinheiro.
function differsOnlyInTableState(
  savedText: string | null,
  current: Pick<CharacterState, "draft" | "initialMoneyState">,
) {
  if (!savedText) {
    return false;
  }

  const { draft, initialMoneyState }: typeof current = JSON.parse(savedText);

  return (
    JSON.stringify({
      ...current,
      draft: {
        ...current.draft,
        vitals: draft.vitals,
        experience: draft.experience,
        equipment: draft.equipment,
      },
      initialMoneyState,
    }) === savedText
  );
}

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
  const [loadErrors, setLoadErrors] = useState<LoadErrors | null>(null);
  const [pdfStatus, setPdfStatus] = useState<
    CharacterPdfMode | "idle" | "error"
  >("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const saved = useSavedCharacters();
  const localDraft = useLocalDraft();
  // Personagem salvo que está aberto (Salvar passa a atualizá-lo).
  const [savedId, setSavedId] = useState<string | null>(null);
  // Ficha em texto como está na conta; `null` até a que foi aberta terminar de montar.
  const [savedText, setSavedText] = useState<string | null>(null);
  // Ficha que não deu para salvar sozinha: só tenta de novo depois de outra mudança.
  const [failedText, setFailedText] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [savedPanelOpen, setSavedPanelOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  // Ação à espera de confirmação, por apagar uma ficha.
  const [confirming, setConfirming] = useState<Confirmation | null>(null);
  const { save: saveLocalDraft, clear: clearLocalDraft } = localDraft;

  const { progressionSummary, initialMoneyState, originMoneyBonus } = character;
  const snapshotInput = useMemo(
    () => ({
      draft,
      progression: {
        levels: progressionSummary?.levels,
        classChoices: progressionSummary?.classChoices,
      },
      initialMoneyState,
      originMoneyBonus,
    }),
    [draft, progressionSummary, initialMoneyState, originMoneyBonus],
  );
  const currentText = useMemo(
    () => JSON.stringify(snapshotInput),
    [snapshotInput],
  );

  if (savedId && savedText === null && progressionSummary) {
    setSavedText(currentText);
  }

  const hasUnsavedChanges =
    completed &&
    (!savedId || (savedText !== null && savedText !== currentText));

  // Ficha pronta com algo ainda não salvo na conta: guarda um rascunho neste
  // navegador para sobreviver a um recarregamento (e ao login/cadastro).
  useEffect(() => {
    if (!hasUnsavedChanges) {
      return undefined;
    }

    const timer = setTimeout(
      () => saveLocalDraft(snapshotInput, savedId),
      DRAFT_SAVE_DELAY_IN_MILLISECONDS,
    );

    return () => clearTimeout(timer);
  }, [hasUnsavedChanges, savedId, savedText, snapshotInput, saveLocalDraft]);

  // Dano, PM gastos, efeitos, experiência, equipamento e dinheiro se salvam sozinhos.
  // As outras mudanças, e as feitas no passo a passo, esperam o "Salvar alterações".
  const canAutoSave =
    hasUnsavedChanges &&
    savedId !== null &&
    openingId === null &&
    saved.canSave &&
    currentText !== failedText &&
    saveState.status !== "saving" &&
    !wizardStep &&
    differsOnlyInTableState(savedText, snapshotInput);
  const autoSave = useEffectEvent(() => handleSave({ quiet: true }));

  useEffect(() => {
    if (!canAutoSave) {
      return undefined;
    }

    const timer = setTimeout(autoSave, ACCOUNT_SAVE_DELAY_IN_MILLISECONDS);

    return () => clearTimeout(timer);
  }, [canAutoSave, currentText]);

  function requestLevelUp(count: number) {
    setLevelUpRequest((current) => ({ id: (current?.id ?? 0) + 1, count }));
  }

  // Um id novo remonta a evolução: sem isto, os níveis da ficha anterior ficariam.
  function resetProgression() {
    setImported((current) => ({
      id: (current?.id ?? 0) + 1,
      levels: [],
      classChoices: {},
    }));
  }

  function handleCancel() {
    if (!completed) {
      actions.reset();
      resetProgression();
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
    const json = serializeCharacter(snapshotInput);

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
      setLoadErrors({
        title: "Não foi possível importar a ficha",
        messages: result.errors,
      });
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
    setLoadErrors(null);
    setImported({
      id: (imported?.id ?? 0) + 1,
      levels: state.progression.levels,
      classChoices: state.progression.classChoices,
    });
    actions.load(state);
    setSavedId(id);
    setSavedText(null);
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

  // `quiet`: salvou sozinho, sem aviso de que deu certo.
  async function handleSave({ quiet = false } = {}) {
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
      const content = buildCharacterSnapshot(snapshotInput);
      const record = savedId
        ? await updateSavedCharacter(savedId, content)
        : await createSavedCharacter(content);

      setSavedId(record.id);
      setSavedText(currentText);
      clearLocalDraft();
      await saved.refresh();
      setSaveState(
        quiet ? { status: "idle" } : { status: "saved", name: record.name },
      );
    } catch (error) {
      // Personagem apagado em outra aba: o próximo "Salvar" cria um novo.
      if ((error as APIError).statusCode === 404) {
        setSavedId(null);
      }

      setFailedText(currentText);
      setSaveState({
        status: "error",
        message: describeCharacterError(error),
      });
    }
  }

  async function openSaved(id: string) {
    const title = "Não foi possível abrir o personagem";
    setOpeningId(id);

    try {
      const record = await fetchSavedCharacter(id);
      const result = validateSnapshot(record.content);

      if (!result.ok) {
        setLoadErrors({ title, messages: result.errors });
        return;
      }

      applySnapshot(result.snapshot, record.id);
      setSavedPanelOpen(false);
    } catch (error) {
      setLoadErrors({ title, messages: [describeCharacterError(error)] });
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
      const { savedId: id } = localDraft;
      applySnapshot(
        localDraft.stored,
        // Mudanças de um personagem salvo voltam para ele, se ainda é desta conta.
        saved.characters.some((record) => record.id === id) ? id : null,
      );
      setSavedText("");
    }
  }

  function startNewSheet() {
    actions.reset();
    clearLocalDraft();
    setSavedId(null);
    setSaveState({ status: "idle" });
    resetProgression();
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
      onClick: () => handleSave(),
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
    <main
      id="content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-5 px-4 py-8 sm:px-6"
    >
      <PageHeader
        icon={ScrollTextIcon}
        tag="Tormenta20 · Edição Jogo do Ano v1.3"
        title="Criação de personagem"
        intro="Monte seu personagem passo a passo: o sistema só avança quando a etapa está completa e você pode voltar para refazer qualquer escolha."
      />

      {!completed && (
        <section className="mb-4 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={handleStartCreation}>
            {character.hasStarted ? "Continuar criação" : "Criar ficha"}
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar ficha
          </Button>
          {saved.isLoggedIn && (
            <Button
              size="lg"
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
        <section
          className="mx-auto w-full max-w-215"
          aria-label="Ficha neste navegador"
        >
          <Alert role="note" className="items-center sm:grid-cols-[1fr_auto]">
            <AlertDescription className="text-foreground">
              Há uma ficha em andamento guardada neste navegador:{" "}
              <strong className="wrap-anywhere">
                {localDraft.stored.draft.name || "sem nome"}
              </strong>
              .
            </AlertDescription>
            <div className="flex gap-2 max-sm:mt-2">
              <Button onClick={handleRestoreLocalDraft}>Retomar</Button>
              <Button variant="outline" onClick={handleDiscardLocalDraft}>
                Descartar
              </Button>
            </div>
          </Alert>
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

      {loadErrors && (
        <Alert
          variant="destructive"
          className={completed ? "" : "mx-auto max-w-215"}
        >
          <TriangleAlertIcon />
          <AlertTitle>{loadErrors.title}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5">
              {loadErrors.messages.slice(0, 10).map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {completed && (
        <section className="flex flex-col gap-4">
          {/* Abaixo de 1280 px os oito botões não cabem numa linha. */}
          <Card
            className="flex-row flex-wrap items-center gap-2 p-3 max-[1281px]:hidden"
            role="toolbar"
            aria-label="Ações da ficha"
          >
            {actionItems.map((item, index) => (
              <Fragment key={item.id}>
                {index > 0 && actionItems[index - 1]!.group !== item.group && (
                  <Separator orientation="vertical" className="mx-1" />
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
          </Card>
          {/* Em telas estreitas a barra vira "Nova" à esquerda e o menu (com
              Salvar e as demais ações) à direita. */}
          <Card
            className="flex-row items-center justify-between gap-2 overflow-visible p-3 min-[1281px]:hidden"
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
          </Card>
          {saveState.status === "saved" && !hasUnsavedChanges && (
            <p className="text-sm text-success" role="status">
              &quot;{saveState.name}&quot; foi salvo na sua conta.
            </p>
          )}
          {saveState.status === "error" && (
            <ErrorAlert>{saveState.message}</ErrorAlert>
          )}
          {pdfStatus === "error" && (
            <ErrorAlert>
              Não foi possível gerar o PDF. Tente novamente ou exporte o JSON.
            </ErrorAlert>
          )}
          <CharacterSheet
            key={imported?.id}
            character={character}
            onLevelUp={() => requestLevelUp(1)}
            onPartnersChange={(next) => actions.set("partners", next)}
          />
          <Alert
            role="status"
            variant={characterValid ? "default" : "destructive"}
          >
            {characterValid ? (
              <CircleCheckIcon className="text-success" />
            ) : (
              <TriangleAlertIcon />
            )}
            <AlertTitle>
              {characterValid
                ? "Ficha consistente"
                : "Há escolhas que precisam de atenção"}
            </AlertTitle>
            <AlertDescription>
              {characterValid ? (
                <>
                  A ficha de {draft.name} está consistente com as regras de
                  criação verificadas.
                </>
              ) : (
                <ul className="list-disc pl-5">
                  {pendingErrors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              )}
            </AlertDescription>
          </Alert>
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
