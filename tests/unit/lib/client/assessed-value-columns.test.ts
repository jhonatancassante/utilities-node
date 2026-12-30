import {
  getAssessedValueColumns,
  type AssessedValueRow,
} from "@/lib/client/assessed-value-columns.ts";

describe("lib/client/assessed-value-columns.ts", () => {
  test("Com número para ordenar e os vazios no fim nas duas ordens", () => {
    const columns = getAssessedValueColumns(["cleaning", "rural"]);
    // A API devolve os decimais em texto.
    const record = {
      year: 2026,
      decree: "",
      cleaning: "10.50",
      rural: null,
    } as AssessedValueRow;

    expect(
      columns.map((column) =>
        "accessorFn" in column ? column.accessorFn(record, 0) : "sem valor",
      ),
    ).toEqual([2026, undefined, 10.5, undefined]);
    expect(columns.slice(1).map((column) => column.sortUndefined)).toEqual([
      "last",
      "last",
      "last",
    ]);
  });
});
