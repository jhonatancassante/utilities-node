type NormalizedUrl = { ok: true; value: string } | { ok: false; error: string };

const ALLOWED_PROTOCOLS = ["http:", "https:"];
// O maior QR code possível com a correção de erro "H", a que resiste ao logotipo.
const MAX_BYTES = 1273;

// Normaliza e valida o link digitado pela pessoa.
// Aceita "exemplo.com" (assume https://) e rejeita texto que não seja um
// endereço http(s) válido.
export function normalizeUrl(input: string | null | undefined): NormalizedUrl {
  const invalid: NormalizedUrl = {
    ok: false,
    error: "Digite um link válido, por exemplo: https://exemplo.com",
  };
  const trimmed = (input ?? "").trim();

  if (!trimmed) {
    return { ok: false, error: "Digite o link que deseja codificar." };
  }

  const withProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    return invalid;
  }

  const hasDomain = url.hostname.includes(".") || url.hostname === "localhost";
  // Um e-mail ("mailto:ana@exemplo.com") viraria um link para o site exemplo.com.
  if (!ALLOWED_PROTOCOLS.includes(url.protocol) || !hasDomain || url.username) {
    return invalid;
  }

  if (new TextEncoder().encode(withProtocol).length > MAX_BYTES) {
    return {
      ok: false,
      error: "O link é longo demais para um QR code. Use um link mais curto.",
    };
  }

  return { ok: true, value: withProtocol };
}
