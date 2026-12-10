import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// Gera a ficha em PDF no navegador (texto vetorial, A4), sem servidor. A
// primeira página é a ficha de jogo; as seguintes listam poderes, magias e
// equipamento com as descrições, e crescem conforme o personagem.

const PAGE = { width: 595.28, height: 841.89, margin: 28 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;

const COLORS = {
  accent: rgb(0.6, 0.1, 0.13),
  accentSoft: rgb(0.97, 0.92, 0.91),
  ink: rgb(0.12, 0.11, 0.11),
  muted: rgb(0.4, 0.38, 0.38),
  line: rgb(0.78, 0.72, 0.7),
  zebra: rgb(0.975, 0.965, 0.96),
  white: rgb(1, 1, 1),
};

const signed = (value) =>
  value === null || value === undefined
    ? "—"
    : value > 0
      ? `+${value}`
      : String(value);

const plain = (value) =>
  value === null || value === undefined ? "—" : String(value);

function createWriter(pdf, fonts) {
  const supported = new Map();
  const charset = (font) => {
    if (!supported.has(font)) {
      supported.set(font, new Set(font.getCharacterSet()));
    }
    return supported.get(font);
  };

  // As fontes padrão do PDF não têm todos os símbolos; o que faltar vira "?"
  // para o texto nunca derrubar a geração.
  function clean(font, value) {
    const set = charset(font);
    let result = "";

    for (const character of String(value ?? "").normalize("NFC")) {
      const code = character.codePointAt(0);
      result += set.has(code) ? character : /\s/u.test(character) ? " " : "?";
    }

    return result;
  }

  function width(font, size, text) {
    return font.widthOfTextAtSize(clean(font, text), size);
  }

  function wrap(font, size, text, maxWidth) {
    const lines = [];

    for (const paragraph of String(text ?? "").split(/\r?\n/)) {
      let line = "";

      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const candidate = line ? `${line} ${word}` : word;

        if (width(font, size, candidate) <= maxWidth || !line) {
          line = candidate;
        } else {
          lines.push(line);
          line = word;
        }
      }

      lines.push(line);
    }

    return lines;
  }

  function fit(font, size, text, maxWidth) {
    let result = clean(font, text);

    if (font.widthOfTextAtSize(result, size) <= maxWidth) {
      return result;
    }

    while (
      result.length > 1 &&
      font.widthOfTextAtSize(`${result}…`, size) > maxWidth
    ) {
      result = result.slice(0, -1);
    }

    return `${result.trimEnd()}...`;
  }

  // Desenha texto com o topo em `top` (distância do topo da página).
  function text(
    page,
    value,
    { x, top, size = 9, font, color, maxWidth, align },
  ) {
    const chosen = font || fonts.regular;
    const content = maxWidth
      ? fit(chosen, size, value, maxWidth)
      : clean(chosen, value);
    let left = x;

    if (align && align !== "left" && maxWidth) {
      const used = chosen.widthOfTextAtSize(content, size);
      left =
        align === "center" ? x + (maxWidth - used) / 2 : x + maxWidth - used;
    }

    page.drawText(content, {
      x: left,
      y: PAGE.height - top - size * 0.8,
      size,
      font: chosen,
      color: color || COLORS.ink,
    });
  }

  function rect(page, { x, top, w, h, fill, border, borderWidth = 0.8 }) {
    page.drawRectangle({
      x,
      y: PAGE.height - top - h,
      width: w,
      height: h,
      color: fill,
      borderColor: border,
      borderWidth: border ? borderWidth : 0,
    });
  }

  function line(page, { x1, x2, top, color, thickness = 0.5 }) {
    page.drawLine({
      start: { x: x1, y: PAGE.height - top },
      end: { x: x2, y: PAGE.height - top },
      thickness,
      color: color || COLORS.line,
    });
  }

  function shield(page, { x, top, w, h }) {
    page.drawSvgPath(
      `M 0 0 L ${w} 0 L ${w} ${h * 0.66} L ${w / 2} ${h} L 0 ${h * 0.66} Z`,
      {
        x,
        y: PAGE.height - top,
        color: COLORS.white,
        borderColor: COLORS.accent,
        borderWidth: 1.4,
      },
    );
  }

  return { clean, width, wrap, fit, text, rect, line, shield };
}

async function embedPortrait(pdf, url) {
  if (!url) {
    return null;
  }

  try {
    const response = await fetch(url);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
    const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;

    if (isPng) {
      return await pdf.embedPng(bytes);
    }

    return isJpg ? await pdf.embedJpg(bytes) : null;
  } catch {
    // Imagem inacessível (CORS, formato): a ficha sai sem o retrato.
    return null;
  }
}

