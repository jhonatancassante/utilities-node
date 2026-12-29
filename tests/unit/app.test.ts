import fs from "node:fs";
import path from "node:path";

const API_FOLDER = path.join(process.cwd(), "app", "api");
const ALLOWED_FILES = [
  "page.tsx",
  "client.tsx",
  "route.ts",
  "layout.tsx",
  "not-found.tsx",
];
const routes = fs
  .readdirSync(API_FOLDER, { encoding: "utf8", recursive: true })
  .filter((file) => file.endsWith(".ts"))
  .map((file) => [file.split(path.sep).join("/")]);

// Um campo sensível criado depois no banco não pode sair sozinho: toda resposta
// da API passa pela lista de campos de `authorization.filterOutput`.
describe("app", () => {
  describe("Nomes dos arquivos", () => {
    test("Em toda página e toda API", () => {
      const outOfPattern = fs
        .readdirSync(path.join(process.cwd(), "app"), {
          encoding: "utf8",
          recursive: true,
        })
        .filter((file) => /\.[jt]sx?$/.test(file))
        .filter((file) => !ALLOWED_FILES.includes(path.basename(file)))
        .sort();

      // A ficha de personagem ainda está em JavaScript.
      expect(outOfPattern).toEqual([
        path.join("entertainment", "character-sheet", "client.js"),
        path.join("entertainment", "character-sheet", "page.js"),
      ]);
    });
  });

  describe(".createController()", () => {
    test.each(routes)("Com todos os métodos exportados em %s", (file) => {
      const source = fs.readFileSync(path.join(API_FOLDER, file), "utf8");

      expect(source).toContain(
        "export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =",
      );
    });
  });

  describe("Nome de quem chama a rota", () => {
    test.each(routes)("Com o método HTTP em %s", (file) => {
      const source = fs.readFileSync(path.join(API_FOLDER, file), "utf8");
      const names = [
        ...source.matchAll(
          /async function (\w+)Handler\([^]*?const (userTryingTo\w+) =[^]*?\n}/g,
        ),
      ].map(([, method, name]) => [method, name!.toLowerCase()]);
      const allNames = new Set(source.match(/userTryingTo\w+/g));

      expect(names).toEqual(
        names.map(([method]) => [method, `usertryingto${method}`]),
      );
      expect(allNames.size).toBe(names.length);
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
          : argument!.trim(),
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
