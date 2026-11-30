// lib/server/ttl-cache.js
// Cache simples em memória com tempo de vida. Guarda um único valor e o
// recalcula quando expira; chamadas simultâneas durante o cálculo dividem a
// mesma promessa, então o banco recebe uma consulta só.

export function createTtlCache({ ttlInMilliseconds, now = Date.now }) {
  let entry = null;
  let pending = null;

  async function get(loader) {
    if (entry && entry.expiresAt > now()) {
      return entry.value;
    }

    if (!pending) {
      pending = Promise.resolve()
        .then(loader)
        .then((value) => {
          entry = { value, expiresAt: now() + ttlInMilliseconds };
          return value;
        })
        .finally(() => {
          pending = null;
        });
    }

    return pending;
  }

  function clear() {
    entry = null;
  }

  return { get, clear };
}