function sectionTitle(w, page, { x, top, width, label }) {
  w.rect(page, { x, top, w: width, h: 14, fill: COLORS.accent });
  w.text(page, label.toUpperCase(), {
    x: x + 6,
    top: top + 3.2,
    size: 7.8,
    font: w.fonts.bold,
    color: COLORS.white,
    maxWidth: width - 12,
  });
}

function labeledBox(w, page, { x, top, width, height = 30, label, value }) {
  w.rect(page, {
    x,
    top,
    w: width,
    h: height,
    fill: COLORS.white,
    border: COLORS.accent,
  });
  w.text(page, value || "—", {
    x: x + 6,
    top: top + 5,
    size: 11.5,
    font: w.fonts.bold,
    maxWidth: width - 12,
  });
  w.text(page, label.toUpperCase(), {
    x: x + 6,
    top: top + height - 10,
    size: 6.3,
    color: COLORS.muted,
    maxWidth: width - 12,
  });
}

function drawHeader(w, page, model, portrait) {
  const { margin } = PAGE;

  w.rect(page, {
    x: 0,
    top: 0,
    w: PAGE.width,
    h: 70,
    fill: COLORS.accent,
  });
  w.text(page, "TORMENTA20  ·  FICHA DE PERSONAGEM", {
    x: margin,
    top: 14,
    size: 7.8,
    font: w.fonts.bold,
    color: rgb(1, 0.85, 0.82),
  });
  w.text(page, model.name, {
    x: margin,
    top: 28,
    size: 24,
    font: w.fonts.title,
    color: COLORS.white,
    maxWidth: portrait ? CONTENT_WIDTH - 130 : CONTENT_WIDTH - 70,
  });
  w.text(page, `${model.race} · ${model.classLabel}`, {
    x: margin,
    top: 54,
    size: 9.5,
    color: rgb(1, 0.92, 0.9),
    maxWidth: CONTENT_WIDTH - 130,
  });

  const badgeRight = PAGE.width - margin;
  w.text(page, "NÍVEL", {
    x: badgeRight - 54,
    top: 14,
    size: 6.5,
    font: w.fonts.bold,
    color: rgb(1, 0.85, 0.82),
    maxWidth: 54,
    align: "center",
  });
  w.text(page, String(model.level), {
    x: badgeRight - 54,
    top: 24,
    size: 26,
    font: w.fonts.title,
    color: COLORS.white,
    maxWidth: 54,
    align: "center",
  });

  if (portrait) {
    const size = 54;
    const box = portrait.scaleToFit(size, size);
    page.drawImage(portrait, {
      x: badgeRight - 64 - size + (size - box.width) / 2,
      y: PAGE.height - 8 - size + (size - box.height) / 2 - 0,
      width: box.width,
      height: box.height,
    });
  }
}

function drawIdentity(w, page, model, top) {
  const gap = 6;
  const boxes = [
    ["Raça", model.race],
    ["Origem", model.origin],
    ["Classe e nível", model.classLabel],
    ["Divindade", model.deity],
  ];
  const width = (CONTENT_WIDTH - gap * (boxes.length - 1)) / boxes.length;

  boxes.forEach(([label, value], index) =>
    labeledBox(w, page, {
      x: PAGE.margin + index * (width + gap),
      top,
      width,
      height: 30,
      label,
      value,
    }),
  );

  return top + 30;
}

function drawAttributes(w, page, model, top) {
  const gap = 8;
  const width = (CONTENT_WIDTH - gap * 5) / 6;
  const height = 58;

  model.attributes.forEach((attribute, index) => {
    const x = PAGE.margin + index * (width + gap);
    w.shield(page, { x, top, w: width, h: height });
    w.text(page, attribute.label.toUpperCase(), {
      x,
      top: top + 6,
      size: 8,
      font: w.fonts.bold,
      color: COLORS.accent,
      maxWidth: width,
      align: "center",
    });
    w.text(page, signed(attribute.value), {
      x,
      top: top + 18,
      size: 24,
      font: w.fonts.title,
      maxWidth: width,
      align: "center",
    });
  });

  return top + height;
}

