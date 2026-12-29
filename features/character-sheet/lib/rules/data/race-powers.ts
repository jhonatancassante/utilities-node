import type { AttributeId } from "./attributes.ts";
import type { SkillBonuses } from "./skills.ts";
import type { SourceId } from "./sources.ts";
import type { SpellType } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { threatsOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/race-powers.ts";
import { heroesOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.ts";

export type RacePowerOption = {
  key: string;
  kind: "skill" | "choice" | "spell" | "classPower";
  label: string;
  values?: readonly string[];
  labels?: Record<string, string>;
  spellType?: SpellType;
  circle?: number;
};

export type RacePower = {
  id: string;
  raceId: string;
  name: string;
  description: string;
  source: SourceId;
  sourcePage: number;
  repeatable?: boolean;
  requires?: { energySource?: string; powers?: string[] };
  options?: RacePowerOption[];
  grantedSpells?: string[];
  effect?: {
    skillBonus?: { option: string; bonus: number };
    skillBonuses?: SkillBonuses;
    flight?: {
      movement?: number;
      costPerRound: number;
      movementBonus?: number;
    };
    defenseBonus?: number;
    additionalMana?: number;
    familiar?: { option: string };
    loadAttribute?: AttributeId;
    extraWornItem?: number;
  };
};

// Poderes de raça escolhidos por opção, de todos os livros (por id).
export const racePowers: Readonly<Record<string, RacePower>> = Object.freeze({
  ...threatsOfArtonRacePowers,
  ...heroesOfArtonRacePowers,
});
