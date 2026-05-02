/**
 * Attention verification prompts — localStorage logs + summary.
 * Dispatches "attention-log-updated" after writes for lightweight UI sync.
 */

import { EXAM_SESSION_STORAGE_KEY } from "@/lib/secureLogs";

export const ATTENTION_LOGS_KEY = "attentionLogs";
export const ATTENTION_SUMMARY_KEY = "attentionSummary";

export type AttentionPromptType = "math" | "drag";
export type AttentionResponseStatus = "success" | "missed";

export interface AttentionLogEntry {
  id: string;
  sessionId: string;
  userId: string | null;
  promptType: AttentionPromptType;
  timeShown: string;
  responseStatus: AttentionResponseStatus;
}

export interface AttentionSummary {
  totalPrompts: number;
  missed: number;
  success: number;
}

export function getAttentionSessionId(): string {
  return sessionStorage.getItem(EXAM_SESSION_STORAGE_KEY) ?? "not-started";
}

export function readAttentionSummary(): AttentionSummary {
  try {
    const raw = localStorage.getItem(ATTENTION_SUMMARY_KEY);
    if (!raw) return { totalPrompts: 0, missed: 0, success: 0 };
    const s = JSON.parse(raw) as Partial<AttentionSummary>;
    return {
      totalPrompts: Number(s.totalPrompts) || 0,
      missed: Number(s.missed) || 0,
      success: Number(s.success) || 0,
    };
  } catch {
    return { totalPrompts: 0, missed: 0, success: 0 };
  }
}

export function readAttentionLogs(): AttentionLogEntry[] {
  try {
    const raw = localStorage.getItem(ATTENTION_LOGS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as AttentionLogEntry[]) : [];
  } catch {
    return [];
  }
}

/** Append one attention event and update rolling summary. */
export function logAttention(entry: AttentionLogEntry): void {
  const logs = readAttentionLogs();
  logs.push(entry);
  localStorage.setItem(ATTENTION_LOGS_KEY, JSON.stringify(logs));

  const sum = readAttentionSummary();
  sum.totalPrompts += 1;
  if (entry.responseStatus === "missed") sum.missed += 1;
  else sum.success += 1;
  localStorage.setItem(ATTENTION_SUMMARY_KEY, JSON.stringify(sum));

  window.dispatchEvent(new Event("attention-log-updated"));
}