function drawVitals(w, page, model, top) {
  const gap = 6;
  const defenseWidth = 120;
  const sideWidth = 150;
  const vitalWidth = (CONTENT_WIDTH - defenseWidth - sideWidth - gap * 3) / 2;
  const height = 54;
  const blocks = [
    ["Pontos de vida", plain(model.hitPoints), vitalWidth],
    ["Pontos de mana", plain(model.mana), vitalWidth],
    ["Defesa", plain(model.defense?.total), defenseWidth],
  ];
  let x = PAGE.margin;

  blocks.forEach(([label, value, width]) => {
    w.rect(page, {
      x,
      top,
      w: width,
      h: height,
      fill: COLORS.accentSoft,
      border: COLORS.accent,
    });
    w.text(page, value, {
      x,
      top: top + 7,
      size: 24,
      font: w.fonts.title,
      color: COLORS.accent,
      maxWidth: width,
      align: "center",
    });
    w.text(page, label.toUpperCase(), {
      x,
      top: top + height - 12,
      size: 6.8,
      font: w.fonts.bold,
      color: COLORS.muted,
      maxWidth: width,
      align: "center",
    });
    x += width + gap;
  });

  w.rect(page, {
    x,
    top,
    w: sideWidth,
    h: height,
    fill: COLORS.white,
    border: COLORS.accent,
  });
  const rows = [
    [
      "Experiência",
      model.experience === null || model.experience === undefined
        ? "—"
        : `${model.experience.toLocaleString("pt-BR")} XP`,
    ],
    ["Tamanho", model.size],
    ...model.movement.map((row) => [row.label, `${row.meters} m`]),
  ].slice(0, 5);
  rows.forEach(([label, value], index) => {
    const rowTop = top + 4.5 + index * 9.6;
    w.text(page, label, {
      x: x + 7,
      top: rowTop,
      size: 7.6,
      color: COLORS.muted,
    });
    w.text(page, value, {
      x: x + 7,
      top: rowTop,
      size: 8.2,
      font: w.fonts.bold,
      maxWidth: sideWidth - 14,
      align: "right",
    });
  });

  return top + height;
}

function drawAttacks(w, page, model, { x, top, width }) {
  sectionTitle(w, page, { x, top, width, label: "Ataques" });
  const columns = [
    ["Arma", 0.34, "left"],
    ["Ataque", 0.13, "center"],
    ["Dano", 0.14, "center"],
    ["Crít.", 0.1, "center"],
    ["Tipo", 0.17, "center"],
    ["Alc.", 0.12, "center"],
  ];
  const rowHeight = 13.5;
  const rows = model.attacks.slice(0, 6);
  const total = Math.max(rows.length, 3);

  let cursor = top + 14;
  w.rect(page, { x, top: cursor, w: width, h: 12, fill: COLORS.accentSoft });
  let left = x;
  columns.forEach(([label, share, align]) => {
    const columnWidth = width * share;
    w.text(page, label, {
      x: left + 3,
      top: cursor + 2.8,
      size: 6.6,
      font: w.fonts.bold,
      color: COLORS.muted,
      maxWidth: columnWidth - 6,
      align,
    });
    left += columnWidth;
  });
  cursor += 12;

  for (let index = 0; index < total; index += 1) {
    const row = rows[index];
    const values = row
      ? [
          row.name,
          signed(row.bonus),
          row.damage,
          row.critical,
          row.type,
          row.range,
        ]
      : [];
    left = x;
    columns.forEach(([, share, align], column) => {
      const columnWidth = width * share;
      if (values[column] !== undefined) {
        w.text(page, values[column], {
          x: left + 3,
          top: cursor + 3.5,
          size: 7.8,
          font: column === 0 ? w.fonts.bold : w.fonts.regular,
          maxWidth: columnWidth - 6,
          align,
        });
      }
      left += columnWidth;
    });
    cursor += rowHeight;
    w.line(page, { x1: x, x2: x + width, top: cursor });
  }

  if (model.attacks.length > rows.length) {
    w.text(
      page,
      `+ ${model.attacks.length - rows.length} arma(s) na lista de equipamento`,
      {
        x,
        top: cursor + 2,
        size: 6.8,
        color: COLORS.muted,
      },
    );
    cursor += 10;
  }

  const note = w.wrap(
    w.fonts.regular,
    6,
    "Ataque = bônus de Luta (corpo a corpo) ou Pontaria (distância). Dano é o da arma, sem bônus extras.",
    width,
  );
  note.forEach((row, index) =>
    w.text(page, row, {
      x,
      top: cursor + 3 + index * 8,
      size: 6,
      color: COLORS.muted,
    }),
  );
  cursor += note.length * 8 - 8;

  return cursor + 12;
}

