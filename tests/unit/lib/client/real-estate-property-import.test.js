import { jest } from "@jest/globals";

import {
  importProperties,
  splitIntoChunks,
} from "@/lib/client/real-estate-property-import.js";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

// Responde cada chamada e guarda "MÉTODO /caminho".
function mockApi({ finalizeStatuses }) {
  const calls = [];
  global.fetch = jest.fn(async (path, { method, body }) => {
    const route = path.replace(/^.*\/bulk/, "");
    calls.push(`${method} ${route}`);
    let status = 200;
    if (route.endsWith("/finalize")) {
      status = finalizeStatuses.shift();
      calls.push(body);
    }
    return {
      ok: status < 400,
      status,
      json: async () => ({ id: "abc", message: "Já existem imóveis." }),
    };
  });
  return calls;
}

describe("lib/client/real-estate-property-import.js", () => {
  describe(".splitIntoChunks()", () => {
    test("Divide os registros sem perder nem ultrapassar o limite", () => {
      const records = Array.from({ length: 30 }, (_, id) => ({
        id,
        text: "á".repeat(50_000),
      }));
      const chunks = splitIntoChunks(records);

      expect(chunks.flat()).toEqual(records);
      expect(chunks.length).toBeGreaterThan(1);
      for (const chunk of chunks) {
        expect(Buffer.byteLength(JSON.stringify(chunk))).toBeLessThanOrEqual(
          750 * 1024,
        );
      }
    });

    test("Recusa um registro maior que um lote inteiro", () => {
      expect(() => splitIntoChunks([{ text: "a".repeat(750 * 1024) }])).toThrow(
        "Um registro excede o tamanho máximo permitido para um lote.",
      );
    });
  });

  describe(".importProperties()", () => {
    test("Só substitui os imóveis existentes depois da confirmação", async () => {
      const calls = mockApi({ finalizeStatuses: [409, 201] });
      const confirmOverwrite = jest.fn().mockResolvedValue(true);

      await expect(
        importProperties([{ id: 1 }], { confirmOverwrite }),
      ).resolves.toBe(true);
      expect(confirmOverwrite).toHaveBeenCalledWith("Já existem imóveis.");
      expect(calls.slice(-3)).toEqual([
        '{"overwriteExisting":false}',
        "POST /imports/abc/finalize",
        '{"overwriteExisting":true}',
      ]);
    });

    test("Descarta a importação quando a pessoa desiste ou o servidor falha", async () => {
      const refused = mockApi({ finalizeStatuses: [409] });
      await expect(
        importProperties([{ id: 1 }], { confirmOverwrite: async () => false }),
      ).resolves.toBe(false);
      expect(refused.at(-1)).toBe("DELETE /imports/abc");

      const failed = mockApi({ finalizeStatuses: [503] });
      await expect(importProperties([{ id: 1 }], {})).rejects.toThrow();
      expect(failed.at(-1)).toBe("DELETE /imports/abc");
    });
  });
});
