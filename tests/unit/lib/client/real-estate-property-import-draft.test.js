import { jest } from "@jest/globals";
import {
  deleteRealEstatePropertyImportDraft,
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.js";

// IndexedDB mínimo em memória, suficiente para open/put/get/delete.
function createIndexedDbStub() {
  const rows = new Map();
  const stores = new Set();

  function createRequest(action) {
    const request = {};
    setTimeout(() => {
      request.result = action();
      request.onsuccess?.();
    }, 0);
    return request;
  }

  const objectStore = {
    put: (value) => createRequest(() => rows.set(value.id, value) && value.id),
    get: (id) => createRequest(() => rows.get(id)),
    delete: (id) => createRequest(() => rows.delete(id)),
  };

  return {
    rows,
    open: () => {
      const request = {
        result: {
          objectStoreNames: { contains: (name) => stores.has(name) },
          createObjectStore: (name) => stores.add(name),
          transaction: () => {
            const transaction = {
              objectStore: () => objectStore,
            };
            setTimeout(() => transaction.oncomplete?.(), 5);
            return transaction;
          },
          close: jest.fn(),
        },
      };
      setTimeout(() => {
        request.onupgradeneeded?.();
        request.onsuccess?.();
      }, 0);
      return request;
    },
  };
}

afterEach(() => {
  delete globalThis.window;
});

describe("lib/client/real-estate-property-import-draft.js", () => {
  describe(".saveRealEstatePropertyImportDraft()", () => {
    test("Salvando o rascunho", async () => {
      globalThis.window = {};

      await expect(saveRealEstatePropertyImportDraft([])).rejects.toThrow(
        "O navegador não oferece suporte ao armazenamento local.",
      );
    });

    test("Fora do navegador", async () => {
      await expect(getRealEstatePropertyImportDraft()).rejects.toThrow(
        "O navegador não oferece suporte ao armazenamento local.",
      );
    });
  });

  describe(".getRealEstatePropertyImportDraft()", () => {
    test("Salva, lê e exclui o rascunho", async () => {
      const indexedDB = createIndexedDbStub();
      globalThis.window = { indexedDB };
      const records = [{ ctm: "01.001" }];

      expect(await getRealEstatePropertyImportDraft()).toBeNull();

      await saveRealEstatePropertyImportDraft(records);
      expect(await getRealEstatePropertyImportDraft()).toEqual(records);

      await deleteRealEstatePropertyImportDraft();
      expect(await getRealEstatePropertyImportDraft()).toBeNull();
    });
  });
});