function drawDefense(w, page, model, { x, top, width }) {
  sectionTitle(w, page, { x, top, width, label: "Defesa" });
  const defense = model.defense;
  const parts = defense
    ? [
        ["Base", plain(defense.base)],
        ["Armadura", signed(defense.armor)],
        ["Escudo", signed(defense.shield)],
        ["Outros", signed(defense.other)],
        ["Penalidade", plain(defense.armorPenalty)],
      ]
    : [];
  const cell = width / 5;

  parts.forEach(([label, value], index) => {
    const left = x + index * cell;
    w.rect(page, {
      x: left,
      top: top + 14,
      w: cell,
      h: 28,
      fill: COLORS.white,
      border: COLORS.line,
      borderWidth: 0.5,
    });
    w.text(page, value, {
      x: left,
      top: top + 18,
      size: 11,
      font: w.fonts.bold,
      maxWidth: cell,
      align: "center",
    });
    w.text(page, label.toUpperCase(), {
      x: left,
      top: top + 33,
      size: 5.8,
      color: COLORS.muted,
      maxWidth: cell,
      align: "center",
    });
  });

  return top + 42;
}

function drawParagraphBox(w, page, { x, top, width, label, lines, size = 8 }) {
  sectionTitle(w, page, { x, top, width, label });
  const text = lines.length > 0 ? lines : ["—"];
  const wrapped = w.wrap(w.fonts.regular, size, text.join(" · "), width - 12);
  const height = wrapped.length * (size + 2.6) + 8;

  w.rect(page, {
    x,
    top: top + 14,
    w: width,
    h: height,
    fill: COLORS.white,
    border: COLORS.line,
    borderWidth: 0.5,
  });
  wrapped.forEach((row, index) =>
    w.text(page, row, {
      x: x + 6,
      top: top + 18 + index * (size + 2.6),
      size,
    }),
  );

  return top + 14 + height;
}

const formatSpaces = (spaces) =>
  Number.isFinite(spaces) ? String(spaces).replace(".", ",") : "—";

// Linhas do equipamento para tabelas: nome, quantidade e espaços (por unidade).
function equipmentRows(model) {
  return model.equipment.groups.flatMap((group) =>
    group.entries.map((entry) => ({
      name: `${entry.name}${entry.worn ? " (em uso)" : ""}`,
      quantity: entry.quantity ?? 1,
      spaces: entry.spaces,
    })),
  );
}

const EQUIPMENT_COLUMNS = [
  ["Item", 0.7, "left"],
  ["Qtd.", 0.14, "center"],
  ["Esp.", 0.16, "center"],
];

function drawEquipmentHeader(w, page, { x, top, width }) {
  let left = x;
  w.rect(page, { x, top, w: width, h: 12, fill: COLORS.accentSoft });
  EQUIPMENT_COLUMNS.forEach(([label, share, align]) => {
    const columnWidth = width * share;
    w.text(page, label, {
      x: left + 3,
      top: top + 2.8,
      size: 6.6,
      font: w.fonts.bold,
      color: COLORS.muted,
      maxWidth: columnWidth - 6,
      align,
    });
    left += columnWidth;
  });
}

function drawEquipmentRow(w, page, row, { x, top, width, rowHeight, zebra }) {
  if (zebra) {
    w.rect(page, { x, top, w: width, h: rowHeight, fill: COLORS.zebra });
  }
  const values = [row.name, String(row.quantity), formatSpaces(row.spaces)];
  let left = x;
  EQUIPMENT_COLUMNS.forEach(([, share, align], column) => {
    const columnWidth = width * share;
    w.text(page, values[column], {
      x: left + 3,
      top: top + 2,
      size: 7.6,
      maxWidth: columnWidth - 6,
      align,
    });
    left += columnWidth;
  });
}

function drawEquipmentTable(w, page, rows, { x, top, width, rowHeight = 11 }) {
  drawEquipmentHeader(w, page, { x, top, width });
  rows.forEach((row, index) =>
    drawEquipmentRow(w, page, row, {
      x,
      top: top + 12 + index * rowHeight,
      width,
      rowHeight,
      zebra: index % 2 === 1,
    }),
  );

  return top + 12 + rows.length * rowHeight;
}

const PARTNER_ROW_HEIGHT = 10;
const MAX_PARTNER_ROWS = 6;

function partnerKindLabel(entry) {
  return `${entry.kind === "mount" ? "Montaria" : "Parceiro"} · ${entry.badge}`;
}

