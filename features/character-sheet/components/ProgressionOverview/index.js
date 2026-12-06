import {
  getFeatureLabel,
  getProficiencyLabel,
} from "@/features/character-sheet/lib/labels.js";
import {} from "@/features/character-sheet/lib/power-options.js";
import {} from "@/features/character-sheet/lib/rules/choices.js";
import {} from "@/features/character-sheet/lib/rules/constants.js";
import {} from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {} from "@/features/character-sheet/lib/rules/progression-selections.js";
import {} from "@/features/character-sheet/lib/rules/progression-validation.js";

import { hunterTerrainOptions } from "@/features/character-sheet/lib/progression-options.js";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function ProgressionOverview({ progress }) {
  const { progression } = progress;

  return (
    <>
      <div className={styles.classFeatureProgression}>
        <h3>Habilidades de classe adquiridas</h3>
        {progression.classFeaturesByLevel
          .filter((entry) => entry.characterLevel > 1)
          .map((entry) => (
            <div key={entry.characterLevel}>
              <strong>
                {entry.characterLevel}º nível — {classes[entry.classId].name}{" "}
                {entry.classLevel}
              </strong>
              <span>
                {entry.features.length
                  ? entry.features
                      .map((feature) => getFeatureLabel(feature))
                      .join(" · ")
                  : "Nenhuma habilidade nova neste nível"}
              </span>
            </div>
          ))}
        {progression.classFeatureChoicesByLevel
          .filter((choice) => choice.characterLevel > 1)
          .map((choice) => {
            let description = "";
            if (choice.specialistSkillIds) {
              description = `Especialista: ${choice.specialistSkillIds
                .map((id) => skills[id]?.name || id)
                .join(", ")}`;
            } else if (choice.prototype) {
              description =
                choice.prototype.type === "superior-item"
                  ? `Protótipo: ${choice.prototype.description}`
                  : `Protótipo alquímico (${(
                      choice.prototype.items || []
                    ).reduce(
                      (total, item) => total + Number(item.price || 0),
                      0,
                    )} T$): ${(choice.prototype.items || [])
                      .map((item) => item.name)
                      .filter(Boolean)
                      .join(", ")}`;
            } else if (choice.explorer) {
              const terrain =
                hunterTerrainOptions.find(
                  ([id]) => id === choice.explorer.terrainId,
                )?.[1] || choice.explorer.terrainId;
              description = `Explorador: ${terrain} (${choice.explorer.mode === "improve" ? "bônus aprimorado" : "novo terreno"}; bônus atual +${progression.explorerTerrainBonuses?.[choice.explorer.terrainId] || 0})`;
            } else if (choice.knightPath) {
              description = `Caminho do Cavaleiro: ${choice.knightPath === "bastion" ? "Bastião" : "Montaria"}`;
            } else if (choice.paladinBlessing) {
              description = `Bênção da Justiça: ${choice.paladinBlessing === "sacred-aegis" ? "Égide Sagrada" : "Montaria Sagrada"}`;
            }
            return (
              <div key={`choice-${choice.characterLevel}`}>
                <strong>
                  {choice.characterLevel}º nível —{" "}
                  {classes[choice.classId].name}
                </strong>
                <span>{description}</span>
              </div>
            );
          })}
      </div>

      {Object.keys(progression.explorerTerrainBonuses || {}).length > 0 && (
        <div className={styles.terrainBonuses}>
          <h3>Bônus de Explorador por terreno</h3>
          {Object.entries(progression.explorerTerrainBonuses).map(
            ([terrain, bonus]) => (
              <span key={terrain}>
                {hunterTerrainOptions.find(([id]) => id === terrain)?.[1] ||
                  terrain}
                : +{bonus}
              </span>
            ),
          )}
          <ProgressionNote>
            Aplicáveis à Defesa e a Acrobacia, Atletismo, Furtividade, Percepção
            e Sobrevivência quando estiver no terreno escolhido.
          </ProgressionNote>
        </div>
      )}

      {progression.proficiencies?.length > 0 && (
        <div className={styles.proficiencyProgression}>
          <h3>Proficiências</h3>
          <ul>
            {progression.proficiencies.map((proficiency) => (
              <li key={proficiency}>{getProficiencyLabel(proficiency)}</li>
            ))}
          </ul>
        </div>
      )}

      {progression.equipmentLoad && (
        <div className={styles.skillProgression}>
          <h3>Equipamentos e carga</h3>
          <ProgressionNote>
            {progression.equipmentLoad.carriedSpaces} de{" "}
            {progression.equipmentLoad.carryingCapacity} espaços ocupados.
            {progression.equipmentLoad.overloaded
              ? " Personagem sobrecarregado: penalidade adicional de −5 nas perícias afetadas e −3 m de deslocamento."
              : " Carga dentro do limite."}
          </ProgressionNote>
          <ProgressionNote>
            Penalidade de armadura total:{" "}
            {progression.equipmentLoad.armorPenalty}. Defesa dos equipamentos: +
            {progression.equipmentLoad.armorDefense +
              progression.equipmentLoad.shieldDefense}
            . Deslocamento terrestre final:{" "}
            {progression.stats?.movement?.land ?? "—"} m.
          </ProgressionNote>
        </div>
      )}

      <div className={styles.skillProgression}>
        <h3>Perícias na progressão</h3>
        <ProgressionNote>
          O bônus acompanha o nível total do personagem; treinamentos adquiridos
          por poderes também são considerados.
        </ProgressionNote>
        <div className={styles.skillGrid}>
          {Object.values(skills).map((skill) => {
            const score = progression.skillScores?.[skill.id];
            const trained = progression.trainedSkills?.includes(skill.id);
            if (score === null || score === undefined) {
              return null;
            }
            return (
              <div key={skill.id}>
                <span>{skill.name}</span>
                <strong>
                  {score > 0 ? "+" : ""}
                  {score}
                </strong>
                <small>{trained ? "Treinada" : "Não treinada"}</small>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default ProgressionOverview;
