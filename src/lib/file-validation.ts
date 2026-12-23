export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".xlsx",
  ".pptx",
  ".txt",
  ".csv",
  ".png",
  ".jpg",
  ".jpeg",
  ".tif",
  ".tiff",
  ".webp",
] as const;

export const SUPPORTED_EXTENSIONS_SET = new Set<string>(SUPPORTED_EXTENSIONS);

export const SUPPORTED_FORMATS_LABEL =
  "PDF, DOCX, XLSX, PPTX, TXT, CSV, PNG, JPG, TIFF, or WEBP";

export const FILE_INPUT_ACCEPT = SUPPORTED_EXTENSIONS.join(",");

const LEGACY_OFFICE_EXTENSIONS = new Set([".doc", ".xls", ".ppt"]);

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  code?: "UNSUPPORTED_FILE" | "FILE_TOO_LARGE" | "EMPTY_FILE" | "INVALID_CONTENT";
}

export function getFileExtension(filename: string): string {
  const trimmed = (filename || "").trim();
  const lastDot = trimmed.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === trimmed.length - 1) return "";
  return trimmed.slice(lastDot).toLowerCase();
}

function startsWithBytes(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) return false;
  }
  return true;
}

function isZipSignature(bytes: Uint8Array): boolean {
  // PK\x03\x04 (standard ZIP)
  return startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]);
}

function isPdfSignature(bytes: Uint8Array): boolean {
  // %PDF-
  return startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]);
}

function isPngSignature(bytes: Uint8Array): boolean {
  return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
}

function isJpegSignature(bytes: Uint8Array): boolean {
  return startsWithBytes(bytes, [0xff, 0xd8, 0xff]);
}

function isTiffSignature(bytes: Uint8Array): boolean {
  return (
    startsWithBytes(bytes, [0x49, 0x49, 0x2a, 0x00]) ||
    startsWithBytes(bytes, [0x4d, 0x4d, 0x00, 0x2a])
  );
}

function isWebpSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  return (
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) && // RIFF
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

function hasDisallowedBinaryHeader(bytes: Uint8Array): boolean {
  return (
    isPdfSignature(bytes) ||
    isPngSignature(bytes) ||
    isJpegSignature(bytes) ||
    isZipSignature(bytes) ||
    startsWithBytes(bytes, [0x4d, 0x5a]) || // Windows PE/EXE (MZ)
    startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46]) // Linux ELF
  );
}

function looksLikePlainText(sample: Uint8Array): boolean {
  if (sample.length === 0) return false;
  if (hasDisallowedBinaryHeader(sample)) return false;

  // Allow UTF-16 BOM text files
  if (
    startsWithBytes(sample, [0xff, 0xfe]) ||
    startsWithBytes(sample, [0xfe, 0xff])
  ) {
    return true;
  }

  let controlBytes = 0;
  for (let i = 0; i < sample.length; i++) {
    const b = sample[i];
    // NUL byte is a strong indicator of binary content
    if (b === 0x00) return false;
    // Non-whitespace ASCII control characters
    if (b < 0x09 || (b > 0x0d && b < 0x20)) {
      controlBytes++;
    }
  }

  return controlBytes / sample.length < 0.05;
}

/**
 * Enterprise-grade file validation usable in both browser Client Components
 * and Next.js Edge/Node Server Actions.
 * Validates: presence, size (non-empty & <= 10MB), extension allowlist,
 * and magic-byte file signature consistency.
 */
export async function validateUploadFile(
  file: File | null | undefined
): Promise<FileValidationResult> {
  if (!file || typeof file.name !== "string" || !file.name.trim()) {
    return {
      valid: false,
      code: "EMPTY_FILE",
      error: "Please select a valid document to upload.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      code: "EMPTY_FILE",
      error: "This file is empty (0 bytes). Please upload a document with readable content.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      code: "FILE_TOO_LARGE",
      error: "File is too large. Maximum allowed size is 10 MB.",
    };
  }

  const ext = getFileExtension(file.name);

  if (LEGACY_OFFICE_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      code: "UNSUPPORTED_FILE",
      error: `Legacy ${ext.toUpperCase()} files are not supported. Please save your document as DOCX, XLSX, PPTX, or PDF and try again.`,
    };
  }

  if (!ext || !SUPPORTED_EXTENSIONS_SET.has(ext)) {
    const extDisplay = ext ? ` (${ext})` : "";
    return {
      valid: false,
      code: "UNSUPPORTED_FILE",
      error: `This file type${extDisplay} is not supported. Please upload a ${SUPPORTED_FORMATS_LABEL} file.`,
    };
  }

  // Inspect magic bytes / file header (first 8 KB max — zero memory spike)
  try {
    const sampleSize = ext === ".txt" || ext === ".csv" ? 8192 : 16;
    const buffer = await file.slice(0, sampleSize).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    let signatureMatches = false;

    switch (ext) {
      case ".pdf":
        signatureMatches = isPdfSignature(bytes);
        break;
      case ".png":
        signatureMatches = isPngSignature(bytes);
        break;
      case ".jpg":
      case ".jpeg":
        signatureMatches = isJpegSignature(bytes);
        break;
      case ".tif":
      case ".tiff":
        signatureMatches = isTiffSignature(bytes);
        break;
      case ".webp":
        signatureMatches = isWebpSignature(bytes);
        break;
      case ".docx":
      case ".xlsx":
      case ".pptx":
        signatureMatches = isZipSignature(bytes);
        break;
      case ".txt":
      case ".csv":
        signatureMatches = looksLikePlainText(bytes);
        break;
      default:
        signatureMatches = false;
    }

    if (!signatureMatches) {
      return {
        valid: false,
        code: "INVALID_CONTENT",
        error: `The file "${file.name}" appears corrupted or does not match its ${ext.toUpperCase()} format. Please upload a valid ${SUPPORTED_FORMATS_LABEL} file.`,
      };
    }
  } catch {
    return {
      valid: false,
      code: "INVALID_CONTENT",
      error: "Unable to read this file. Please try selecting it again.",
    };
  }

  return { valid: true };
}

/**
 * Guarantees end users never see minified React errors, framework digests,
 * or raw backend stack traces.
 */
export function sanitizeUserErrorMessage(
  rawMessage: unknown,
  fallback = "Unable to upload this document. Please ensure it is a supported file under 10 MB and try again."
): string {
  if (typeof rawMessage !== "string") return fallback;
  const msg = rawMessage.trim();
  if (!msg) return fallback;

  const lower = msg.toLowerCase();
  if (
    lower.includes("minified react error") ||
    lower.includes("react.dev/errors") ||
    lower.includes("server components render") ||
    lower.includes("next_redirect") ||
    lower.includes("next_not_found") ||
    lower.includes("digest") ||
    lower.includes("traceback") ||
    lower.includes("typeerror:") ||
    lower.includes("syntaxerror:")
  ) {
    return fallback;
  }

  return msg;
}
