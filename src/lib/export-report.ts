import { computeWordDiff } from "@/lib/word-diff";

export interface ExportableMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { page_number: number; snippet: string }[];
  isRiskReport?: boolean;
  risk_level?: string;
  risk_percentage?: number;
  confidence_score?: number;
  exposure_type?: string;
  impact?: string;
  likelihood?: string;
  metadata_parties?: string;
  metadata_jurisdiction?: string;
  metadata_governing_law?: string;
  original_text?: string;
  xai_analysis?: string;
  safe_alternative?: string;
  strategic_action_plan?: string;
}

export interface CounselExportProfile {
  fullName?: string;
  jobTitle?: string;
  organization?: string;
  defaultJurisdiction?: string;
  riskSensitivity?: string;
  includeCitations?: boolean;
}

interface ExportReportParams {
  documentName: string;
  threadId?: string | null;
  messages: ExportableMessage[];
  counselProfile?: CounselExportProfile;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripMarkdownSyntax(text: string): string {
  return text.replace(/[*_`~]/g, "").trim();
}

function formatInlineHtml(text: string): string {
  const withBrMarkers = text.replace(/<br\s*\/?>/gi, "\n");
  return escapeHtml(withBrMarkers)
    .replace(/~~([^~]+)~~/g, '<del class="md-del">$1</del>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    .replace(/\n/g, "<br />");
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function formatRichText(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").trim().split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block (with diff redline highlighting)
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i++;
      }

      if (lang === "diff") {
        const diffHtml = codeLines
          .map((cl) => {
            const cls = cl.startsWith("- ")
              ? "md-diff-line md-diff-del"
              : cl.startsWith("+ ")
              ? "md-diff-line md-diff-add"
              : "md-diff-line md-diff-hdr";
            return `<div class="${cls}">${escapeHtml(cl)}</div>`;
          })
          .join("");
        out.push(`<div class="md-code-block">${diffHtml}</div>`);
      } else {
        out.push(
          `<pre class="md-code-block md-pre"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`
        );
      }
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push('<hr class="md-hr" />');
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      out.push(`<h4 class="md-h">${formatInlineHtml(headingMatch[2])}</h4>`);
      i++;
      continue;
    }

    // Markdown Table (auto-stacks into labeled cards on mobile/tablet <= 768px)
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const headers = parseTableCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }

      const thead = headers.map((h) => `<th>${formatInlineHtml(h)}</th>`).join("");
      const tbody = rows
        .map(
          (row) =>
            `<tr>${headers
              .map((h, idx) => {
                const label = escapeHtml(stripMarkdownSyntax(h));
                return `<td data-label="${label}">${formatInlineHtml(row[idx] || "")}</td>`;
              })
              .join("")}</tr>`
        )
        .join("");

      out.push(
        `<div class="md-table-wrap"><table class="md-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(
        `<blockquote class="md-quote">${formatInlineHtml(quoteLines.join("\n"))}</blockquote>`
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^[-*•]\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ul class="md-list">${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const startNum = parseInt(trimmed.match(/^(\d+)\.\s+/)?.[1] || "1", 10);
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ol class="md-list" start="${startNum}">${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(
        lines[i].trim().includes("|") &&
        i + 1 < lines.length &&
        /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
      )
    ) {
      para.push(lines[i]);
      i++;
    }
    out.push(`<p class="md-p">${formatInlineHtml(para.join("\n"))}</p>`);
  }

  return out.join("");
}

function renderInlineRedlineHtml(originalText: string, safeAlternative: string): string {
  const diff = computeWordDiff(originalText, safeAlternative);
  const inlineBody = diff.parts
    .map((part) => {
      if (part.type === "delete") {
        return `<del class="inline-redline-del">${escapeHtml(part.value)}</del>`;
      }
      if (part.type === "insert") {
        return `<ins class="inline-redline-ins">${escapeHtml(part.value)}</ins>`;
      }
      return escapeHtml(part.value);
    })
    .join("");

  return `
    <div class="sub-block">
      <div class="sub-header sub-header-flex">
        <span>Redline Comparison (Tracked Changes)</span>
        <span class="redline-stats">
          <span class="stat-del">-${diff.removedWords} words</span>
          <span class="stat-ins">+${diff.addedWords} words</span>
        </span>
      </div>
      <div class="inline-redline-body">${inlineBody}</div>
    </div>
  `;
}

function getUniquePages(sources?: { page_number: number; snippet: string }[]): number[] {
  if (!sources || sources.length === 0) return [];
  return Array.from(
    new Set(sources.map((s) => Number(s.page_number)).filter((n) => !Number.isNaN(n)))
  ).sort((a, b) => a - b);
}

function getSeverityTheme(pct: number) {
  if (pct >= 75) {
    return { bar: "#B91C1C", bg: "#FEF2F2", border: "#FECACA", text: "#991B1B", label: "HIGH RISK" };
  }
  if (pct >= 40) {
    return { bar: "#B45309", bg: "#FFFBEB", border: "#FDE68A", text: "#92400E", label: "MODERATE RISK" };
  }
  return { bar: "#15803D", bg: "#F0FDF4", border: "#BBF7D0", text: "#166534", label: "LOW RISK" };
}

export function exportAnalysisReport({
  documentName,
  threadId,
  messages,
  counselProfile,
}: ExportReportParams): void {
  const cleanMessages = messages.filter((m) => m.content && m.content.trim().length > 0);
  if (cleanMessages.length === 0) return;

  const siteOrigin = typeof window !== "undefined" ? window.location.origin : "";
  const siteHost = typeof window !== "undefined" ? window.location.host : "AMALDA Legal";

  const includeCitations = counselProfile?.includeCitations ?? true;
  const counselName = counselProfile?.fullName?.trim() || "Reviewing Counsel";
  const counselRole = [counselProfile?.jobTitle, counselProfile?.organization]
    .filter(Boolean)
    .join(" · ");
  const preparedBy = counselRole ? `${counselName} (${counselRole})` : counselName;

  const generatedAt = new Date().toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  const reportId = `AMD-${(threadId || crypto.randomUUID())
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 8)
    .toUpperCase()}`;
  const safeFileBase = documentName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
  const downloadFilename = `AMALDA-Legal-Memo-${safeFileBase}-${reportId}.html`;

  const riskReports = cleanMessages.filter((m) => m.role === "assistant" && m.isRiskReport);
  const deepDives = cleanMessages.filter((m) => m.role === "assistant" && !m.isRiskReport);
  const primaryRisk = riskReports[0];
  const highestRisk = riskReports.reduce((max, m) => Math.max(max, m.risk_percentage || 0), 0);
  const overallTheme = getSeverityTheme(highestRisk);

  const activeJurisdiction =
    primaryRisk?.metadata_jurisdiction ||
    counselProfile?.defaultJurisdiction ||
    "Not specified";

  let entryNumber = 0;

  const historyHtml = cleanMessages
    .map((msg) => {
      if (msg.role === "user") {
        entryNumber += 1;
        const displayPrompt = msg.content.startsWith("Perform a targeted legal risk audit")
          ? "Full Contract Risk Audit"
          : msg.content;
        return `
          <div class="entry-divider">
            <span class="entry-index">${String(entryNumber).padStart(2, "0")}</span>
            <span class="entry-type">Review Prompt</span>
          </div>
          <div class="user-prompt">
            <div class="user-prompt-text">${escapeHtml(displayPrompt)}</div>
          </div>
        `;
      }

      const pages = includeCitations ? getUniquePages(msg.sources) : [];
      const citationsHtml =
        pages.length > 0
          ? `
            <div class="citations-bar">
              <span class="citations-label">Referenced Pages</span>
              <div class="citations-list">
                ${pages.map((p) => `<span class="citation-pill">Page ${p}</span>`).join("")}
              </div>
            </div>
          `
          : "";

      if (msg.isRiskReport && (msg.xai_analysis || msg.original_text || msg.safe_alternative)) {
        const riskPct = msg.risk_percentage ?? 50;
        const theme = getSeverityTheme(riskPct);
        const hasBothClauses = Boolean(msg.original_text?.trim() && msg.safe_alternative?.trim());

        return `
          <section class="card avoid-break">
            <div class="card-header">
              <div class="card-title">Risk Assessment</div>
              <div class="badge" style="background:${theme.bg};border-color:${theme.border};color:${theme.text};">
                ${escapeHtml(msg.risk_level || "Assessed")} Risk &middot; ${riskPct}%
              </div>
            </div>

            <div class="meta-strip">
              <div class="meta-item">
                <span class="meta-label">Parties</span>
                <span class="meta-value">${escapeHtml(msg.metadata_parties || "Not specified")}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Jurisdiction</span>
                <span class="meta-value">${escapeHtml(
                  msg.metadata_jurisdiction || counselProfile?.defaultJurisdiction || "Not specified"
                )}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Governing Law</span>
                <span class="meta-value">${escapeHtml(msg.metadata_governing_law || "Not specified")}</span>
              </div>
            </div>

            <div class="metrics-grid">
              <div class="metric-box">
                <div class="metric-top">
                  <span class="metric-label">Overall Risk Score</span>
                  <span class="metric-score">${riskPct}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${riskPct}%;background:${theme.bar};"></div>
                </div>
              </div>
              <div class="metric-box">
                <span class="metric-label">Confidence</span>
                <span class="metric-val-lg">${msg.confidence_score ?? 0}%</span>
              </div>
              <div class="metric-box">
                <span class="metric-label">Likelihood &amp; Impact</span>
                <span class="metric-val-sm">${escapeHtml(msg.likelihood || "Medium")} / ${escapeHtml(
          msg.impact || "Medium"
        )}</span>
              </div>
            </div>

            <div class="sub-block">
              <div class="sub-header">Why This Is a Risk</div>
              <div class="sub-body">${formatRichText(msg.xai_analysis || msg.content)}</div>
            </div>

            ${hasBothClauses ? renderInlineRedlineHtml(msg.original_text!, msg.safe_alternative!) : ""}

            ${
              msg.original_text || msg.safe_alternative
                ? `
                  <div class="redline-grid">
                    ${
                      msg.original_text
                        ? `
                          <div class="redline-col redline-orig">
                            <div class="redline-title red">Original Flagged Clause</div>
                            <div class="redline-quote">&ldquo;${escapeHtml(msg.original_text)}&rdquo;</div>
                          </div>
                        `
                        : ""
                    }
                    ${
                      msg.safe_alternative
                        ? `
                          <div class="redline-col redline-safe">
                            <div class="redline-title green">Clean Recommended Clause</div>
                            <div class="redline-text">${formatRichText(msg.safe_alternative)}</div>
                          </div>
                        `
                        : ""
                    }
                  </div>
                `
                : ""
            }

            ${
              msg.strategic_action_plan
                ? `
                  <div class="sub-block">
                    <div class="sub-header">Recommended Action Plan</div>
                    <div class="sub-body">${formatRichText(msg.strategic_action_plan)}</div>
                  </div>
                `
                : ""
            }

            ${citationsHtml}
          </section>
        `;
      }

      return `
        <section class="card">
          <div class="card-header">
            <div class="card-title">Detailed Legal Analysis</div>
            <div class="badge neutral">Grounded</div>
          </div>
          <div class="sub-body">${formatRichText(msg.content)}</div>
          ${citationsHtml}
        </section>
      `;
    })
    .join("");

  const originLinkHtml = siteOrigin
    ? `<a href="${escapeHtml(siteOrigin)}" target="_blank" rel="noopener noreferrer" class="footer-link">${escapeHtml(
        siteHost
      )}</a>`
    : escapeHtml(siteHost);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>AMALDA Legal Memo — ${escapeHtml(documentName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 16mm 14mm 18mm 14mm; }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow-x: clip;
      background: #F1F5F9;
      color: #0B0F19;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: 100%;
    }

    .page-shell {
      position: relative;
      width: 100%;
      max-width: 100%;
      min-height: 100dvh;
      overflow-x: clip;
    }

    .watermark {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      contain: layout paint;
    }
    .watermark-inner {
      transform: rotate(-30deg);
      font-size: clamp(20px, 5.5vw, 54px);
      font-weight: 800;
      letter-spacing: 0.24em;
      color: rgba(11, 15, 25, 0.03);
      white-space: nowrap;
      text-transform: uppercase;
      user-select: none;
      border-top: 1px solid rgba(11, 15, 25, 0.035);
      border-bottom: 1px solid rgba(11, 15, 25, 0.035);
      padding: 10px 20px;
    }

    .action-bar {
      position: sticky;
      top: 0;
      z-index: 50;
      width: 100%;
      background: #0B0F19;
      color: #FFFFFF;
      padding: 10px clamp(12px, 3vw, 28px);
      padding-top: max(10px, env(safe-area-inset-top));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .action-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      min-width: 0;
      white-space: nowrap;
    }
    .action-subtitle {
      font-weight: 500;
      opacity: 0.78;
      letter-spacing: 0.02em;
      text-transform: none;
    }
    .action-dot {
      width: 4px;
      height: 4px;
      background: #94A3B8;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .action-buttons {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .btn {
      appearance: none;
      border: 1px solid rgba(255,255,255,0.22);
      background: transparent;
      color: #F8FAFC;
      padding: 7px 12px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: background 0.15s ease;
      white-space: nowrap;
    }
    .btn:hover { background: rgba(255,255,255,0.1); }
    .btn-primary { background: #FFFFFF; color: #0B0F19; border-color: #FFFFFF; }
    .btn-primary:hover { background: #E2E8F0; }

    .sheet {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 900px;
      margin: 28px auto 48px auto;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      padding: clamp(20px, 4.5vw, 48px);
      padding-bottom: max(28px, env(safe-area-inset-bottom));
      box-shadow: 0 20px 50px rgba(11, 15, 25, 0.05);
      min-width: 0;
    }

    .classification-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #64748B;
      padding-bottom: 12px;
      margin-bottom: 18px;
      border-bottom: 1px solid #E2E8F0;
    }

    .dossier-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2px solid #0B0F19;
      padding-bottom: 18px;
      margin-bottom: 20px;
    }
    .brand-lockup { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .brand-mark { width: 38px; height: 38px; background: #0B0F19; color: #FFFFFF; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .brand-name { font-size: 15px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #0B0F19; }
    .brand-sub { font-size: 11.5px; font-weight: 500; color: #64748B; margin-top: 2px; }
    .memo-badge {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 6px 12px;
      border: 1px solid;
      white-space: nowrap;
    }

    /* Executive Legal Memo Block */
    .memo-grid {
      display: grid;
      grid-template-columns: 120px minmax(0, 1fr);
      gap: 8px 16px;
      padding: 16px 18px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-left: 3px solid #0B0F19;
      margin-bottom: 20px;
      font-size: 12.5px;
    }
    .memo-key {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #64748B;
      padding-top: 2px;
    }
    .memo-val {
      font-weight: 600;
      color: #0B0F19;
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    .summary-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 28px; }
    .summary-tile { border: 1px solid #E2E8F0; padding: 12px 14px; background: #FFFFFF; min-width: 0; }
    .summary-tile-label { font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #64748B; display: block; margin-bottom: 4px; }
    .summary-tile-val { font-size: 17px; font-weight: 700; color: #0B0F19; overflow-wrap: anywhere; }

    .entry-divider { display: flex; align-items: center; gap: 10px; margin: 28px 0 10px 0; }
    .entry-index { font-size: 10px; font-weight: 800; letter-spacing: 0.12em; color: #FFFFFF; background: #0B0F19; padding: 2px 7px; flex-shrink: 0; }
    .entry-type { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748B; }
    .user-prompt { background: #F8FAFC; border: 1px solid #E2E8F0; padding: 13px 16px; margin-bottom: 14px; min-width: 0; }
    .user-prompt-text { font-size: 13.5px; font-weight: 600; color: #0B0F19; overflow-wrap: anywhere; }

    .card { border: 1px solid #E2E8F0; background: #FFFFFF; margin-bottom: 20px; width: 100%; max-width: 100%; min-width: 0; overflow: hidden; }
    .card-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 18px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; }
    .card-title { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #0B0F19; }
    .badge { font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; padding: 4px 10px; border: 1px solid #E2E8F0; white-space: nowrap; }
    .badge.neutral { background: #FFFFFF; color: #0B0F19; border-color: #CBD5E1; }

    .meta-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 1px solid #E2E8F0; background: #FFFFFF; }
    .meta-item { padding: 12px 16px; border-right: 1px solid #F1F5F9; min-width: 0; }
    .meta-item:last-child { border-right: none; }
    .meta-label { display: block; font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #64748B; margin-bottom: 3px; }
    .meta-value { font-size: 12.5px; font-weight: 600; color: #0B0F19; overflow-wrap: anywhere; }

    .metrics-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr); border-bottom: 1px solid #E2E8F0; background: #FAFBFC; }
    .metric-box { padding: 14px 16px; border-right: 1px solid #F1F5F9; min-width: 0; }
    .metric-box:last-child { border-right: none; }
    .metric-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 8px; }
    .metric-label { display: block; font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #64748B; margin-bottom: 4px; }
    .metric-score, .metric-val-lg { font-size: 20px; font-weight: 800; color: #0B0F19; }
    .metric-val-sm { font-size: 13.5px; font-weight: 700; color: #0B0F19; }
    .progress-track { width: 100%; height: 6px; background: #E2E8F0; overflow: hidden; }
    .progress-fill { height: 100%; }

    .sub-block { border-top: 1px solid #F1F5F9; min-width: 0; }
    .sub-header { padding: 10px 18px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #334155; background: #F8FAFC; border-bottom: 1px solid #F1F5F9; }
    .sub-header-flex { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .sub-body { padding: 16px 18px; font-size: 13.5px; color: #1E293B; overflow-wrap: anywhere; word-break: break-word; min-width: 0; }

    /* Inline Redline Tracked Changes */
    .redline-stats { display: inline-flex; gap: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; text-transform: none; letter-spacing: 0; }
    .stat-del { color: #B91C1C; }
    .stat-ins { color: #047857; }
    .inline-redline-body {
      padding: 16px 18px;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 13.5px;
      line-height: 1.85;
      color: #1E293B;
      background: #FFFFFF;
      overflow-wrap: anywhere;
    }
    .inline-redline-del {
      background: #FEF2F2;
      color: #B91C1C;
      text-decoration: line-through;
      padding: 1px 4px;
      margin: 0 2px;
      border-radius: 2px;
    }
    .inline-redline-ins {
      background: #ECFDF5;
      color: #065F46;
      text-decoration: none;
      border-bottom: 1.5px solid #10B981;
      padding: 1px 4px;
      margin: 0 2px;
      border-radius: 2px;
      font-weight: 600;
    }

    .md-p { margin: 0 0 11px 0; }
    .md-p:last-child { margin-bottom: 0; }
    .md-h { margin: 16px 0 6px 0; font-size: 14px; font-weight: 700; color: #0B0F19; }
    .md-hr { border: none; border-top: 1px solid #E2E8F0; margin: 16px 0; }
    .md-quote { margin: 12px 0; padding: 12px 14px; background: #F8FAFC; border-left: 3px solid #0B0F19; font-family: Georgia, "Times New Roman", serif; font-size: 13px; color: #334155; overflow-wrap: anywhere; }
    .md-list { margin: 8px 0 14px 0; padding-left: 20px; }
    .md-list li { margin-bottom: 6px; }
    .md-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 14px 0; border: 1px solid #E2E8F0; }
    .md-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    .md-table th { background: #F8FAFC; text-align: left; padding: 9px 12px; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #334155; border-bottom: 1px solid #E2E8F0; border-right: 1px solid #F1F5F9; }
    .md-table td { padding: 9px 12px; vertical-align: top; border-bottom: 1px solid #F1F5F9; border-right: 1px solid #F1F5F9; overflow-wrap: anywhere; }
    .md-table th:last-child, .md-table td:last-child { border-right: none; }
    .md-table tr:last-child td { border-bottom: none; }
    .inline-code { background: #F1F5F9; border: 1px solid #E2E8F0; padding: 1px 5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; overflow-wrap: anywhere; }
    .md-del { color: #B91C1C; background: #FEF2F2; text-decoration: line-through; padding: 0 3px; }
    .md-code-block { margin: 14px 0; border: 1px solid #E2E8F0; background: #F8FAFC; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.55; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .md-pre { padding: 12px 14px; white-space: pre-wrap; overflow-wrap: anywhere; margin: 14px 0; }
    .md-diff-line { padding: 6px 12px; border-bottom: 1px solid #F1F5F9; white-space: pre-wrap; overflow-wrap: anywhere; }
    .md-diff-line:last-child { border-bottom: none; }
    .md-diff-del { background: #FEF2F2; color: #991B1B; border-left: 3px solid #DC2626; }
    .md-diff-add { background: #ECFDF5; color: #065F46; border-left: 3px solid #16A34A; }
    .md-diff-hdr { background: #F1F5F9; color: #0B0F19; font-weight: 700; }

    .redline-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid #E2E8F0; }
    .redline-col { padding: 16px 18px; min-width: 0; }
    .redline-orig { background: #FEF2F2; border-right: 1px solid #FECACA; }
    .redline-safe { background: #F0FDF4; }
    .redline-title { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
    .redline-title.red { color: #991B1B; }
    .redline-title.green { color: #166534; }
    .redline-quote { font-family: Georgia, "Times New Roman", serif; font-size: 13px; color: #7F1D1D; line-height: 1.65; overflow-wrap: anywhere; }
    .redline-text { font-size: 13px; color: #14532D; font-weight: 500; line-height: 1.65; overflow-wrap: anywhere; }

    .citations-bar { padding: 12px 18px; background: #F8FAFC; border-top: 1px solid #E2E8F0; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .citations-label { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748B; }
    .citations-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .citation-pill { background: #FFFFFF; border: 1px solid #CBD5E1; color: #0B0F19; padding: 2px 9px; font-size: 11px; font-weight: 600; }

    .dossier-footer { margin-top: 32px; padding-top: 16px; border-top: 1.5px solid #0B0F19; font-size: 11px; color: #64748B; line-height: 1.65; }
    .dossier-footer strong { color: #0B0F19; }
    .footer-provenance { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #F1F5F9; font-size: 10.5px; color: #94A3B8; }
    .footer-link { color: #475569; text-decoration: none; font-weight: 600; }
    .footer-link:hover { text-decoration: underline; }

    @media (max-width: 768px) {
      html, body { background: #FFFFFF; font-size: 13.5px; }
      .sheet {
        margin: 0;
        border: none;
        box-shadow: none;
        padding: 18px 14px 32px 14px;
      }
      .memo-grid { grid-template-columns: 1fr; gap: 4px; }
      .memo-key { margin-top: 6px; }
      .memo-key:first-child { margin-top: 0; }
      .summary-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 22px; }
      .meta-strip, .metrics-grid, .redline-grid { grid-template-columns: 1fr; }
      .meta-item, .metric-box, .redline-orig { border-right: none; border-bottom: 1px solid #E2E8F0; }
      .meta-item:last-child, .metric-box:last-child { border-bottom: none; }

      .md-table-wrap { border: none; overflow-x: visible; margin: 12px 0; }
      .md-table, .md-table tbody, .md-table tr, .md-table td { display: block; width: 100%; }
      .md-table thead { display: none; }
      .md-table tr { border: 1px solid #E2E8F0; background: #FAFBFC; margin-bottom: 10px; }
      .md-table tr:last-child { margin-bottom: 0; }
      .md-table td { border-right: none; border-bottom: 1px solid #E2E8F0; padding: 10px 12px; background: #FFFFFF; }
      .md-table td::before {
        content: attr(data-label);
        display: block;
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #64748B;
        margin-bottom: 4px;
      }
      .md-table td:last-child { border-bottom: none; }
    }

    @media (max-width: 540px) {
      .action-subtitle, .action-dot { display: none; }
      .action-bar { padding: 9px 12px; }
      .btn { padding: 6px 10px; font-size: 10.5px; }
      .sheet { padding: 14px 12px 28px 12px; }
      .card-header, .sub-header, .sub-body, .inline-redline-body, .citations-bar, .redline-col, .meta-item, .metric-box {
        padding-left: 12px;
        padding-right: 12px;
      }
    }

    @media (max-width: 340px) {
      .summary-strip { grid-template-columns: 1fr; }
    }

    @media print {
      html, body { background: #FFFFFF; font-size: 13px; }
      .action-bar { display: none !important; }
      .sheet { max-width: 100%; margin: 0; padding: 0; border: none; box-shadow: none; }
      .avoid-break { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page-shell">
    <div class="watermark" aria-hidden="true">
      <div class="watermark-inner">AMALDA LEGAL &middot; CONFIDENTIAL</div>
    </div>

    <div class="action-bar">
      <div class="action-brand">
        <span>AMALDA LEGAL</span>
        <span class="action-dot"></span>
        <span class="action-subtitle">Executive Legal Memorandum</span>
      </div>
      <div class="action-buttons">
        <button class="btn btn-primary" onclick="window.print()">Save PDF</button>
        <button class="btn" id="download-btn">Download</button>
      </div>
    </div>

    <main class="sheet">
      <div class="classification-bar">
        <span>Privileged &amp; Confidential &middot; Legal Review Memorandum</span>
        <span>Ref: ${escapeHtml(reportId)}</span>
      </div>

      <header class="dossier-header">
        <div class="brand-lockup">
          <div class="brand-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3v18M5 7h14M5 7l-2 9h6l-2-9zm14 0l-2 9h6l-2-9zM8 21h8" />
            </svg>
          </div>
          <div>
            <div class="brand-name">AMALDA LEGAL</div>
            <div class="brand-sub">Contract Risk &amp; Redline Memorandum</div>
          </div>
        </div>
        ${
          riskReports.length > 0
            ? `<div class="memo-badge" style="background:${overallTheme.bg};border-color:${overallTheme.border};color:${overallTheme.text};">${overallTheme.label} &middot; ${highestRisk}%</div>`
            : `<div class="memo-badge" style="background:#F8FAFC;border-color:#CBD5E1;color:#0B0F19;">LEGAL ANALYSIS</div>`
        }
      </header>

      <div class="memo-grid">
        <div class="memo-key">Subject</div>
        <div class="memo-val">${escapeHtml(documentName)}</div>

        <div class="memo-key">Prepared By</div>
        <div class="memo-val">${escapeHtml(preparedBy)}</div>

        <div class="memo-key">Jurisdiction</div>
        <div class="memo-val">${escapeHtml(activeJurisdiction)}</div>

        <div class="memo-key">Date</div>
        <div class="memo-val">${escapeHtml(generatedAt)}</div>
      </div>

      <div class="summary-strip">
        <div class="summary-tile">
          <span class="summary-tile-label">Peak Risk Score</span>
          <span class="summary-tile-val">${riskReports.length > 0 ? `${highestRisk}%` : "N/A"}</span>
        </div>
        <div class="summary-tile">
          <span class="summary-tile-label">Risk Audits</span>
          <span class="summary-tile-val">${riskReports.length}</span>
        </div>
        <div class="summary-tile">
          <span class="summary-tile-label">Deep-Dive Notes</span>
          <span class="summary-tile-val">${deepDives.length}</span>
        </div>
        <div class="summary-tile">
          <span class="summary-tile-label">Framework</span>
          <span class="summary-tile-val" style="font-size:13px;">${escapeHtml(
            counselProfile?.defaultJurisdiction || "India"
          )}</span>
        </div>
      </div>

      ${historyHtml}

      <footer class="dossier-footer">
        <strong>Notice:</strong> This memorandum was generated using AMALDA Legal automated contract review. It is intended to assist legal review and does not constitute formal legal advice. Qualified legal counsel should verify all findings and revisions prior to execution.
        <div class="footer-provenance">
          <span>Generated via ${originLinkHtml}</span>
          <span>${escapeHtml(reportId)} &middot; Confidential</span>
        </div>
      </footer>
    </main>
  </div>

  <script>
    document.getElementById("download-btn")?.addEventListener("click", function () {
      const blob = new Blob([document.documentElement.outerHTML], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = ${JSON.stringify(downloadFilename)};
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);

  const reportWindow = window.open(blobUrl, "_blank", "noopener,noreferrer");

  if (!reportWindow) {
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = downloadFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}