// Parceiros e montarias logo abaixo do equipamento: nome e nível.
function drawPartnerRows(w, page, entries, { x, top, width }) {
  w.text(page, "PARCEIROS E MONTARIAS", {
    x: x + 4,
    top: top + 1,
    size: 6.6,
    font: w.fonts.bold,
    color: COLORS.muted,
    maxWidth: width - 8,
  });
  entries.forEach((entry, index) => {
    const rowTop = top + 11 + index * PARTNER_ROW_HEIGHT;

    if (index % 2 === 0) {
      w.rect(page, {
        x,
        top: rowTop - 1,
        w: width,
        h: PARTNER_ROW_HEIGHT,
        fill: COLORS.zebra,
      });
    }
    w.text(page, entry.name, {
      x: x + 3,
      top: rowTop,
      size: 7.6,
      maxWidth: width * 0.55,
    });
    w.text(page, partnerKindLabel(entry), {
      x: x + 3,
      top: rowTop,
      size: 7.2,
      color: COLORS.muted,
      maxWidth: width - 6,
      align: "right",
    });
  });
}

// Devolve o que não coube na página 1: linhas de equipamento e parceiros.
function drawEquipmentSummary(w, page, model, { x, top, width, bottom }) {
  sectionTitle(w, page, { x, top, width, label: "Equipamento" });
  const rows = equipmentRows(model);
  const partners = model.partners || [];
  const rowHeight = 11;
  const footer = 16;
  const shownPartnerCount = Math.min(partners.length, MAX_PARTNER_ROWS);
  const partnerBlock =
    shownPartnerCount > 0 ? 14 + shownPartnerCount * PARTNER_ROW_HEIGHT : 0;
  const capacity = Math.max(
    1,
    Math.floor((bottom - top - 14 - 12 - footer - partnerBlock) / rowHeight),
  );
  const shown = rows.length > capacity ? capacity - 1 : rows.length;

  let cursor = drawEquipmentTable(w, page, rows.slice(0, shown), {
    x,
    top: top + 14,
    width,
    rowHeight,
  });

  if (shown < rows.length) {
    w.text(page, `+ ${rows.length - shown} item(ns) nas próximas páginas`, {
      x: x + 4,
      top: cursor + 2,
      size: 7,
      color: COLORS.muted,
      maxWidth: width - 8,
    });
    cursor += rowHeight;
  }

  if (shownPartnerCount > 0) {
    cursor += 4;
    drawPartnerRows(w, page, partners.slice(0, shownPartnerCount), {
      x,
      top: cursor,
      width,
    });
    cursor += partnerBlock - 4;

    if (partners.length > shownPartnerCount) {
      w.text(
        page,
        `+ ${partners.length - shownPartnerCount} nas próximas páginas`,
        {
          x: x + 4,
          top: cursor,
          size: 7,
          color: COLORS.muted,
          maxWidth: width - 8,
        },
      );
      cursor += rowHeight;
    }
  }

  // Carga e dinheiro logo depois do equipamento (e dos parceiros).
  const { carriedSpaces, carryingCapacity, overloaded } = model.equipment;
  const footerTop = cursor + 6;
  w.line(page, {
    x1: x,
    x2: x + width,
    top: footerTop - 3,
    color: COLORS.accent,
  });
  w.text(
    page,
    `Carga: ${carriedSpaces ?? "—"} / ${carryingCapacity ?? "—"} espaços${overloaded ? " (sobrecarregado)" : ""}`,
    {
      x: x + 4,
      top: footerTop,
      size: 7.6,
      font: w.fonts.bold,
      maxWidth: width * 0.6,
    },
  );
  w.text(
    page,
    model.money === null
      ? ""
      : `Dinheiro: T$ ${Number(model.money).toLocaleString("pt-BR")}`,
    {
      x: x + 4,
      top: footerTop,
      size: 7.6,
      color: COLORS.muted,
      maxWidth: width - 8,
      align: "right",
    },
  );

  return {
    equipmentRows: rows.slice(shown),
    partners: partners.slice(shownPartnerCount),
  };
}

