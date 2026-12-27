import fs from "node:fs";
import path from "node:path";

const API_FOLDER = path.join(process.cwd(), "pages", "api");
const routes = fs
  .readdirSync(API_FOLDER, { recursive: true })
  .filter((file) => file.endsWith(".js"))
  .map((file) => [file.split(path.sep).join("/")]);

// Um campo sensível criado depois no banco não pode sair sozinho: toda resposta
// da API passa pela lista de campos de `authorization.filterOutput`.
describe("pages", () => {
  describe("index.js", () => {
    test("Em toda página e toda API", () => {
      const outOfPattern = fs
        .readdirSync(path.join(process.cwd(), "pages"), { recursive: true })
        .filter((file) => file.endsWith(".js"))
        .filter((file) => path.basename(file) !== "index.js");

      expect(outOfPattern.sort()).toEqual(["_app.js", "_document.js"]);
    });
  });

  describe(".filterOutput()", () => {
    test.each(routes)("Na resposta de %s", (file) => {
      const source = fs.readFileSync(path.join(API_FOLDER, file), "utf8");
      // `startSession` responde com a sessão já filtrada.
      const responses = [
        ...source.matchAll(
          /(?:(?<!loginCode)\.(?:json|send|end|write)|startSession)\(([^;]*)\);/g,
        ),
      ].map(([call, argument]) =>
        call.startsWith("startSession")
          ? "secureOutputValues"
          : argument.trim(),
      );
      const outputs = [
        ...source.matchAll(
          /secureOutputValues\s*=\s*([\w.]+\(\s*userTryingTo)?/g,
        ),
      ].map(([, origin]) => origin?.replace(/\s/g, ""));

      expect([...new Set(responses)]).toEqual(["secureOutputValues"]);
      expect(
        outputs.filter(
          (origin) => origin !== "authorization.filterOutput(userTryingTo",
        ),
      ).toEqual([]);
    });
  });
});
