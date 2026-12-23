import type { jsPDF } from "jspdf";
import { computeWordDiff } from "@/lib/word-diff";
import type { ExportableMessage, CounselExportProfile } from "@/lib/export-report";

export interface BuildPdfParams {
  documentName: string;
  reportId: string;
  generatedAt: string;
  siteOrigin: string;
  siteHost: string;
  messages: ExportableMessage[];
  counselProfile?: CounselExportProfile;
}

export interface BuiltPdfResult {
  pdfBlob: Blob;
  pdfBlobUrl: string;
  pdfFilename: string;
}

type RGB = [number, number, number];

const COLORS = {
  ink: [11, 15, 25] as RGB,
  slate900: [15, 23, 42] as RGB,
  slate700: [51, 65, 85] as RGB,
  slate500: [100, 116, 139] as RGB,
  slate400: [148, 163, 184] as RGB,
  border: [226, 232, 240] as RGB,
  bgLight: [248, 250, 252] as RGB,
  white: [255, 255, 255] as RGB,
  redBg: [254, 242, 242] as RGB,
  redBorder: [254, 202, 202] as RGB,
  redText: [185, 28, 28] as RGB,
  redDark: [153, 27, 27] as RGB,
  redBar: [185, 28, 28] as RGB,
  amberBg: [255, 251, 235] as RGB,
  amberBorder: [253, 230, 138] as RGB,
  amberText: [146, 64, 14] as RGB,
  amberBar: [180, 83, 9] as RGB,
  greenBg: [236, 253, 245] as RGB,
  greenBorder: [187, 247, 208] as RGB,
  greenText: [6, 95, 70] as RGB,
  greenBar: [21, 128, 61] as RGB,
  greenAccent: [16, 185, 129] as RGB,
  watermark: [244, 246, 249] as RGB,
};

const FONT_URLS = {
  normal:
    "https://cdn.jsdelivr.net/gh/tokotype/PlusJakartaSans@master/fonts/ttf/PlusJakartaSans-Regular.ttf",
  bold:
    "https://cdn.jsdelivr.net/gh/tokotype/PlusJakartaSans@master/fonts/ttf/PlusJakartaSans-Bold.ttf",
  italic:
    "https://cdn.jsdelivr.net/gh/tokotype/PlusJakartaSans@master/fonts/ttf/PlusJakartaSans-Italic.ttf",
};

let cachedFontBase64: { normal: string; bold: string; italic: string } | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function loadPlusJakartaSans(doc: jsPDF): Promise<string> {
  try {
    if (!cachedFontBase64) {
      const [regRes, boldRes, italRes] = await Promise.all([
        fetch(FONT_URLS.normal),
        fetch(FONT_URLS.bold),
        fetch(FONT_URLS.italic),
      ]);
      if (!regRes.ok || !boldRes.ok) {
        return "helvetica";
      }
      const [regBuf, boldBuf, italBuf] = await Promise.all([
        regRes.arrayBuffer(),
        boldRes.arrayBuffer(),
        italRes.ok ? italRes.arrayBuffer() : regRes.clone().arrayBuffer(),
      ]);
      cachedFontBase64 = {
        normal: arrayBufferToBase64(regBuf),
        bold: arrayBufferToBase64(boldBuf),
        italic: arrayBufferToBase64(italBuf),
      };
    }

    doc.addFileToVFS("PlusJakartaSans-Regular.ttf", cachedFontBase64.normal);
    doc.addFont("PlusJakartaSans-Regular.ttf", "PlusJakartaSans", "normal");

    doc.addFileToVFS("PlusJakartaSans-Bold.ttf", cachedFontBase64.bold);
    doc.addFont("PlusJakartaSans-Bold.ttf", "PlusJakartaSans", "bold");

    doc.addFileToVFS("PlusJakartaSans-Italic.ttf", cachedFontBase64.italic);
    doc.addFont("PlusJakartaSans-Italic.ttf", "PlusJakartaSans", "italic");

    return "PlusJakartaSans";
  } catch {
    return "helvetica";
  }
}

/**
 * Draws the exact AMALDA Legal Scales of Justice vector mark inside a dark square.
 * Matches the 24x24 SVG: M12 3v18M5 7h14M5 7l-2 9h6l-2-9zm14 0l-2 9h6l-2-9zM8 21h8
 */
