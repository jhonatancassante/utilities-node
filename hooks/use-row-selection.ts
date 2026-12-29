import { useCallback, useMemo, useState } from "react";

export default function useRowSelection() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleRecord = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }, []);

  const setManySelected = useCallback((ids: string[], checked: boolean) => {
    setSelectedIds((current) =>
      checked
        ? Array.from(new Set([...current, ...ids]))
        : current.filter((id) => !ids.includes(id)),
    );
  }, []);

  const clear = useCallback(() => setSelectedIds([]), []);

  return { selectedIds, selectedSet, toggleRecord, setManySelected, clear };
}
