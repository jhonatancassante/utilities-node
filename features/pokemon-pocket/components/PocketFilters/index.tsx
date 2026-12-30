import { Eye, Lock, LockOpen } from "lucide-react";

import FilterCombobox from "@/components/FilterCombobox";
import FilterSelect from "@/components/FilterSelect";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import {
  COLLECTED_FILTERS,
  formatSetCode,
} from "@/features/pokemon-pocket/lib/filters.ts";
import type { PocketSetItem } from "@/lib/client/api.ts";

export type PocketFilterValues = {
  query: string;
  setId: string;
  rarity: string;
  collected: string;
};

const COLLECTED_OPTIONS = [
  { value: COLLECTED_FILTERS.ALL, label: "Todas" },
  { value: COLLECTED_FILTERS.COLLECTED, label: "Que eu tenho" },
  { value: COLLECTED_FILTERS.MISSING, label: "Que faltam" },
];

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
    <div className="mb-7 grid grid-cols-2 items-end gap-3.5 rounded-xl border bg-card p-4.5 shadow-sm max-sm:grid-cols-1 min-[1101px]:grid-cols-[1.6fr_1.4fr_1fr_1fr_auto]">
      <div className="sm:max-[1100px]:col-span-full">
        <SearchField
          label="Pesquisar"
          placeholder="Nome ou código (ex.: A1-001)"
          value={filters.query}
          onChange={(query) => onChange({ query })}
        />
      </div>
      <FilterCombobox
        label="Coleção"
        options={[
          { value: "", label: "Todas as coleções" },
          ...sets.map((set) => ({
            value: set.id,
            label: `${formatSetCode(set)} — ${set.name}`,
          })),
        ]}
        value={filters.setId}
        onChange={(setId) => onChange({ setId })}
        searchPlaceholder="Pesquisar coleções"
        emptyMessage="Nenhuma coleção encontrada."
      />
      <FilterSelect
        label="Raridade"
        options={[
          { value: "", label: "Todas as raridades" },
          ...rarities.map((rarity) => ({ value: rarity, label: rarity })),
        ]}
        value={filters.rarity}
        onChange={(rarity) => onChange({ rarity })}
      />
      <FilterSelect
        label="Situação"
        options={COLLECTED_OPTIONS}
        value={filters.collected}
        onChange={(collected) => onChange({ collected })}
      />
      <Button
        variant={isLocked ? "outline" : "default"}
        onClick={onToggleLock}
        disabled={!canUnlock}
      >
        {!canUnlock ? <Eye /> : isLocked ? <Lock /> : <LockOpen />}
        {!canUnlock
          ? "Somente leitura"
          : isLocked
            ? "Marcação bloqueada"
            : "Marcação liberada"}
      </Button>
    </div>
  );
}

export default PocketFilters;