function drawSkills(w, page, model, { x, top, width }) {
  sectionTitle(w, page, { x, top, width, label: "Perícias" });
  const columns = [
    ["", 0.07, "center"],
    ["Perícia", 0.38, "left"],
    ["Total", 0.11, "center"],
    ["½ nív.", 0.11, "center"],
    ["Atrib.", 0.11, "center"],
    ["Trein.", 0.11, "center"],
    ["Outros", 0.11, "center"],
  ];
  const rowHeight = 14.4;
  let cursor = top + 14;

  w.rect(page, { x, top: cursor, w: width, h: 12, fill: COLORS.accentSoft });
  let left = x;
  columns.forEach(([label, share, align]) => {
    const columnWidth = width * share;
    w.text(page, label, {
      x: left + 2,
      top: cursor + 2.8,
      size: 6.4,
      font: w.fonts.bold,
      color: COLORS.muted,
      maxWidth: columnWidth - 4,
      align,
    });
    left += columnWidth;
  });
  cursor += 12;

  model.skills.forEach((skill, index) => {
    if (index % 2 === 1) {
      w.rect(page, {
        x,
        top: cursor,
        w: width,
        h: rowHeight,
        fill: COLORS.zebra,
      });
    }

    // Caixa de treinamento preenchida quando a perícia é treinada.
    w.rect(page, {
      x: x + (width * 0.07) / 2 - 3,
      top: cursor + 4,
      w: 6.4,
      h: 6.4,
      fill: skill.trained ? COLORS.accent : COLORS.white,
      border: COLORS.accent,
      borderWidth: 0.7,
    });

    const marks = `${skill.trainedOnly ? "*" : ""}${skill.armorPenalty ? "†" : ""}`;
    const values = [
      null,
      `${skill.name}${marks}`,
      skill.total === null ? "—" : String(skill.total),
      String(skill.halfLevel),
      signed(skill.attributeBonus),
      String(skill.training),
      skill.other === null ? "—" : signed(skill.other),
    ];

    left = x;
    columns.forEach(([, share, align], column) => {
      const columnWidth = width * share;
      if (values[column] !== null) {
        w.text(page, values[column], {
          x: left + 2,
          top: cursor + 3.6,
          size: column === 1 ? 7.8 : 8,
          font:
            column === 2 || (column === 1 && skill.trained)
              ? w.fonts.bold
              : w.fonts.regular,
          color: column > 2 ? COLORS.muted : COLORS.ink,
          maxWidth: columnWidth - 4,
          align,
        });
      }
      left += columnWidth;
    });
    cursor += rowHeight;
  });

  w.text(page, "* Exige treinamento   † Sofre penalidade de armadura", {
    x,
    top: cursor + 3,
    size: 6.4,
    color: COLORS.muted,
    maxWidth: width,
  });

  return cursor + 12;
}

function drawGamePage(w, page, model, portrait) {
  drawHeader(w, page, model, portrait);
  let top = 78;
  top = drawIdentity(w, page, model, top) + 8;
  top = drawAttributes(w, page, model, top) + 8;
  top = drawVitals(w, page, model, top) + 10;

  const gap = 10;
  const rightWidth = 262;
  const leftWidth = CONTENT_WIDTH - rightWidth - gap;
  const leftX = PAGE.margin;
  const rightX = leftX + leftWidth + gap;
  const bottom = PAGE.height - 34;

  drawSkills(w, page, model, { x: rightX, top, width: rightWidth });

  let left = drawAttacks(w, page, model, { x: leftX, top, width: leftWidth });
  left = drawDefense(w, page, model, {
    x: leftX,
    top: left + 4,
    width: leftWidth,
  });
  left = drawParagraphBox(w, page, {
    x: leftX,
    top: left + 8,
    width: leftWidth,
    label: "Proficiências",
    lines: model.proficiencies,
  });
  return drawEquipmentSummary(w, page, model, {
    x: leftX,
    top: left + 8,
    width: leftWidth,
    bottom,
  });
}

// Fluxo de texto em duas colunas para as páginas de detalhes.
// Páginas de continuação, criadas sob demanda e compartilhadas pelos fluxos
// (na ficha resumida, poderes à esquerda e magias à direita na mesma página).
function createPageSet(pdf, w, model) {
  const pages = [];

  function create() {
    const page = pdf.addPage([PAGE.width, PAGE.height]);
    pages.push(page);
    w.rect(page, {
      x: 0,
      top: 0,
      w: PAGE.width,
      h: 32,
      fill: COLORS.accent,
    });
    w.text(page, model.name, {
      x: PAGE.margin,
      top: 9,
      size: 13,
      font: w.fonts.title,
      color: COLORS.white,
      maxWidth: 340,
    });
    w.text(page, `${model.race} · ${model.classLabel}`, {
      x: PAGE.width - PAGE.margin - 220,
      top: 12,
      size: 8,
      color: rgb(1, 0.92, 0.9),
      maxWidth: 220,
      align: "right",
    });
  }

  return {
    pages,
    get(index) {
      while (pages.length <= index) {
        create();
      }
      return pages[index];
    },
  };
}

