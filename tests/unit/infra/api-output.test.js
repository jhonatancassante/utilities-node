import fs from "node:fs";
import path from "node:path";

const API_FOLDER = path.join(process.cwd(), "pages", "api");
const routes = fs
  .readdirSync(API_FOLDER, { recursive: true })
  .filter((file) => file.endsWith(".js"))
  .map((file) => [file.split(path.sep).join("/")]);

// Um campo sensível criado depois no banco não pode sair sozinho: toda resposta
// da API passa pela lista de campos de `authorization.filterOutput`.
describe("Saída das rotas da API", () => {
  test.each(routes)("%s responde só com a saída filtrada", (file) => {
    const source = fs.readFileSync(path.join(API_FOLDER, file), "utf8");
    // `startSession` responde com a sessão já filtrada.
    const responses = [
      ...source.matchAll(
        /(?:(?<!loginCode)\.(?:json|send|end|write)|startSession)\(([^;]*)\);/g,
      ),
    ].map(([call, argument]) =>
      call.startsWith("startSession") ? "secureOutputValues" : argument.trim(),
    );
    const outputs = [
      ...source.matchAll(/secureOutputValues\s*=\s*([\w.]+)/g),
    ].map(([, origin]) => origin);

    expect([...new Set(responses)]).toEqual(["secureOutputValues"]);
    expect(
      outputs.filter((origin) => origin !== "authorization.filterOutput"),
    ).toEqual([]);
  });
});
