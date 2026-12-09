import Button from "@/components/Button";
import AttributeSection from "@/features/character-sheet/components/AttributeSection";
import CharacterProgression from "@/features/character-sheet/components/CharacterProgression";
import CharacterSummary from "@/features/character-sheet/components/CharacterSummary";
import DeitySection from "@/features/character-sheet/components/DeitySection";
import EquipmentSection from "@/features/character-sheet/components/EquipmentSection";
import IdentitySection from "@/features/character-sheet/components/IdentitySection";
import OriginSection from "@/features/character-sheet/components/OriginSection";
import RaceClassOriginSection from "@/features/character-sheet/components/RaceClassOriginSection";
import SkillPicker from "@/features/character-sheet/components/SkillPicker";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.js";

import styles from "./index.module.css";

function CharacterCreator() {
  const character = useCharacterDraft();
  const {
    draft,
    actions,
    validation,
    submitted,
    hasStarted,
    characterValid,
    progressionErrors,
  } = character;

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          Tormenta20 · Edição Jogo do Ano v1.3
        </span>
        <h1>Criação de personagem</h1>
        <p>
          Escolha sua origem, defina seus atributos e prepare-se para escrever
          seu nome em Arton. Os valores derivados são calculados pelo motor de
          regras.
        </p>
      </header>

      <form className={styles.layout} onSubmit={actions.submit}>
        <div className={styles.formColumn}>
          {hasStarted && (
            <section
              className={
                validation.valid ? styles.liveSuccess : styles.liveValidation
              }
              aria-live="polite"
            >
              <strong>
                {validation.valid
                  ? "Ficha consistente até aqui"
                  : validation.errors.length +
                    " pendência(s) na criação da ficha"}
              </strong>
              {!validation.valid && (
                <p>
                  Os avisos específicos aparecem abaixo dos campos que precisam
                  de atenção.
                </p>
              )}
            </section>
          )}
          <IdentitySection character={character} />
          <RaceClassOriginSection character={character} />
          <AttributeSection character={character} />
          <SkillPicker character={character} />
          <OriginSection character={character} />
          <DeitySection character={character} />
          <EquipmentSection character={character} />

          <div className={styles.actions}>
            <Button type="submit">Validar personagem</Button>
            <Button variant="outline" onClick={actions.reset}>
              Limpar ficha
            </Button>
          </div>
        </div>

        <CharacterSummary character={character} />
      </form>

      <CharacterProgression
        key={draft.classId}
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

      {submitted && (
        <section
          className={characterValid ? styles.success : styles.errors}
          aria-live="polite"
        >
          <h2>
            {characterValid
              ? "Criação inicial validada!"
              : "Há escolhas que precisam de atenção"}
          </h2>
          {characterValid ? (
            <p>
              A ficha de {draft.name} está consistente com as regras de criação
              verificadas. A persistência e a exportação serão tratadas em
              etapas posteriores.
            </p>
          ) : (
            <>
              <p>
                Corrija os avisos exibidos abaixo dos campos correspondentes.
              </p>
              {progressionErrors.length > 0 && (
                <ul>
                  {progressionErrors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}

export default CharacterCreator;