// Fluxo de texto em colunas dentro de uma faixa da página (`x0`, `width`).
function createFlow(
  pageSet,
  w,
  { columns = 2, x0 = PAGE.margin, width = CONTENT_WIDTH } = {},
) {
  const columnGap = 14;
  const columnWidth = (width - columnGap * (columns - 1)) / columns;
  const topStart = 50;
  const bottom = PAGE.height - 40;
  const state = { page: null, pageIndex: 0, column: 0, top: topStart };

  function x() {
    return x0 + state.column * (columnWidth + columnGap);
  }

  function ensure(height) {
    if (state.top + height > bottom) {
      if (state.column < columns - 1) {
        state.column += 1;
      } else {
        state.pageIndex += 1;
        state.column = 0;
      }
      state.top = topStart;
    }
    state.page = pageSet.get(state.pageIndex);
  }

  return {
    heading(label) {
      ensure(14 + 30);
      sectionTitle(w, state.page, {
        x: x(),
        top: state.top,
        width: columnWidth,
        label,
      });
      state.top += 19;
    },
    entry({ name, badge, description }) {
      const nameSize = 8.8;
      const bodySize = 7.9;
      const lineHeight = bodySize + 2.2;
      const lines = description
        ? w.wrap(w.fonts.regular, bodySize, description, columnWidth - 4)
        : [];

      // O título nunca fica sozinho no fim da coluna: leva ao menos 2 linhas.
      ensure(12 + Math.min(lines.length, 2) * lineHeight);

      w.text(state.page, name, {
        x: x() + 2,
        top: state.top,
        size: nameSize,
        font: w.fonts.bold,
        color: COLORS.accent,
        maxWidth: badge ? columnWidth - 70 : columnWidth - 4,
      });
      if (badge) {
        w.text(state.page, badge, {
          x: x(),
          top: state.top + 0.8,
          size: 7.2,
          color: COLORS.muted,
          maxWidth: columnWidth - 2,
          align: "right",
        });
      }
      state.top += 12;

      for (const row of lines) {
        ensure(lineHeight);
        w.text(state.page, row, { x: x() + 2, top: state.top, size: bodySize });
        state.top += lineHeight;
      }

      state.top += 5;
    },
    // Uma linha só: nome à esquerda e, opcionalmente, um valor à direita.
    line({ name, value }) {
      ensure(11);
      w.text(state.page, name, {
        x: x() + 2,
        top: state.top + 1,
        size: 7.8,
        maxWidth: value ? columnWidth - 40 : columnWidth - 4,
      });
      if (value) {
        w.text(state.page, value, {
          x: x(),
          top: state.top + 1,
          size: 7.4,
          font: w.fonts.bold,
          color: COLORS.accent,
          maxWidth: columnWidth - 2,
          align: "right",
        });
      }
      state.top += 11;
      w.line(state.page, {
        x1: x(),
        x2: x() + columnWidth,
        top: state.top - 0.5,
        color: COLORS.zebra,
      });
    },
    // Tabela de equipamento (item, quantidade e espaços) dentro do fluxo.
    table(rows) {
      ensure(12 + 11);
      drawEquipmentHeader(w, state.page, {
        x: x(),
        top: state.top,
        width: columnWidth,
      });
      state.top += 12;
      rows.forEach((row, index) => {
        ensure(11);
        drawEquipmentRow(w, state.page, row, {
          x: x(),
          top: state.top,
          width: columnWidth,
          rowHeight: 11,
          zebra: index % 2 === 1,
        });
        state.top += 11;
      });
    },
    gap(height = 6) {
      state.top += height;
    },
  };
}

// Ficha completa: descrições de poderes, magias e itens em duas colunas.
function drawFullDetailPages(pdf, w, model) {
  const pageSet = createPageSet(pdf, w, model);
  const flow = createFlow(pageSet, w, { columns: 2 });

  model.powerGroups.forEach((group) => {
    flow.heading(group.label);
    group.entries.forEach((entry) => flow.entry(entry));
    flow.gap();
  });

  model.spells.forEach((group) => {
    flow.heading(`Magias de ${group.className}`);
    group.spells.forEach((spell) =>
      flow.entry({
        name: spell.name,
        badge: `${spell.circle}º círculo`,
        description: spell.description,
      }),
    );
    flow.gap();
  });

  if ((model.partners || []).length > 0) {
    flow.heading("Parceiros e montarias");
    model.partners.forEach((entry) =>
      flow.entry({
        name: entry.name,
        badge: partnerKindLabel(entry),
        description: [entry.details.join(" "), entry.description]
          .filter(Boolean)
          .join("\n"),
      }),
    );
    flow.gap();
  }

  model.equipment.groups.forEach((group) => {
    flow.heading(group.label);
    group.entries.forEach((entry) =>
      flow.entry({
        name: `${entry.name}${entry.quantity > 1 ? ` ×${entry.quantity}` : ""}`,
        badge: entry.worn ? "Em uso" : "",
        description: [entry.details?.join(" · "), entry.description]
          .filter(Boolean)
          .join("\n"),
      }),
    );
    flow.gap();
  });

  return pageSet.pages;
}

