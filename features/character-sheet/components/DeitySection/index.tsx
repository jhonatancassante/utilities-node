"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import SelectField from "@/components/SelectField";
import MinorGodFields from "@/features/character-sheet/components/MinorGodFields";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { getDeityOptions } from "@/features/character-sheet/lib/deity-options.ts";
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

type DeitySectionProps = {
  character: CharacterCreation;
};

function DeitySection({ character }: DeitySectionProps) {
  const { draft, actions, view, getFieldErrors, selectedDeity } = character;
  const {
    getUnavailablePowerIds,
    deityPowerCount,
    deityPowers,
    getPowerOptions,
  } = view;
  const { devotionClassIds } = character.validation;
  // O culto marcado ao abrir a etapa continua na tela, mesmo sem a classe que o
  // permite: dá para desmarcar sem a caixa sumir e levar o foco junto.
  const [opened] = useState(draft);
  const showsPantheon =
    opened.worshipPantheon ||
    ["cleric", "friar"].some((id) => devotionClassIds.includes(id));
  const priestName =
    devotionClassIds.includes("friar") && !devotionClassIds.includes("cleric")
      ? "Frade"
      : "Clérigo";
  const [onlyMajorGods, setOnlyMajorGods] = useState(false);
  const deityOptions = getDeityOptions({
    draft,
    classIds: devotionClassIds,
    onlyMajorGods,
  });

  return (
    <SheetSection
      title="Devoção"
      description="Uma divindade pode conceder poderes e impor obrigações."
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <CheckboxField
          checked={Boolean(draft.openDevotions)}
          description="Qualquer divindade, independente de raça ou classe"
          onChange={(checked) => actions.set("openDevotions", checked)}
        >
          Devoções abertas (regra opcional)
        </CheckboxField>
        <CheckboxField
          checked={onlyMajorGods}
          description="Mostra só os vinte deuses maiores na lista"
          onChange={(checked) => setOnlyMajorGods(checked)}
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
      <MinorGodFields draft={draft} actions={actions} />
      <Accordion>
        <AccordionItem value="ancient-gods">
          <AccordionTrigger className="py-1">
            Antigos Deuses (só história, sem poderes)
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-3 pt-2 pb-0">
            {ancientGods.map((god) => (
              <SheetHelper key={god.id}>
                <strong>
                  {god.name}, {god.title}.
                </strong>{" "}
                {god.summary} {god.fate} (Deuses de Arton, p. {god.sourcePage}.)
                O livro não traz regras de devoção para deuses caídos.
              </SheetHelper>
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      {(devotionClassIds.includes("paladin") || opened.worshipGood) && (
        <CheckboxField
          checked={draft.worshipGood}
          onChange={(checked) => {
            actions.set("worshipGood", checked);
            if (checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            }
          }}
        >
          Paladino do bem — cultuar a bondade e a justiça como um todo
        </CheckboxField>
      )}
      {(devotionClassIds.includes("druid") || opened.worshipArton) && (
        <CheckboxField
          checked={Boolean(draft.worshipArton)}
          onChange={(checked) => {
            actions.set("worshipArton", checked);
            if (checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            }
          }}
        >
          Druida de Arton — respeita toda forma de vida, sem poderes concedidos
        </CheckboxField>
      )}
      {draft.worshipArton && (
        <SheetHelper>
          O Druida de Arton não é devoto de um único deus nem recebe poderes
          concedidos: usa a foice como arma preferida, nunca mata o que não
          ameaça sua sobrevivência e recebe +2 PM por patamar.
        </SheetHelper>
      )}
      {showsPantheon && (
        <CheckboxField
          checked={draft.worshipPantheon}
          onChange={(checked) => {
            actions.set("worshipPantheon", checked);
            if (checked) {
              actions.set("deityId", "");
              actions.set("deityPowers", []);
            } else {
              actions.set("pantheonEnergy", "");
            }
          }}
        >
          {priestName} do Panteão — não recebe poderes concedidos
        </CheckboxField>
      )}
      {draft.worshipPantheon && (
        <>
          <SheetHelper>
            O {priestName} do Panteão não recebe poderes concedidos, usa a maça
            como arma preferida e não pode usar armas cortantes ou perfurantes.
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
          onChange={(checked) =>
            actions.set("specialDevoteeGroup", checked ? "duyshidakk" : "")
          }
        >
          Sou reconhecido como membro do povo Duyshidakk
        </CheckboxField>
      )}
      {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
        devotionClassIds.includes("cleric") && (
          <CheckboxField
            checked={Boolean(draft.lenaClericHasGivenBirth)}
            onChange={(checked) =>
              actions.set("lenaClericHasGivenBirth", checked)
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

// Na ordem em que a validação escolhe o dogma de quem tem mais de uma classe.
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
  const { devotionClassIds } = character.validation;
  const ownKind =
    Object.entries(OWN_DOGMA_KIND).find(([id]) =>
      devotionClassIds.includes(id),
    )?.[1] || null;
  const dogmaKinds = draft.deityId
    ? getFundamentalistDogmaKinds(draft.deityId)
    : [];
  const dogmaKind = ownKind || draft.fundamentalistDogmaKind;
  // Quem ganha uma classe com dogma próprio troca aqui o que tinha escolhido.
  const choosesDogma =
    !ownKind ||
    (!!draft.fundamentalistDogmaKind &&
      draft.fundamentalistDogmaKind !== ownKind);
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
        onChange={(checked) => {
          actions.set("fundamentalist", checked);
          if (!checked) {
            actions.set("fundamentalistDogmaKind", "");
            actions.set("fundamentalistPowerId", "");
          }
        }}
      >
        Fundamentalista — segue dogmas rígidos em troca de um poder extra
      </CheckboxField>
      {draft.fundamentalist && (
        <>
          <SheetHelper>
            {reward?.type === "granted"
              ? "Recebe um poder concedido adicional. Violar um dogma tem as mesmas consequências de violar as Obrigações & Restrições, e só a arma preferida da divindade pode ser usada."
              : `Em vez de poder concedido, recebe um ${
                  reward?.categories
                    ? "poder de combate ou de destino"
                    : "poder geral"
                } à escolha (devoção ${BROAD_DEVOTION_NAMES[broad!] || ""}).`}
          </SheetHelper>
          {reward?.type === "granted" && choosesDogma && (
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
