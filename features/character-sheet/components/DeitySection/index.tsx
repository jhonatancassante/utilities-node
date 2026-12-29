"use client";

import { useState } from "react";

import CheckboxField from "@/components/CheckboxField";
import SelectField from "@/components/SelectField";
import MinorGodFields from "@/features/character-sheet/components/MinorGodFields";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { getDeityGuide } from "@/features/character-sheet/lib/choice-guide.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.ts";
import { ancientGods } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/ancient-gods.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import {
  DOGMA_KINDS,
  getFundamentalistDogma,
  getFundamentalistDogmaKinds,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.ts";
import {
  BROAD_DEVOTION_NAMES,
  getBroadDevotion,
  getFundamentalistReward,
} from "@/features/character-sheet/lib/rules/devotion.ts";

import SheetSection, {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";
import styles from "./index.module.css";

const deityGuides = Object.fromEntries(
  Object.keys(deities).map((id) => [id, getDeityGuide(id)]),
);

type DeitySectionProps = {
  // A evolução não vem de `useCharacterDraft`: hoje ninguém a passa.
  character: CharacterCreation & {
    progression?: { classLevels?: Record<string, number> };
  };
};

function DeitySection({ character }: DeitySectionProps) {
  const { draft, actions, view, getFieldErrors, selectedDeity } = character;
  const {
    getUnavailablePowerIds,
    deityPowerCount,
    deityPowers,
    getPowerOptions,
  } = view;
  const progressionClassIds = Object.keys(
    character.progression?.classLevels || {},
  );
  // Variantes seguem a devoção da classe básica (o Ermitão, a do Druida), como
  // na validação.
  const devotionClassId = getDevotionClassId(draft.classId, classes);
  const classIds = (
    progressionClassIds.length ? progressionClassIds : [draft.classId]
  )
    .map((classId) => getDevotionClassId(classId, classes))
    .filter(Boolean) as string[];
  // Filtro só de tela: some com os deuses menores da lista (o deus já
  // escolhido continua aparecendo).
  const [onlyMajorGods, setOnlyMajorGods] = useState(false);
  const deityOptions = Object.values(deities)
    .filter(
      (deity) => !onlyMajorGods || !deity.minor || deity.id === draft.deityId,
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((deity) => {
      const eligibility = canChooseDeity({
        deityId: deity.id,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds,
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        openDevotions: Boolean(draft.openDevotions),
      });

      return {
        id: deity.id,
        name: deity.minor ? `${deity.name} (deus menor)` : deity.name,
        source: deity.source,
        guide: deityGuides[deity.id],
        disabled: !eligibility.eligible,
        unavailableReason: eligibility.eligible ? "" : eligibility.reason,
      };
    });

  return (
    <SheetSection
      title="Devoção"
      description="Uma divindade pode conceder poderes e impor obrigações."
    >
      <div className={styles.devotionToggles}>
        <CheckboxField
          checked={Boolean(draft.openDevotions)}
          hint="Qualquer divindade, independente de raça ou classe"
          onChange={(event) =>
            actions.set("openDevotions", event.target.checked)
          }
        >
          Devoções abertas (regra opcional)
        </CheckboxField>
        <CheckboxField
          checked={onlyMajorGods}
          hint="Mostra só os vinte deuses maiores na lista"
          onChange={(event) => setOnlyMajorGods(event.target.checked)}
        >
          Ocultar deuses menores
        </CheckboxField>
      </div>
      <PowerChoiceList
        label="Divindade"
        name="Divindade"
        errorId="deity-error"
        error={getFieldErrors("deity").join(" ")}
        options={deityOptions}
        selected={draft.deityId}
        onChange={(deityId) => actions.changeDeity(deityId)}
        emptyLabel="Sem devoção"
      />
      <div className={styles.minorGod}>
        <MinorGodFields draft={draft} actions={actions} />
      </div>
      <details className={styles.ancientGods}>
        <summary>Antigos Deuses (só história, sem poderes)</summary>
        {ancientGods.map((god) => (
          <SheetHelper key={god.id}>
            <strong>
              {god.name}, {god.title}.
            </strong>{" "}
            {god.summary} {god.fate} (Deuses de Arton, p. {god.sourcePage}.) O
            livro não traz regras de devoção para deuses caídos.
          </SheetHelper>
        ))}
      </details>
      {devotionClassId === "paladin" && (
        <CheckboxField
          checked={draft.worshipGood}
          onChange={(event) => {
            actions.set("worshipGood", event.target.checked);
            if (event.target.checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            }
          }}
        >
          Paladino do bem — cultuar a bondade e a justiça como um todo
        </CheckboxField>
      )}
      {devotionClassId === "druid" && (
        <CheckboxField
          checked={Boolean(draft.worshipArton)}
          onChange={(event) => {
            actions.set("worshipArton", event.target.checked);
            if (event.target.checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            }
          }}
        >
          Druida de Arton — respeita toda forma de vida, sem poderes concedidos
        </CheckboxField>
      )}
      {devotionClassId === "druid" && draft.worshipArton && (
        <SheetHelper>
          O Druida de Arton não é devoto de um único deus nem recebe poderes
          concedidos: usa a foice como arma preferida, nunca mata o que não
          ameaça sua sobrevivência e recebe +2 PM por patamar.
        </SheetHelper>
      )}
      {["cleric", "friar"].includes(devotionClassId!) && (
        <CheckboxField
          checked={draft.worshipPantheon}
          onChange={(event) => {
            actions.set("worshipPantheon", event.target.checked);
            if (event.target.checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            } else {
              actions.set("pantheonEnergy", "");
            }
          }}
        >
          {devotionClassId === "friar" ? "Frade" : "Clérigo"} do Panteão — não
          recebe poderes concedidos
        </CheckboxField>
      )}
      {["cleric", "friar"].includes(devotionClassId!) &&
        draft.worshipPantheon && (
          <>
            <SheetHelper>
              {devotionClassId === "friar" ? "O Frade" : "O Clérigo"} do Panteão
              não recebe poderes concedidos, usa a maça como arma preferida e
              não pode usar armas cortantes ou perfurantes.
            </SheetHelper>
            <SelectField
              label="Energia canalizada"
              errorId="pantheon-energy-error"
              error={getFieldErrors("pantheonEnergy").join(" ")}
              value={draft.pantheonEnergy}
              onChange={(event) =>
                actions.set("pantheonEnergy", event.target.value)
              }
            >
              <option value="">Selecione a energia</option>
              <option value="positive">Positiva</option>
              <option value="negative">Negativa</option>
            </SelectField>
          </>
        )}
      {(draft.worshipPantheon || draft.worshipGood || draft.worshipArton) && (
        <SheetHelper>
          Devoção ampla: sem poderes concedidos, em troca de +2 PM por patamar.
        </SheetHelper>
      )}
      {(selectedDeity ||
        draft.worshipPantheon ||
        draft.worshipGood ||
        draft.worshipArton ||
        draft.fundamentalist) && (
        <SheetSubSection
          label="Fundamentalista"
          error={getFieldErrors("fundamentalist").join(" ")}
          errorId="fundamentalist-error"
        >
          <FundamentalistFields character={character} />
        </SheetSubSection>
      )}
      {selectedDeity?.specialDevoteeGroup === "duyshidakk" && (
        <CheckboxField
          checked={draft.specialDevoteeGroup === "duyshidakk"}
          onChange={(event) =>
            actions.set(
              "specialDevoteeGroup",
              event.target.checked ? "duyshidakk" : "",
            )
          }
        >
          Sou reconhecido como membro do povo Duyshidakk
        </CheckboxField>
      )}
      {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
        devotionClassId === "cleric" && (
          <CheckboxField
            checked={Boolean(draft.lenaClericHasGivenBirth)}
            onChange={(event) =>
              actions.set("lenaClericHasGivenBirth", event.target.checked)
            }
          >
            A clériga já deu à luz ao menos uma vez
          </CheckboxField>
        )}
      {selectedDeity && (
        <SheetSubSection>
          <SheetHelper>
            <strong>Obrigações e restrições:</strong>{" "}
            {selectedDeity.obligationsAndRestrictions}
          </SheetHelper>
          <h3>
            Poderes concedidos ({draft.deityPowers.length}/{deityPowerCount})
          </h3>
          <ToggleList
            name="Poderes concedidos"
            error={getFieldErrors("deityPowers").join(" ")}
            errorId="deity-powers-error"
            powerInfo
            options={getPowerOptions(deityPowers, "deityPowers")}
            selected={draft.deityPowers}
            disabledIds={getUnavailablePowerIds("deityPowers")}
            maxSelection={deityPowerCount}
            onToggle={(id) => actions.changeArray("deityPowers", id)}
          />
        </SheetSubSection>
      )}
    </SheetSection>
  );
}

const OWN_DOGMA_KIND: Record<string, string> = {
  paladin: "paladin",
  druid: "druid",
  cleric: "priest",
  friar: "priest",
};

function FundamentalistFields({ character }: { character: CharacterCreation }) {
  const { draft, actions } = character;
  const broad = getBroadDevotion(draft);
  // `categories` só existe na devoção ampla.
  const reward: { type: string; categories?: string[] | null } | null =
    getFundamentalistReward({
      deityId: draft.deityId,
      broadDevotion: broad,
    });
  const ownKind =
    OWN_DOGMA_KIND[getDevotionClassId(draft.classId, classes)!] || null;
  const dogmaKinds = draft.deityId
    ? getFundamentalistDogmaKinds(draft.deityId)
    : [];
  const dogmaKind = ownKind || draft.fundamentalistDogmaKind;
  const dogma = getFundamentalistDogma({
    deityId: draft.deityId,
    kind: dogmaKind,
    broad,
  });
  const powerOptions = Object.values(generalPowers)
    .filter(
      (power) =>
        !reward?.categories || reward.categories.includes(power.category),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return (
    <>
      <CheckboxField
        checked={Boolean(draft.fundamentalist)}
        onChange={(event) => {
          actions.set("fundamentalist", event.target.checked);
          if (!event.target.checked) {
            actions.set("fundamentalistDogmaKind", "");
            actions.set("fundamentalistPowerId", "");
          }
        }}
      >
        Fundamentalista — segue dogmas rígidos em troca de um poder extra
      </CheckboxField>
      {draft.fundamentalist && (
        <>
          <div className={styles.fundamentalistNote}>
            <SheetHelper>
              {reward?.type === "granted"
                ? "Recebe um poder concedido adicional. Violar um dogma tem as mesmas consequências de violar as Obrigações & Restrições, e só a arma preferida da divindade pode ser usada."
                : `Em vez de poder concedido, recebe um ${
                    reward?.categories
                      ? "poder de combate ou de destino"
                      : "poder geral"
                  } à escolha (devoção ${BROAD_DEVOTION_NAMES[broad!] || ""}).`}
            </SheetHelper>
          </div>
          {reward?.type === "granted" && !ownKind && (
            <SelectField
              label="Dogma"
              value={draft.fundamentalistDogmaKind}
              onChange={(event) =>
                actions.set("fundamentalistDogmaKind", event.target.value)
              }
            >
              <option value="">Selecione o dogma</option>
              {dogmaKinds.map((kind) => (
                <option value={kind} key={kind}>
                  {DOGMA_KINDS[kind]}
                </option>
              ))}
            </SelectField>
          )}
          {reward?.type === "power" && (
            <SelectField
              label="Poder extra"
              value={draft.fundamentalistPowerId}
              onChange={(event) =>
                actions.set("fundamentalistPowerId", event.target.value)
              }
            >
              <option value="">Selecione o poder</option>
              {powerOptions.map((power) => (
                <option value={power.id} key={power.id}>
                  {power.name}
                </option>
              ))}
            </SelectField>
          )}
          {dogma && (
            <SheetHelper>
              <strong>Dogma:</strong> {dogma}
            </SheetHelper>
          )}
        </>
      )}
    </>
  );
}

export default DeitySection;
