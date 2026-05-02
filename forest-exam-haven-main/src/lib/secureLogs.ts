/**
 * Tamper-aware suspicious-activity log store (localStorage + session id in sessionStorage).
 * Shared contract with public/adminLogs.js — keep computeChecksum identical.
 */

export const SECURE_LOGS_STORAGE_KEY = "secureLogs";
export const EXAM_SESSION_STORAGE_KEY = "examSessionId";

export interface SecureViolationEntry {
  id: string;
  timestamp: string;
  user: string | null;
  violationType: string;
  sessionId: string;
}

interface StoredPayload {
  version: number;
  entries: SecureViolationEntry[];
  checksum: string;
}

/** Must match public/adminLogs.js computeChecksum */
export function computeChecksum(entries: SecureViolationEntry[]): string {
  const payload = JSON.stringify(entries);
  let h = 5381;
  for (let i = 0; i < payload.length; i++) {
    h = Math.imul(h, 33) ^ payload.charCodeAt(i);
  }
  const len = String(payload.length);
  let b64 = "";
  try {
    b64 = btoa(unescape(encodeURIComponent(payload.slice(0, 64)))).replace(/=/g, "");
  } catch {
    b64 = "";
  }
  return `${(h >>> 0).toString(16)}:${len}:${b64.slice(0, 16)}`;
}

function parseStored(raw: string): { payload: StoredPayload | null; parseError: boolean } {
  try {
    const data = JSON.parse(raw) as StoredPayload;
    if (!data || typeof data !== "object") return { payload: null, parseError: true };
    if (!Array.isArray(data.entries)) return { payload: null, parseError: true };
    return { payload: data, parseError: false };
  } catch {
    return { payload: null, parseError: true };
  }
}

function normalizeEntries(entries: unknown[]): SecureViolationEntry[] {
  return entries.filter((e): e is SecureViolationEntry => {
    if (!e || typeof e !== "object") return false;
    const o = e as Record<string, unknown>;
    return (
      typeof o.id === "string" &&
      typeof o.timestamp === "string" &&
      (o.user === null || typeof o.user === "string") &&
      typeof o.violationType === "string" &&
      typeof o.sessionId === "string"
    );
  });
}

export interface ValidateLogsResult {
  corrupted: boolean;
  entries: SecureViolationEntry[];
  message?: string;
}

export function validateLogs(): ValidateLogsResult {
  const raw = localStorage.getItem(SECURE_LOGS_STORAGE_KEY);
  if (!raw) {
    return { corrupted: false, entries: [] };
  }
  const { payload, parseError } = parseStored(raw);
  if (parseError || !payload) {
    return { corrupted: true, entries: [], message: "Corrupted log — invalid JSON or structure." };
  }
  const entries = normalizeEntries(payload.entries);
  const storedChecksum = typeof payload.checksum === "string" ? payload.checksum : "";
  const expected = computeChecksum(entries);
  if (storedChecksum !== expected) {
    return {
      corrupted: true,
      entries,
      message: "Corrupted log — checksum mismatch (possible tampering).",
    };
  }
  return { corrupted: false, entries };
}

export function getLogs(): ValidateLogsResult {
  return validateLogs();
}

export function initExamSession(): string {
  const existing = sessionStorage.getItem(EXAM_SESSION_STORAGE_KEY);
  if (existing) return existing;
  const id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  sessionStorage.setItem(EXAM_SESSION_STORAGE_KEY, id);
  return id;
}

/** Session id for logs; `not-started` until initExamSession() runs (exam / timer / enter flow). */
function sessionIdForLog(): string {
  return sessionStorage.getItem(EXAM_SESSION_STORAGE_KEY) ?? "not-started";
}

export function saveLog(input: { user: string | null; violationType: string }): void {
  const sessionId = sessionIdForLog();
  const row: SecureViolationEntry = {
    id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    timestamp: new Date().toISOString(),
    user: input.user,
    violationType: input.violationType,
    sessionId,
  };

  const prev = validateLogs();
  const base = prev.corrupted ? [] : prev.entries;
  const next = [...base, row];
  const checksum = computeChecksum(next);
  const payload: StoredPayload = { version: 1, entries: next, checksum };
  localStorage.setItem(SECURE_LOGS_STORAGE_KEY, JSON.stringify(payload));
}

export function clearLogs(): void {
  localStorage.removeItem(SECURE_LOGS_STORAGE_KEY);
}
