// Cache simples em memória com tempo de vida. Guarda um único valor e o
// recalcula quando expira; chamadas simultâneas durante o cálculo dividem a
// mesma promessa, então o banco recebe uma consulta só.

export function createTtlCache<Value>({
  ttlInMilliseconds,
  now = Date.now,
}: {
  ttlInMilliseconds: number;
  now?: () => number;
}) {
  let entry: { value: Value; expiresAt: number } | null = null;
  let pending: Promise<Value> | null = null;

  async function get(loader: () => Value | Promise<Value>) {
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

  return { get };
}
