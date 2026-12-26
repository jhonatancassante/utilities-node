// lib/client/real-estate-property-import.js
// Envia os imóveis em lotes e finaliza a importação.
import requestAPI from "@/lib/client/api.js";

const IMPORTS_PATH = "/api/v1/admin/real-estate-properties/bulk/imports";
const MAX_CHUNK_BYTES = 750 * 1024;

export function splitIntoChunks(records) {
  const encoder = new TextEncoder();
  const chunks = [];
  let chunkBytes = Infinity;

  for (const record of records) {
    // +1 pela vírgula que separa os registros no JSON.
    const recordBytes = encoder.encode(JSON.stringify(record)).length + 1;
    if (recordBytes > MAX_CHUNK_BYTES) {
      throw new Error(
        "Um registro excede o tamanho máximo permitido para um lote.",
      );
    }
    if (chunkBytes + recordBytes > MAX_CHUNK_BYTES) {
      chunks.push([]);
      chunkBytes = 1;
    }
    chunks.at(-1).push(record);
    chunkBytes += recordBytes;
  }
  return chunks;
}

// Devolve `false` quando a pessoa desiste. `confirmOverwrite(mensagem)` só é
// chamada quando a importação altera ou exclui imóveis já cadastrados.
export async function importProperties(
  records,
  { onProgress, confirmOverwrite },
) {
  const chunks = splitIntoChunks(records);
  const { id } = await requestAPI(IMPORTS_PATH, {
    method: "POST",
    body: JSON.stringify({
      totalRecords: records.length,
      totalChunks: chunks.length,
    }),
  });
  const importPath = `${IMPORTS_PATH}/${encodeURIComponent(id)}`;
  const finalize = (overwriteExisting) =>
    requestAPI(`${importPath}/finalize`, {
      method: "POST",
      body: JSON.stringify({ overwriteExisting }),
    });
  // A sessão expira sozinha se a limpeza não puder ser concluída.
  const discard = () =>
    requestAPI(importPath, { method: "DELETE" }).catch(() => {});

  try {
    for (const [index, chunk] of chunks.entries()) {
      onProgress?.({
        stage: "uploading",
        current: index + 1,
        total: chunks.length,
      });
      await requestAPI(`${importPath}/chunks`, {
        method: "POST",
        body: JSON.stringify({ chunkIndex: index, records: chunk }),
      });
    }

    onProgress?.({ stage: "finalizing" });
    try {
      await finalize(false);
    } catch (error) {
      if (error.statusCode !== 409) {
        throw error;
      }
      if (!(await confirmOverwrite(error.message))) {
        await discard();
        return false;
      }
      await finalize(true);
    }
    return true;
  } catch (error) {
    await discard();
    throw error;
  }
}
