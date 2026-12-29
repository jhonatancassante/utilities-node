const charactersByFont = new WeakMap();

function getSupportedCharacters(font) {
  if (!charactersByFont.has(font)) {
    charactersByFont.set(font, new Set(font.getCharacterSet()));
  }

  return charactersByFont.get(font);
}

/**
 * Deixa o texto só com os caracteres que a fonte do PDF tem. As fontes padrão
 * não têm todos, e um único caractere a mais derrubaria a geração.
 *
 * @param {import("pdf-lib").PDFFont} font
 * @param {unknown} value
 * @returns {string}
 */
export function toSupportedText(font, value) {
  const supported = getSupportedCharacters(font);
  const isSupported = (character) => supported.has(character.codePointAt(0));
  // `Cf` são os caracteres invisíveis, como o espaço de largura zero.
  const text = String(value ?? "")
    .normalize("NFC")
    .replace(/\p{Cf}/gu, "");
  let result = "";

  for (const character of text) {
    const base = character.normalize("NFD").replace(/\p{M}/gu, "");

    if (isSupported(character)) {
      result += character;
    } else if (/\s/u.test(character)) {
      result += " ";
    } else if (/[\p{Pd}\u2212]/u.test(character)) {
      result += "-";
    } else {
      result += base && [...base].every(isSupported) ? base : "?";
    }
  }

  return result;
}