// Ficha resumida: só nomes, uma linha por item, em três colunas. Magias com o
// custo básico em PM; equipamento com quantidade e espaços.
function drawCompactDetailPages(pdf, w, model, overflow) {
  const overflowRows = overflow.equipmentRows;
  const pageSet = createPageSet(pdf, w, model);
  const gap = 14;
  const leftWidth = (CONTENT_WIDTH - gap) / 3;
  // Poderes e itens à esquerda; magias à direita, em duas colunas.
  const left = createFlow(pageSet, w, {
    columns: 1,
    x0: PAGE.margin,
    width: leftWidth,
  });
  const right = createFlow(pageSet, w, {
    columns: 2,
    x0: PAGE.margin + leftWidth + gap,
    width: CONTENT_WIDTH - leftWidth - gap,
  });

  model.powerGroups.forEach((group) => {
    left.heading(group.label);
    group.entries.forEach((entry) => left.line({ name: entry.name }));
    left.gap();
  });

  if (overflowRows.length > 0) {
    left.heading("Equipamento (continuação)");
    left.table(overflowRows);
  }

  if (overflow.partners.length > 0) {
    left.heading("Parceiros e montarias (continuação)");
    overflow.partners.forEach((entry) =>
      left.line({ name: entry.name, value: entry.badge }),
    );
    left.gap();
  }

  model.spells.forEach((group) => {
    right.heading(`Magias de ${group.className}`);
    group.spells.forEach((spell) =>
      right.line({
        name: spell.name,
        value: spell.manaCost === null ? "" : `${spell.manaCost} PM`,
      }),
    );
    right.gap();
  });

  return pageSet.pages;
}

function drawFooters(w, pages, model) {
  pages.forEach((page, index) => {
    w.line(page, {
      x1: PAGE.margin,
      x2: PAGE.width - PAGE.margin,
      top: PAGE.height - 26,
      color: COLORS.accent,
      thickness: 0.6,
    });
    w.text(
      page,
      "Tormenta20 é marca da Jambô Editora. Ficha gerada por ferramenta não oficial.",
      {
        x: PAGE.margin,
        top: PAGE.height - 20,
        size: 6.4,
        color: COLORS.muted,
        maxWidth: 400,
      },
    );
    w.text(page, `${model.name} · página ${index + 1} de ${pages.length}`, {
      x: PAGE.width - PAGE.margin - 160,
      top: PAGE.height - 20,
      size: 6.4,
      color: COLORS.muted,
      maxWidth: 160,
      align: "right",
    });
  });
}

/**
 * Gera o PDF da ficha.
 *
 * @param {object} model Retorno de `buildCharacterPdfModel`.
 * @param {{mode?: "full"|"compact"}} [options] `compact` traz só nomes.
 * @returns {Promise<Uint8Array>}
 */
export async function generateCharacterPdf(model, { mode = "full" } = {}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Ficha de ${model.name}`);
  pdf.setSubject("Ficha de personagem de Tormenta20");
  pdf.setCreator("utilities-node");

  const fonts = {
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    title: await pdf.embedFont(StandardFonts.TimesRomanBold),
  };
  const w = { ...createWriter(pdf, fonts), fonts };
  const portrait = await embedPortrait(pdf, model.imageUrl);

  const first = pdf.addPage([PAGE.width, PAGE.height]);
  const overflow = drawGamePage(w, first, model, portrait);

  const detailPages =
    mode === "compact"
      ? drawCompactDetailPages(pdf, w, model, overflow)
      : drawFullDetailPages(pdf, w, model);
  drawFooters(w, [first, ...detailPages], model);

  return pdf.save();
}

export function getCharacterPdfFileName(name, mode = "full") {
  const slug = String(name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `ficha-${slug || "personagem"}${mode === "full" ? "-completa" : ""}.pdf`;
}