function drawAmaldaLogo(doc: jsPDF, x: number, y: number, sizeMm = 10) {
  // Background container (#0B0F19)
  doc.setFillColor(...COLORS.ink);
  doc.rect(x, y, sizeMm, sizeMm, "F");

  // Inner icon mapped from 24x24 viewBox with 2mm padding
  const pad = sizeMm * 0.18;
  const inner = sizeMm - pad * 2;
  const s = inner / 24;
  const ox = x + pad;
  const oy = y + pad;
  const px = (vx: number) => ox + vx * s;
  const py = (vy: number) => oy + vy * s;

  doc.setDrawColor(...COLORS.white);
  doc.setLineWidth(sizeMm * 0.055);
  doc.setLineCap("round");
  doc.setLineJoin("round");

  // Center pillar: M12 3v18
  doc.line(px(12), py(3), px(12), py(21));
  // Crossbeam: M5 7h14
  doc.line(px(5), py(7), px(19), py(7));
  // Base: M8 21h8
  doc.line(px(8), py(21), px(16), py(21));

  // Left scale pan: M5 7 -> 3 16 -> 9 16 -> 5 7
  doc.line(px(5), py(7), px(3), py(16));
  doc.line(px(3), py(16), px(9), py(16));
  doc.line(px(9), py(16), px(5), py(7));

  // Right scale pan: M19 7 -> 17 16 -> 23 16 -> 19 7 (clamped to 15..21 for balanced visual symmetry)
  doc.line(px(19), py(7), px(15), py(16));
  doc.line(px(15), py(16), px(21), py(16));
  doc.line(px(21), py(16), px(19), py(7));
}

function getSeverityPalette(pct: number) {
  if (pct >= 75) {
    return {
      bar: COLORS.redBar,
      bg: COLORS.redBg,
      border: COLORS.redBorder,
      text: COLORS.redDark,
      label: "HIGH RISK",
    };
  }
  if (pct >= 40) {
    return {
      bar: COLORS.amberBar,
      bg: COLORS.amberBg,
      border: COLORS.amberBorder,
      text: COLORS.amberText,
      label: "MODERATE RISK",
    };
  }
  return {
    bar: COLORS.greenBar,
    bg: COLORS.greenBg,
    border: COLORS.greenBorder,
    text: COLORS.greenText,
    label: "LOW RISK",
  };
}

export function buildEnterprisePdfFilename(documentName: string, reportId: string): string {
  const withoutExt = documentName.replace(/\.[^/.]+$/, "");
  const cleanTitle =
    withoutExt
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "Contract-Document";

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  return `AMALDA-Legal-Risk-Memorandum_${cleanTitle}_${yyyy}-${mm}-${dd}_${reportId}.pdf`;
}

/**
 * Normalizes typography while preserving hyphens and spaces (prevents glued words like
 * "onesided", "thirdparty", or "Clause5").
 */
function cleanPdfText(text: string): string {
  return (text || "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/\u2022/g, "•")
    .replace(/\u00B7/g, "·")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF•]/g, "");
}

