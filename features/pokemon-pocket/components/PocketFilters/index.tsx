import shared from "@/styles/shared.module.css";
import {
  COLLECTED_FILTERS,
  formatSetCode,
} from "@/features/pokemon-pocket/lib/filters.ts";
import type { PocketSetItem } from "@/lib/client/api.ts";
import styles from "./index.module.css";

export type PocketFilterValues = {
  query: string;
  setId: string;
  rarity: string;
  collected: string;
};

function PocketFilters({
  sets,
  filters,
  rarities,
  isLocked,
  canUnlock,
  onChange,
  onToggleLock,
}: {
  sets: PocketSetItem[];
  filters: PocketFilterValues;
  rarities: string[];
  isLocked: boolean;
  canUnlock: boolean;
  onChange: (changes: Partial<PocketFilterValues>) => void;
  onToggleLock: () => void;
}) {
  return (
    <div className={styles.filters}>
      <label className={styles.search}>
        <span className={shared.label}>Pesquisar</span>
        <input
          className={shared.input}
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          placeholder="Nome ou código (ex.: A1-001)"
          autoComplete="off"
        />
      </label>

      <label>
        <span className={shared.label}>Coleção</span>
        <select
          className={shared.input}
          value={filters.setId}
          onChange={(event) => onChange({ setId: event.target.value })}
        >
          <option value="">Todas as coleções</option>
          {sets.map((set) => (
            <option value={set.id} key={set.id}>
              {formatSetCode(set)} — {set.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className={shared.label}>Raridade</span>
        <select
          className={shared.input}
          value={filters.rarity}
          onChange={(event) => onChange({ rarity: event.target.value })}
        >
          <option value="">Todas as raridades</option>
          {rarities.map((rarity) => (
            <option value={rarity} key={rarity}>
              {rarity}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className={shared.label}>Situação</span>
        <select
          className={shared.input}
          value={filters.collected}
          onChange={(event) => onChange({ collected: event.target.value })}
        >
          <option value={COLLECTED_FILTERS.ALL}>Todas</option>
          <option value={COLLECTED_FILTERS.COLLECTED}>Que eu tenho</option>
          <option value={COLLECTED_FILTERS.MISSING}>Que faltam</option>
        </select>
      </label>

      <button
        type="button"
        className={`${styles.lock} ${isLocked ? styles.locked : ""}`}
        onClick={onToggleLock}
        aria-pressed={isLocked}
        disabled={!canUnlock}
      >
        <i
          className={`fas ${isLocked ? "fa-lock" : "fa-lock-open"}`}
          aria-hidden="true"
        ></i>
        {!canUnlock
          ? "Somente leitura"
          : isLocked
            ? "Marcação bloqueada"
            : "Marcação liberada"}
      </button>
    </div>
  );
}

export default PocketFilters;
