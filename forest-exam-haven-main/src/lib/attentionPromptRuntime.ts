/** Bridges non-React callers (exam start, logout) to the attention prompt scheduler. */

let startImpl: (() => void) | null = null;
let stopImpl: (() => void) | null = null;

export function registerAttentionPromptCallbacks(start: () => void, stop: () => void): () => void {
  startImpl = start;
  stopImpl = stop;
  return () => {
    startImpl = null;
    stopImpl = null;
  };
}

export function startAttentionPrompts(): void {
  startImpl?.();
}

export function stopAttentionPrompts(): void {
  stopImpl?.();
}
