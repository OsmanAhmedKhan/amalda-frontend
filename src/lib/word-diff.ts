export type DiffPart = {
  type: "equal" | "delete" | "insert";
  value: string;
};

export interface WordDiffResult {
  parts: DiffPart[];
  addedWords: number;
  removedWords: number;
}

/**
 * Tokenizes text into words and whitespace so punctuation and spacing
 * stay natural when rendered inline.
 */
function tokenize(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? [];
}

/**
 * Computes a word-level redline diff between original and revised legal text.
 * Falls back gracefully on very large clauses to keep rendering instant.
 */
export function computeWordDiff(original: string, revised: string): WordDiffResult {
  const cleanOrig = (original || "").trim();
  const cleanRev = (revised || "").trim();

  if (!cleanOrig && !cleanRev) {
    return { parts: [], addedWords: 0, removedWords: 0 };
  }
  if (!cleanOrig) {
    const words = cleanRev.split(/\s+/).filter(Boolean).length;
    return { parts: [{ type: "insert", value: cleanRev }], addedWords: words, removedWords: 0 };
  }
  if (!cleanRev) {
    const words = cleanOrig.split(/\s+/).filter(Boolean).length;
    return { parts: [{ type: "delete", value: cleanOrig }], addedWords: 0, removedWords: words };
  }

  const a = tokenize(cleanOrig);
  const b = tokenize(cleanRev);

  // Guardrail for extremely long texts (> 600 tokens each)
  if (a.length * b.length > 360_000) {
    return {
      parts: [
        { type: "delete", value: cleanOrig + " " },
        { type: "insert", value: cleanRev },
      ],
      removedWords: cleanOrig.split(/\s+/).filter(Boolean).length,
      addedWords: cleanRev.split(/\s+/).filter(Boolean).length,
    };
  }

  const n = a.length;
  const m = b.length;

  // DP table for LCS
  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const rawParts: DiffPart[] = [];
  let i = 0;
  let j = 0;
  let addedWords = 0;
  let removedWords = 0;

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rawParts.push({ type: "equal", value: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawParts.push({ type: "delete", value: a[i] });
      if (/\S/.test(a[i])) removedWords++;
      i++;
    } else {
      rawParts.push({ type: "insert", value: b[j] });
      if (/\S/.test(b[j])) addedWords++;
      j++;
    }
  }

  while (i < n) {
    rawParts.push({ type: "delete", value: a[i] });
    if (/\S/.test(a[i])) removedWords++;
    i++;
  }
  while (j < m) {
    rawParts.push({ type: "insert", value: b[j] });
    if (/\S/.test(b[j])) addedWords++;
    j++;
  }

  // Merge adjacent segments of the same type for clean DOM rendering
  const merged: DiffPart[] = [];
  for (const part of rawParts) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === part.type) {
      prev.value += part.value;
    } else {
      merged.push({ ...part });
    }
  }

  return { parts: merged, addedWords, removedWords };
}
