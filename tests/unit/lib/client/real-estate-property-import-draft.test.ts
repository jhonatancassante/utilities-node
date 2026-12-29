import { jest } from "@jest/globals";
import {
  deleteRealEstatePropertyImportDraft,
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.ts";
import type { PropertyImportRecord } from "@/lib/client/real-estate-property-csv.ts";

// IndexedDB mínimo em memória, suficiente para open/put/get/delete.
function createIndexedDbStub() {
  const rows = new Map<string, { id: string }>();
  const stores = new Set<string>();

  function createRequest(action: () => unknown) {
    const request: { result?: unknown; onsuccess?: () => void } = {};
    setTimeout(() => {
      request.result = action();
      request.onsuccess?.();
    }, 0);
    return request;
  }

  const objectStore = {
    put: (value: { id: string }) =>
      createRequest(() => rows.set(value.id, value) && value.id),
    get: (id: string) => createRequest(() => rows.get(id)),
    delete: (id: string) => createRequest(() => rows.delete(id)),
  };

  return {
    open: () => {
      const request = {
        result: {
          objectStoreNames: { contains: (name: string) => stores.has(name) },
          createObjectStore: (name: string) => stores.add(name),
          transaction: () => {
            const transaction: {
              objectStore: () => typeof objectStore;
              oncomplete?: () => void;
            } = {
              objectStore: () => objectStore,
            };
            setTimeout(() => transaction.oncomplete?.(), 5);
            return transaction;
          },
          close: jest.fn(),
        },
      } as {
        result: object;
        onupgradeneeded?: () => void;
        onsuccess?: () => void;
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
  Reflect.deleteProperty(globalThis, "window");
});

describe("lib/client/real-estate-property-import-draft.ts", () => {
  describe(".saveRealEstatePropertyImportDraft()", () => {
    test("Salva e substitui o rascunho anterior", async () => {
      globalThis.window = {
        indexedDB: createIndexedDbStub(),
      } as unknown as Window & typeof globalThis;

      await saveRealEstatePropertyImportDraft([
        { ctm: "01.001" },
      ] as unknown as PropertyImportRecord[]);
      await saveRealEstatePropertyImportDraft([
        { ctm: "01.002" },
      ] as unknown as PropertyImportRecord[]);

      expect(await getRealEstatePropertyImportDraft()).toEqual([
        { ctm: "01.002" },
      ]);
    });

    test("Em navegador sem armazenamento local", async () => {
      globalThis.window = {} as Window & typeof globalThis;

      await expect(saveRealEstatePropertyImportDraft([])).rejects.toThrow(
        "O navegador não oferece suporte ao armazenamento local.",
      );
    });
  });

  describe(".getRealEstatePropertyImportDraft()", () => {
    test("Sem rascunho salvo", async () => {
      globalThis.window = {
        indexedDB: createIndexedDbStub(),
      } as unknown as Window & typeof globalThis;

      expect(await getRealEstatePropertyImportDraft()).toBeNull();
    });

    test("Fora do navegador", async () => {
      await expect(getRealEstatePropertyImportDraft()).rejects.toThrow(
        "O navegador não oferece suporte ao armazenamento local.",
      );
    });
  });

  describe(".deleteRealEstatePropertyImportDraft()", () => {
    test("Exclui o rascunho salvo", async () => {
      globalThis.window = {
        indexedDB: createIndexedDbStub(),
      } as unknown as Window & typeof globalThis;
      await saveRealEstatePropertyImportDraft([
        { ctm: "01.001" },
      ] as unknown as PropertyImportRecord[]);

      await deleteRealEstatePropertyImportDraft();

      expect(await getRealEstatePropertyImportDraft()).toBeNull();
    });
  });
});
