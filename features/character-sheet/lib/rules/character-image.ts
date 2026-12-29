// Imagem do personagem por URL (opcional). Só aceita http(s) para arquivos
// jpg, jpeg, png ou webp; qualquer outra coisa (javascript:, data:, etc.) é
// recusada para a ficha nunca carregar algo inesperado.

const IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i;

export function validateImageUrl(value?: string | null) {
  const text = String(value ?? "").trim();

  if (!text) {
    return { valid: true, url: "", error: "" };
  }

  let parsed;

  try {
    parsed = new URL(text);
  } catch {
    return {
      valid: false,
      url: "",
      error: "Informe uma URL de imagem válida (https://...).",
    };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return {
      valid: false,
      url: "",
      error: "A URL da imagem deve começar com http:// ou https://.",
    };
  }

  if (!IMAGE_EXTENSION.test(parsed.pathname)) {
    return {
      valid: false,
      url: "",
      error: "A imagem deve ser um arquivo .jpg, .png ou .webp.",
    };
  }

  return { valid: true, url: parsed.href, error: "" };
}
