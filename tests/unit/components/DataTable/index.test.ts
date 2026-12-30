import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import DataTable from "@/components/DataTable";
import { createColumns } from "@/lib/client/data-table.ts";

type City = { id: string; name: string };

const column = createColumns<City>();
const columns = column.columns([
  column.accessor("name", { header: "Nome", meta: { className: "w-full" } }),
]);

function render(hasError: boolean) {
  return renderToStaticMarkup(
    createElement(DataTable<City>, {
      title: "Cidades",
      columns,
      records: [{ id: "1", name: "Santos" }],
      hasError,
    }),
  );
}

describe("components/DataTable", () => {
  test("Com os registros e a classe da coluna no título e na célula", () => {
    const html = render(false);

    expect(html).toContain("Santos");
    expect(html).toContain('aria-label="Paginação: Cidades"');
    expect(html.match(/<(?:th|td)[^>]*first:pl-4 w-full/g)).toHaveLength(2);
  });

  test("Depois de um erro, sem as linhas anteriores, mas com a paginação", () => {
    const html = render(true);

    expect(html).not.toContain("Santos");
    expect(html).toContain("Não foi possível carregar os registros.");
    expect(html).toContain("Registros por página");
  });
});
