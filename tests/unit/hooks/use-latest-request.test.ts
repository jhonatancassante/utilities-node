import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

import useLatestRequest from "@/hooks/use-latest-request.ts";

test("hooks/use-latest-request.ts: só o último pedido vale", () => {
  let start!: ReturnType<typeof useLatestRequest>;
  function Component() {
    start = useLatestRequest();
    return null;
  }
  renderToStaticMarkup(createElement(Component));

  const isFirstLatest = start();
  expect(isFirstLatest()).toBe(true);

  const isSecondLatest = start();
  expect(isFirstLatest()).toBe(false);
  expect(isSecondLatest()).toBe(true);
});