function stripInlineMd(text: string): string {
  return cleanPdfText(text)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

function stripTableCellMd(text: string): string {
  return cleanPdfText(text)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function getUniquePages(sources?: { page_number: number; snippet: string }[]): number[] {
  if (!sources || sources.length === 0) return [];
  return Array.from(
    new Set(sources.map((s) => Number(s.page_number)).filter((n) => !Number.isNaN(n)))
  ).sort((a, b) => a - b);
}

export async function buildAnalysisPdfBlob(params: BuildPdfParams): Promise<BuiltPdfResult> {
  const { jsPDF } = await import("jspdf");

  const {
    documentName,
    reportId,
    generatedAt,
    siteOrigin,
    siteHost,
    messages,
    counselProfile,
  } = params;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const FONT = await loadPlusJakartaSans(doc);

  const PAGE_W = doc.internal.pageSize.getWidth(); // 210
  const PAGE_H = doc.internal.pageSize.getHeight(); // 297
  const MARGIN_X = 16;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 178
  const TOP_Y = 16;
  const BOTTOM_LIMIT = PAGE_H - 20;

  let y = TOP_Y;

  const drawWatermark = () => {
    doc.saveGraphicsState();
    doc.setFont(FONT, "bold");
    doc.setFontSize(30);
    doc.setTextColor(...COLORS.watermark);
    doc.text("AMALDA LEGAL  ·  CONFIDENTIAL", PAGE_W / 2, PAGE_H / 2 + 10, {
      align: "center",
      angle: 32,
    });
    doc.restoreGraphicsState();
  };

  drawWatermark();

  const newPage = () => {
    doc.addPage();
    drawWatermark();
    y = TOP_Y;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > BOTTOM_LIMIT) {
      newPage();
    }
  };

  const drawWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    lineHeight: number,
    color: RGB = COLORS.slate900,
    style: "normal" | "bold" | "italic" = "normal"
  ) => {
    doc.setFont(FONT, style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(cleanPdfText(text), maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  /**
   * Renders true inline visual tracked changes:
   * - Deleted words: subtle red pill + red strikethrough line
   * - Inserted words: subtle green pill + emerald bold text + underline
   * - Equal words: clean dark slate text
   */
  const drawVisualInlineRedline = (
    originalText: string,
    safeAlternative: string,
    x: number,
    maxWidth: number
  ) => {
    const diff = computeWordDiff(cleanPdfText(originalText), cleanPdfText(safeAlternative));
    const fontSize = 8.4;
    const lineHeight = 5.1;

    let cursorX = x;
    const maxX = x + maxWidth;

    const advanceLine = () => {
      cursorX = x;
      y += lineHeight;
      ensureSpace(lineHeight + 2);
    };

    ensureSpace(lineHeight + 2);

    for (const part of diff.parts) {
      const tokens = part.value.split(/(\s+)/).filter((t) => t.length > 0);

      for (const token of tokens) {
        if (token.includes("\n")) {
          advanceLine();
          continue;
        }

        const isSpace = /^\s+$/.test(token);
        const style: "normal" | "bold" = part.type === "insert" ? "bold" : "normal";
        doc.setFont(FONT, style);
        doc.setFontSize(fontSize);

        if (isSpace) {
          const spaceW = doc.getTextWidth(" ");
          if (cursorX > x && cursorX + spaceW < maxX) {
            cursorX += spaceW;
          }
          continue;
        }

        const tokenW = doc.getTextWidth(token);
        const padX = part.type === "equal" ? 0 : 0.9;
        const drawW = tokenW + padX * 2;

        if (cursorX > x && cursorX + drawW > maxX) {
          advanceLine();
        }

        if (part.type === "delete") {
          doc.setFillColor(...COLORS.redBg);
          doc.rect(cursorX, y - 3.2, drawW, 4.1, "F");
          doc.setTextColor(...COLORS.redText);
          doc.text(token, cursorX + padX, y);
          // Strikethrough line
          doc.setDrawColor(...COLORS.redText);
          doc.setLineWidth(0.22);
          doc.line(cursorX + padX, y - 1.0, cursorX + padX + tokenW, y - 1.0);
        } else if (part.type === "insert") {
          doc.setFillColor(...COLORS.greenBg);
          doc.rect(cursorX, y - 3.2, drawW, 4.1, "F");
          doc.setTextColor(...COLORS.greenText);
          doc.text(token, cursorX + padX, y);
          // Subtle emerald underline
          doc.setDrawColor(...COLORS.greenAccent);
          doc.setLineWidth(0.28);
          doc.line(cursorX + padX, y + 0.65, cursorX + padX + tokenW, y + 0.65);
        } else {
          doc.setTextColor(...COLORS.slate900);
          doc.text(token, cursorX, y);
        }

        cursorX += drawW + (part.type === "equal" ? 0 : 0.5);
      }
    }

    y += lineHeight;
  };

  const drawRichMarkdown = (raw: string, x: number, maxWidth: number) => {
    // Keep <br> intact during line splitting so multi-line Markdown table cells stay intact
    const lines = cleanPdfText(raw).trim().split("\n");
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) {
        y += 2;
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        ensureSpace(4);
        doc.setDrawColor(...COLORS.border);
        doc.setLineWidth(0.25);
        doc.line(x, y, x + maxWidth, y);
        y += 4;
        i++;
        continue;
      }

      // Heading
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        y += 2;
        drawWrappedText(stripInlineMd(headingMatch[2]), x, maxWidth, 9.8, 4.8, COLORS.ink, "bold");
        y += 1.2;
        i++;
        continue;
      }

      // Markdown Table
      if (
        trimmed.includes("|") &&
        i + 1 < lines.length &&
        /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
      ) {
        const parseRow = (ln: string) =>
          ln
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => stripTableCellMd(c));

        const headers = parseRow(trimmed);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().includes("|")) {
          rows.push(parseRow(lines[i]));
          i++;
        }

        const colCount = Math.max(1, headers.length);
        // Give first column a tighter width on 2-column Clause/Explanation tables
        const colWidths =
          colCount === 2
            ? [maxWidth * 0.32, maxWidth * 0.68]
            : Array.from({ length: colCount }, () => maxWidth / colCount);

        const colX = (idx: number) =>
          x + colWidths.slice(0, idx).reduce((acc, w) => acc + w, 0);

        // Table Header
        doc.setFont(FONT, "bold");
        doc.setFontSize(7.8);
        const headerLines = headers.map(
          (h, idx) => doc.splitTextToSize(h, colWidths[idx] - 4) as string[]
        );
        const headerMaxLines = Math.max(1, ...headerLines.map((l) => l.length));
        const headerH = headerMaxLines * 3.8 + 4.5;

        ensureSpace(headerH + 8);
        doc.setFillColor(...COLORS.bgLight);
        doc.setDrawColor(...COLORS.border);
        doc.rect(x, y, maxWidth, headerH, "FD");
        doc.setTextColor(...COLORS.slate700);
        headers.forEach((_, idx) => {
          doc.text(headerLines[idx], colX(idx) + 2, y + 4.4);
          if (idx > 0) doc.line(colX(idx), y, colX(idx), y + headerH);
        });
        y += headerH;

        // Table Rows
        for (const row of rows) {
          doc.setFont(FONT, "normal");
          doc.setFontSize(8.2);
          const cellLines = headers.map(
            (_, idx) => doc.splitTextToSize(row[idx] || "", colWidths[idx] - 4) as string[]
          );
          const rowMaxLines = Math.max(1, ...cellLines.map((l) => l.length));
          const rowH = rowMaxLines * 4.0 + 4.5;

          ensureSpace(rowH + 2);
          doc.setFillColor(...COLORS.white);
          doc.setDrawColor(...COLORS.border);
          doc.rect(x, y, maxWidth, rowH, "FD");
          doc.setTextColor(...COLORS.slate900);
          cellLines.forEach((cLines, idx) => {
            doc.text(cLines, colX(idx) + 2, y + 4.4);
            if (idx > 0) doc.line(colX(idx), y, colX(idx), y + rowH);
          });
          y += rowH;
        }
        y += 3;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(stripInlineMd(lines[i].trim().replace(/^>\s?/, "")));
          i++;
        }
        const quoteText = quoteLines.join(" ");
        doc.setFont(FONT, "italic");
        doc.setFontSize(8.6);
        const wrapped = doc.splitTextToSize(quoteText, maxWidth - 8) as string[];
        const boxH = wrapped.length * 4.2 + 5;
        ensureSpace(boxH + 2);
        doc.setFillColor(...COLORS.bgLight);
        doc.rect(x, y, maxWidth, boxH, "F");
        doc.setFillColor(...COLORS.ink);
        doc.rect(x, y, 1.2, boxH, "F");
        doc.setTextColor(...COLORS.slate700);
        doc.text(wrapped, x + 4.5, y + 4.5);
        y += boxH + 2.5;
        continue;
      }

      // Bullet / Numbered list
      if (/^([-*•]|\d+\.)\s+/.test(trimmed)) {
        const isOrdered = /^\d+\.\s+/.test(trimmed);
        const marker = isOrdered ? trimmed.match(/^(\d+\.)\s+/)?.[1] || "-" : "•";
        const body = stripInlineMd(trimmed.replace(/^([-*•]|\d+\.)\s+/, ""));
        doc.setFont(FONT, "normal");
        doc.setFontSize(8.8);
        const wrapped = doc.splitTextToSize(body, maxWidth - 6.5) as string[];
        ensureSpace(wrapped.length * 4.3 + 1.5);
        doc.setTextColor(...COLORS.ink);
        doc.text(marker, x + 1, y);
        doc.setTextColor(...COLORS.slate900);
        for (const wLine of wrapped) {
          ensureSpace(4.5);
          doc.text(wLine, x + 6, y);
          y += 4.3;
        }
        y += 0.8;
        i++;
        continue;
      }

      // Code fence
      if (trimmed.startsWith("```")) {
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length && lines[i].trim().startsWith("```")) i++;
        for (const cl of codeLines) {
          const isDel = cl.startsWith("- ");
          const isAdd = cl.startsWith("+ ");
          const color = isDel ? COLORS.redDark : isAdd ? COLORS.greenText : COLORS.slate700;
          drawWrappedText(cl, x + 2, maxWidth - 4, 8.2, 4, color, "normal");
        }
        y += 2;
        continue;
      }

      // Paragraph
      drawWrappedText(stripInlineMd(trimmed), x, maxWidth, 8.8, 4.4, COLORS.slate900, "normal");
      y += 1.4;
      i++;
    }
  };

  // --- Computed Summary Data ---
  const cleanMessages = messages.filter((m) => m.content && m.content.trim().length > 0);
  const includeCitations = counselProfile?.includeCitations ?? true;
  const counselName = counselProfile?.fullName?.trim() || "Reviewing Counsel";
  const counselRole = [counselProfile?.jobTitle, counselProfile?.organization]
    .filter(Boolean)
    .join(" · ");
  const preparedBy = counselRole ? `${counselName} (${counselRole})` : counselName;

  const riskReports = cleanMessages.filter((m) => m.role === "assistant" && m.isRiskReport);
  const deepDives = cleanMessages.filter((m) => m.role === "assistant" && !m.isRiskReport);
  const primaryRisk = riskReports[0];
  const highestRisk = riskReports.reduce((max, m) => Math.max(max, m.risk_percentage || 0), 0);
  const overallTheme = getSeverityPalette(highestRisk);
  const activeJurisdiction =
    primaryRisk?.metadata_jurisdiction ||
    counselProfile?.defaultJurisdiction ||
    "Not specified";

  // --- 1. Classification Bar ---
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...COLORS.slate500);
  doc.text("PRIVILEGED & CONFIDENTIAL  ·  LEGAL REVIEW MEMORANDUM", MARGIN_X, y);
  doc.text(`REF: ${reportId}`, PAGE_W - MARGIN_X, y, { align: "right" });
  y += 3;
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
  y += 6;

  // --- 2. Brand Lockup (Original Scales of Justice Vector Logo) + Overall Risk Badge ---
  drawAmaldaLogo(doc, MARGIN_X, y - 1, 10);

  doc.setFont(FONT, "bold");
  doc.setFontSize(13);
  doc.setTextColor(...COLORS.ink);
  doc.text("AMALDA LEGAL", MARGIN_X + 13, y + 3.5);

  doc.setFont(FONT, "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.slate500);
  doc.text("Contract Risk & Redline Memorandum", MARGIN_X + 13, y + 8.1);

  const badgeLabel =
    riskReports.length > 0 ? `${overallTheme.label}  ·  ${highestRisk}%` : "LEGAL ANALYSIS";
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.8);
  const badgeW = doc.getTextWidth(badgeLabel) + 9;
  const badgeX = PAGE_W - MARGIN_X - badgeW;
  doc.setFillColor(...(riskReports.length > 0 ? overallTheme.bg : COLORS.bgLight));
  doc.setDrawColor(...(riskReports.length > 0 ? overallTheme.border : COLORS.border));
  doc.rect(badgeX, y, badgeW, 7.5, "FD");
  doc.setTextColor(...(riskReports.length > 0 ? overallTheme.text : COLORS.ink));
  doc.text(badgeLabel, badgeX + badgeW / 2, y + 5, { align: "center" });

  y += 12.8;
  doc.setDrawColor(...COLORS.ink);
  doc.setLineWidth(0.7);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
  y += 5;

  // --- 3. Executive Memo Metadata Block ---
  const memoRows: [string, string][] = [
    ["SUBJECT", cleanPdfText(documentName)],
    ["PREPARED BY", cleanPdfText(preparedBy)],
    ["JURISDICTION", cleanPdfText(activeJurisdiction)],
    ["DATE", cleanPdfText(generatedAt)],
  ];

  const memoBoxStartY = y;
  let memoInnerY = y + 5;
  doc.setFontSize(8.4);
  const measuredMemo: { key: string; lines: string[]; yPos: number }[] = [];
  for (const [k, v] of memoRows) {
    doc.setFont(FONT, "bold");
    const vLines = doc.splitTextToSize(v, CONTENT_W - 38) as string[];
    measuredMemo.push({ key: k, lines: vLines, yPos: memoInnerY });
    memoInnerY += Math.max(1, vLines.length) * 4.2 + 1.8;
  }
  const memoBoxH = memoInnerY - memoBoxStartY + 2;

  doc.setFillColor(...COLORS.bgLight);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.rect(MARGIN_X, memoBoxStartY, CONTENT_W, memoBoxH, "FD");
  doc.setFillColor(...COLORS.ink);
  doc.rect(MARGIN_X, memoBoxStartY, 1.4, memoBoxH, "F");

  for (const row of measuredMemo) {
    doc.setFont(FONT, "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.slate500);
    doc.text(row.key, MARGIN_X + 5, row.yPos);

    doc.setFont(FONT, "bold");
    doc.setFontSize(8.4);
    doc.setTextColor(...COLORS.ink);
    doc.text(row.lines, MARGIN_X + 34, row.yPos);
  }
  y = memoBoxStartY + memoBoxH + 5;

  // --- 4. 4-Column Executive KPI Strip ---
  const kpis = [
    { label: "PEAK RISK SCORE", value: riskReports.length > 0 ? `${highestRisk}%` : "N/A" },
    { label: "RISK AUDITS", value: String(riskReports.length) },
    { label: "DEEP-DIVE NOTES", value: String(deepDives.length) },
    { label: "FRAMEWORK", value: cleanPdfText(counselProfile?.defaultJurisdiction || "India") },
  ];
  const tileGap = 3;
  const tileW = (CONTENT_W - tileGap * 3) / 4;
  const tileH = 15;

  kpis.forEach((kpi, idx) => {
    const tx = MARGIN_X + idx * (tileW + tileGap);
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);
    doc.rect(tx, y, tileW, tileH, "FD");

    doc.setFont(FONT, "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(...COLORS.slate500);
    doc.text(kpi.label, tx + 3.5, y + 5.2);

    doc.setFont(FONT, "bold");
    doc.setFontSize(idx === 3 ? 9.2 : 11.5);
    doc.setTextColor(...COLORS.ink);
    const valLines = doc.splitTextToSize(kpi.value, tileW - 7) as string[];
    doc.text(valLines[0] || "", tx + 3.5, y + 11.5);
  });
  y += tileH + 8;

  // --- 5. Analysis Entries ---
  let entryNumber = 0;

  for (const msg of cleanMessages) {
    if (msg.role === "user") {
      entryNumber += 1;
      const displayPrompt = msg.content.startsWith("Perform a targeted legal risk audit")
        ? "Full Contract Risk Audit"
        : msg.content;

      ensureSpace(18);
      const idxLabel = String(entryNumber).padStart(2, "0");
      doc.setFillColor(...COLORS.ink);
      doc.rect(MARGIN_X, y, 7.5, 5.2, "F");
      doc.setFont(FONT, "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(...COLORS.white);
      doc.text(idxLabel, MARGIN_X + 3.75, y + 3.7, { align: "center" });

      doc.setTextColor(...COLORS.slate500);
      doc.text("REVIEW PROMPT", MARGIN_X + 10, y + 3.7);
      y += 7;

      doc.setFont(FONT, "bold");
      doc.setFontSize(9);
      const pLines = doc.splitTextToSize(cleanPdfText(displayPrompt), CONTENT_W - 8) as string[];
      const pBoxH = pLines.length * 4.4 + 6;
      ensureSpace(pBoxH + 2);
      doc.setFillColor(...COLORS.bgLight);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, pBoxH, "FD");
      doc.setTextColor(...COLORS.ink);
      doc.text(pLines, MARGIN_X + 4, y + 5);
      y += pBoxH + 5;
      continue;
    }

    const pages = includeCitations ? getUniquePages(msg.sources) : [];

    if (msg.isRiskReport && (msg.xai_analysis || msg.original_text || msg.safe_alternative)) {
      const riskPct = msg.risk_percentage ?? 50;
      const theme = getSeverityPalette(riskPct);

      // Card Header
      ensureSpace(34);
      doc.setFillColor(...COLORS.bgLight);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, 9, "FD");
      doc.setFont(FONT, "bold");
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.ink);
      doc.text("RISK ASSESSMENT", MARGIN_X + 4, y + 5.8);

      const pillText = `${cleanPdfText(msg.risk_level || "ASSESSED").toUpperCase()} RISK  ·  ${riskPct}%`;
      doc.setFontSize(7.2);
      const pillW = doc.getTextWidth(pillText) + 7;
      const pillX = MARGIN_X + CONTENT_W - pillW - 3;
      doc.setFillColor(...theme.bg);
      doc.setDrawColor(...theme.border);
      doc.rect(pillX, y + 1.6, pillW, 5.8, "FD");
      doc.setTextColor(...theme.text);
      doc.text(pillText, pillX + pillW / 2, y + 5.4, { align: "center" });
      y += 9;

      // 3-Column Metadata Strip
      const metaCols = [
        { label: "PARTIES", val: cleanPdfText(msg.metadata_parties || "Not specified") },
        {
          label: "JURISDICTION",
          val: cleanPdfText(
            msg.metadata_jurisdiction || counselProfile?.defaultJurisdiction || "Not specified"
          ),
        },
        { label: "GOVERNING LAW", val: cleanPdfText(msg.metadata_governing_law || "Not specified") },
      ];
      const metaColW = CONTENT_W / 3;
      doc.setFont(FONT, "bold");
      doc.setFontSize(8);
      const metaWrapped = metaCols.map((m) => doc.splitTextToSize(m.val, metaColW - 6) as string[]);
      const metaH = Math.max(1, ...metaWrapped.map((l) => l.length)) * 3.9 + 8;

      ensureSpace(metaH + 2);
      doc.setFillColor(...COLORS.white);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, metaH, "FD");
      metaCols.forEach((m, idx) => {
        const cx = MARGIN_X + idx * metaColW;
        if (idx > 0) doc.line(cx, y, cx, y + metaH);
        doc.setFont(FONT, "bold");
        doc.setFontSize(6.6);
        doc.setTextColor(...COLORS.slate500);
        doc.text(m.label, cx + 3.5, y + 4.5);
        doc.setFont(FONT, "bold");
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.ink);
        doc.text(metaWrapped[idx], cx + 3.5, y + 8.8);
      });
      y += metaH;

      // Metrics Strip
      const metricsH = 16;
      ensureSpace(metricsH + 2);
      doc.setFillColor(250, 251, 252);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, metricsH, "FD");
      const m1W = CONTENT_W * 0.5;
      const m2W = CONTENT_W * 0.25;
      doc.line(MARGIN_X + m1W, y, MARGIN_X + m1W, y + metricsH);
      doc.line(MARGIN_X + m1W + m2W, y, MARGIN_X + m1W + m2W, y + metricsH);

      doc.setFont(FONT, "bold");
      doc.setFontSize(6.6);
      doc.setTextColor(...COLORS.slate500);
      doc.text("OVERALL RISK SCORE", MARGIN_X + 3.5, y + 4.8);
      doc.setFontSize(10.8);
      doc.setTextColor(...COLORS.ink);
      doc.text(`${riskPct}%`, MARGIN_X + m1W - 3.5, y + 6.5, { align: "right" });
      doc.setFillColor(...COLORS.border);
      doc.rect(MARGIN_X + 3.5, y + 9.5, m1W - 7, 2.5, "F");
      doc.setFillColor(...theme.bar);
      doc.rect(
        MARGIN_X + 3.5,
        y + 9.5,
        ((m1W - 7) * Math.min(100, Math.max(0, riskPct))) / 100,
        2.5,
        "F"
      );

      doc.setFontSize(6.6);
      doc.setTextColor(...COLORS.slate500);
      doc.text("CONFIDENCE", MARGIN_X + m1W + 3.5, y + 4.8);
      doc.setFontSize(11);
      doc.setTextColor(...COLORS.ink);
      doc.text(`${msg.confidence_score ?? 0}%`, MARGIN_X + m1W + 3.5, y + 11.8);

      doc.setFontSize(6.6);
      doc.setTextColor(...COLORS.slate500);
      doc.text("LIKELIHOOD / IMPACT", MARGIN_X + m1W + m2W + 3.5, y + 4.8);
      doc.setFontSize(8.6);
      doc.setTextColor(...COLORS.ink);
      doc.text(
        `${cleanPdfText(msg.likelihood || "Medium")} / ${cleanPdfText(msg.impact || "Medium")}`,
        MARGIN_X + m1W + m2W + 3.5,
        y + 11.2
      );
      y += metricsH + 4;

      // Why This Is a Risk
      ensureSpace(14);
      doc.setFillColor(...COLORS.bgLight);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, 7, "FD");
      doc.setFont(FONT, "bold");
      doc.setFontSize(7.4);
      doc.setTextColor(...COLORS.slate700);
      doc.text("WHY THIS IS A RISK", MARGIN_X + 3.5, y + 4.7);
      y += 10.5;
      drawRichMarkdown(msg.xai_analysis || msg.content, MARGIN_X + 2, CONTENT_W - 4);
      y += 2;

      // Visual Tracked-Changes Redline Comparison
      if (msg.original_text?.trim() && msg.safe_alternative?.trim()) {
        const diffStats = computeWordDiff(
          cleanPdfText(msg.original_text),
          cleanPdfText(msg.safe_alternative)
        );
        ensureSpace(16);
        doc.setFillColor(...COLORS.bgLight);
        doc.setDrawColor(...COLORS.border);
        doc.rect(MARGIN_X, y, CONTENT_W, 7, "FD");
        doc.setFont(FONT, "bold");
        doc.setFontSize(7.4);
        doc.setTextColor(...COLORS.slate700);
        doc.text("REDLINE COMPARISON (TRACKED CHANGES)", MARGIN_X + 3.5, y + 4.7);

        const insStat = `+${diffStats.addedWords} words`;
        const delStat = `-${diffStats.removedWords} words`;
        doc.setFontSize(7);
        const insW = doc.getTextWidth(insStat);
        doc.setTextColor(...COLORS.greenText);
        doc.text(insStat, PAGE_W - MARGIN_X - 3.5, y + 4.7, { align: "right" });
        doc.setTextColor(...COLORS.redText);
        doc.text(delStat, PAGE_W - MARGIN_X - 3.5 - insW - 4, y + 4.7, { align: "right" });
        y += 11;

        drawVisualInlineRedline(msg.original_text, msg.safe_alternative, MARGIN_X + 2, CONTENT_W - 4);
        y += 3;
      }

      // Side-by-Side Clauses
      if (msg.original_text || msg.safe_alternative) {
        const halfW = (CONTENT_W - 3) / 2;
        doc.setFont(FONT, "normal");
        doc.setFontSize(8.2);
        const origLines = msg.original_text
          ? (doc.splitTextToSize(`"${cleanPdfText(msg.original_text)}"`, halfW - 6) as string[])
          : [];
        const safeLines = msg.safe_alternative
          ? (doc.splitTextToSize(stripInlineMd(msg.safe_alternative), halfW - 6) as string[])
          : [];

        const maxLines = Math.max(origLines.length, safeLines.length, 1);
        const boxH = maxLines * 4 + 11;

        if (y + boxH <= BOTTOM_LIMIT) {
          doc.setFillColor(...COLORS.redBg);
          doc.setDrawColor(...COLORS.redBorder);
          doc.rect(MARGIN_X, y, halfW, boxH, "FD");
          doc.setFont(FONT, "bold");
          doc.setFontSize(7);
          doc.setTextColor(...COLORS.redDark);
          doc.text("ORIGINAL FLAGGED CLAUSE", MARGIN_X + 3, y + 5);
          doc.setFont(FONT, "italic");
          doc.setFontSize(8.2);
          doc.text(origLines, MARGIN_X + 3, y + 9.5);

          const rightX = MARGIN_X + halfW + 3;
          doc.setFillColor(...COLORS.greenBg);
          doc.setDrawColor(...COLORS.greenBorder);
          doc.rect(rightX, y, halfW, boxH, "FD");
          doc.setFont(FONT, "bold");
          doc.setFontSize(7);
          doc.setTextColor(...COLORS.greenText);
          doc.text("CLEAN RECOMMENDED CLAUSE", rightX + 3, y + 5);
          doc.setFont(FONT, "normal");
          doc.setFontSize(8.2);
          doc.text(safeLines, rightX + 3, y + 9.5);

          y += boxH + 4;
        } else {
          if (msg.original_text) {
            ensureSpace(12);
            doc.setFont(FONT, "bold");
            doc.setFontSize(7.4);
            doc.setTextColor(...COLORS.redDark);
            doc.text("ORIGINAL FLAGGED CLAUSE", MARGIN_X + 2, y);
            y += 4.5;
            drawWrappedText(
              `"${msg.original_text}"`,
              MARGIN_X + 2,
              CONTENT_W - 4,
              8.4,
              4.2,
              COLORS.redDark,
              "italic"
            );
            y += 3;
          }
          if (msg.safe_alternative) {
            ensureSpace(12);
            doc.setFont(FONT, "bold");
            doc.setFontSize(7.4);
            doc.setTextColor(...COLORS.greenText);
            doc.text("CLEAN RECOMMENDED CLAUSE", MARGIN_X + 2, y);
            y += 4.5;
            drawWrappedText(
              stripInlineMd(msg.safe_alternative),
              MARGIN_X + 2,
              CONTENT_W - 4,
              8.4,
              4.2,
              COLORS.greenText,
              "normal"
            );
            y += 3;
          }
        }
      }

      // Recommended Action Plan
      if (msg.strategic_action_plan) {
        ensureSpace(14);
        doc.setFillColor(...COLORS.bgLight);
        doc.setDrawColor(...COLORS.border);
        doc.rect(MARGIN_X, y, CONTENT_W, 7, "FD");
        doc.setFont(FONT, "bold");
        doc.setFontSize(7.4);
        doc.setTextColor(...COLORS.slate700);
        doc.text("RECOMMENDED ACTION PLAN", MARGIN_X + 3.5, y + 4.7);
        y += 10.5;
        drawRichMarkdown(msg.strategic_action_plan, MARGIN_X + 2, CONTENT_W - 4);
        y += 2;
      }
    } else {
      // Deep-Dive Analysis Card
      ensureSpace(18);
      doc.setFillColor(...COLORS.bgLight);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, 8.5, "FD");
      doc.setFont(FONT, "bold");
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.ink);
      doc.text("DETAILED LEGAL ANALYSIS", MARGIN_X + 4, y + 5.6);

      doc.setFontSize(6.8);
      doc.setTextColor(...COLORS.slate500);
      doc.text("GROUNDED", PAGE_W - MARGIN_X - 4, y + 5.6, { align: "right" });
      y += 12;

      drawRichMarkdown(msg.content, MARGIN_X + 2, CONTENT_W - 4);
      y += 2;
    }

    // Citations Bar
    if (pages.length > 0) {
      ensureSpace(9);
      doc.setFillColor(...COLORS.bgLight);
      doc.setDrawColor(...COLORS.border);
      doc.rect(MARGIN_X, y, CONTENT_W, 7.5, "FD");
      doc.setFont(FONT, "bold");
      doc.setFontSize(6.8);
      doc.setTextColor(...COLORS.slate500);
      doc.text("REFERENCED PAGES:", MARGIN_X + 3.5, y + 4.8);
      doc.setTextColor(...COLORS.ink);
      doc.text(pages.map((p) => `Page ${p}`).join("  ·  "), MARGIN_X + 36, y + 4.8);
      y += 11.5;
    } else {
      y += 4;
    }
  }

  // --- 6. Legal Notice Block ---
  ensureSpace(18);
  y += 2;
  doc.setDrawColor(...COLORS.ink);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
  y += 4.5;
  drawWrappedText(
    "Notice: This memorandum was generated using AMALDA Legal automated contract review. It is intended to assist legal review and does not constitute formal legal advice. Qualified legal counsel should verify all findings and revisions prior to execution.",
    MARGIN_X,
    CONTENT_W,
    7.6,
    3.8,
    COLORS.slate500,
    "normal"
  );

  // --- 7. Subtle Enterprise Footer + Clickable Live Link + Copyright on Every Page ---
  const totalPages = doc.getNumberOfPages();
  const year = new Date().getFullYear();
  const liveUrl = siteOrigin || "[https://amaldalegal.pages.dev](https://amaldalegal.pages.dev)";
  const displayHost = siteHost || "amaldalegal.pages.dev";

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = PAGE_H - 10;

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, footerY - 4, PAGE_W - MARGIN_X, footerY - 4);

    doc.setFont(FONT, "normal");
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.slate400);
    const leftPrefix = `© ${year} AMALDA Legal. All rights reserved.  ·  Generated via `;
    doc.text(leftPrefix, MARGIN_X, footerY);

    const prefixWidth = doc.getTextWidth(leftPrefix);
    doc.setFont(FONT, "bold");
    doc.setTextColor(...COLORS.slate700);
    doc.textWithLink(displayHost, MARGIN_X + prefixWidth, footerY, { url: liveUrl });

    doc.setFont(FONT, "normal");
    doc.setTextColor(...COLORS.slate400);
    doc.text(`${reportId}  ·  Page ${p} of ${totalPages}`, PAGE_W - MARGIN_X, footerY, {
      align: "right",
    });
  }

  const pdfFilename = buildEnterprisePdfFilename(documentName, reportId);
  const pdfBlob = doc.output("blob");
  const pdfBlobUrl = URL.createObjectURL(pdfBlob);

  return { pdfBlob, pdfBlobUrl, pdfFilename };
}
