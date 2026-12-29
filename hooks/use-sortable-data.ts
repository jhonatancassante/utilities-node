import { useCallback, useMemo, useState } from "react";
import {
  getNextSortState,
  sortRecords,
  type SortState,
} from "@/lib/client/sort-records.ts";

export default function useSortableData<Item extends object>(records: Item[]) {
  const [sortState, setSortState] = useState<SortState>(null);
  const [sortAnnouncement, setSortAnnouncement] = useState("");
  const sortedRecords = useMemo(
    () => sortRecords(records, sortState),
    [records, sortState],
  );
  const handleSort = useCallback(
    (key: string, label: string) => {
      const nextSortState = getNextSortState(sortState, key);
      setSortState(nextSortState);
      setSortAnnouncement(
        nextSortState
          ? "Ordenado por " +
              label +
              ", ordem " +
              (nextSortState.direction === "asc"
                ? "crescente."
                : "decrescente.")
          : "Ordenação removida. A ordem original foi restaurada.",
      );
    },
    [sortState],
  );
  return { sortedRecords, sortState, handleSort, sortAnnouncement };
}
