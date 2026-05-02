import { useEffect, useState } from "react";
import { readAttentionSummary, type AttentionSummary } from "@/lib/attentionPrompts";

export function useAttentionSummary(): AttentionSummary {
  const [s, setS] = useState<AttentionSummary>(() => readAttentionSummary());
  useEffect(() => {
    const sync = () => setS(readAttentionSummary());
    window.addEventListener("attention-log-updated", sync);
    return () => window.removeEventListener("attention-log-updated", sync);
  }, []);
  return s;
}
