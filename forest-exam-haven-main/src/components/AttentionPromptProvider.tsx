import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, ReactNode } from "react";
import { useApp } from "@/context/AppContext";
import {
  logAttention,
  getAttentionSessionId,
  type AttentionPromptType,
  type AttentionResponseStatus,
} from "@/lib/attentionPrompts";
import { registerAttentionPromptCallbacks } from "@/lib/attentionPromptRuntime";

/** Time between prompts after the first (first fires immediately when exam attention starts). */
const PROMPT_INTERVAL_MS = 7_000;
const PROMPT_VISIBLE_MS = 3_000;

type ActivePrompt =
  | { id: string; type: "math"; a: number; b: number; expected: number; timeShown: string }
  | { id: string; type: "drag"; timeShown: string };

function AttentionPromptOverlay({
  prompt,
  onMathSuccess,
  onDragSuccess,
}: {
  prompt: ActivePrompt;
  onMathSuccess: () => void;
  onDragSuccess: () => void;
}) {
  const [mathInput, setMathInput] = useState("");
  const dragRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const dragStart = useRef({ cx: 0, cy: 0, px: 0, py: 0 });
  const pos = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    setMathInput("");
    pos.current = { x: 0, y: 0 };
    dragging.current = false;
    if (prompt.type === "drag" && dragRef.current) {
      dragRef.current.style.transform = "translate(0px, 0px)";
    }
  }, [prompt.id, prompt.type]);

  const submitMath = () => {
    if (prompt.type !== "math") return;
    const n = parseInt(mathInput.trim(), 10);
    if (!Number.isNaN(n) && n === prompt.expected) onMathSuccess();
  };

  const onDotPointerDown = (e: React.PointerEvent) => {
    if (prompt.type !== "drag") return;
    e.preventDefault();
    dragging.current = true;
    dragStart.current = { cx: e.clientX, cy: e.clientY, px: pos.current.x, py: pos.current.y };
    dragRef.current?.setPointerCapture(e.pointerId);
  };

  const onDotPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current || prompt.type !== "drag" || !containerRef.current || !dragRef.current) return;
    const c = containerRef.current.getBoundingClientRect();
    let nx = dragStart.current.px + (e.clientX - dragStart.current.cx);
    let ny = dragStart.current.py + (e.clientY - dragStart.current.cy);
    nx = Math.max(0, Math.min(nx, c.width - 20));
    ny = Math.max(0, Math.min(ny, c.height - 20));
    pos.current = { x: nx, y: ny };
    dragRef.current.style.transform = `translate(${nx}px, ${ny}px)`;
  };

  const onDotPointerUp = (e: React.PointerEvent) => {
    if (prompt.type !== "drag") return;
    dragging.current = false;
    try {
      dragRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const dotEl = dragRef.current;
    const targetEl = targetRef.current;
    if (!dotEl || !targetEl) return;
    const dr = dotEl.getBoundingClientRect();
    const tr = targetEl.getBoundingClientRect();
    const dcx = dr.left + dr.width / 2;
    const dcy = dr.top + dr.height / 2;
    const tcx = tr.left + tr.width / 2;
    const tcy = tr.top + tr.height / 2;
    const dist = Math.hypot(dcx - tcx, dcy - tcy);
    if (dist < tr.width / 2) onDragSuccess();
  };

  return (
    <div
      className="fixed top-4 right-4 z-[100] w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-card/95 backdrop-blur-sm p-3 shadow-lg pointer-events-auto"
      role="status"
      aria-live="polite"
    >
      <p className="font-pixel text-[8px] text-primary mb-2">ATTENTION CHECK</p>
      {prompt.type === "math" ? (
        <div className="space-y-2">
          <p className="text-sm text-foreground">
            {prompt.a} + {prompt.b} = ?
          </p>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={mathInput}
            onChange={(e) => setMathInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitMath()}
            className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground"
            aria-label="Answer"
          />
          <button
            type="button"
            onClick={submitMath}
            className="w-full rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
          >
            Submit
          </button>
        </div>
      ) : (
        <div ref={containerRef} className="relative h-28 w-full select-none touch-none">
          <p className="text-xs text-muted-foreground mb-1">Drag the dot into the circle</p>
          <div
            ref={targetRef}
            className="absolute right-2 bottom-2 h-14 w-14 rounded-full border-2 border-primary"
            aria-hidden
          />
          <div
            ref={dragRef}
            role="button"
            tabIndex={0}
            aria-label="Draggable dot"
            className="absolute left-2 bottom-10 h-3 w-3 rounded-full bg-accent cursor-grab active:cursor-grabbing"
            style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }}
            onPointerDown={onDotPointerDown}
            onPointerMove={onDotPointerMove}
            onPointerUp={onDotPointerUp}
            onPointerCancel={onDotPointerUp}
          />
        </div>
      )}
    </div>
  );
}

export default function AttentionPromptProvider({ children }: { children: ReactNode }) {
  const { logSuspiciousActivity, currentUser } = useApp();
  const [activePrompt, setActivePrompt] = useState<ActivePrompt | null>(null);

  const promptRef = useRef<ActivePrompt | null>(null);
  const runningRef = useRef(false);
  const intervalRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const userRef = useRef(currentUser);
  userRef.current = currentUser;
  const logMissedRef = useRef(logSuspiciousActivity);
  logMissedRef.current = logSuspiciousActivity;

  const finalizeRef = useRef<(promptId: string, status: AttentionResponseStatus) => void>(() => {});

  finalizeRef.current = (promptId: string, status: AttentionResponseStatus) => {
    const p = promptRef.current;
    if (!p || p.id !== promptId) return;
    promptRef.current = null;
    setActivePrompt(null);
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    logAttention({
      id: promptId,
      sessionId: getAttentionSessionId(),
      userId: userRef.current?.id ?? null,
      promptType: p.type as AttentionPromptType,
      timeShown: p.timeShown,
      responseStatus: status,
    });
    if (status === "missed") logMissedRef.current("Attention check missed");
  };

  const showPrompt = useCallback(() => {
    if (promptRef.current) return;
    const type: AttentionPromptType = Math.random() < 0.5 ? "math" : "drag";
    const id = `ap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const timeShown = new Date().toISOString();
    let next: ActivePrompt;
    if (type === "math") {
      const a = 2 + Math.floor(Math.random() * 8);
      const b = 2 + Math.floor(Math.random() * 8);
      next = { id, type: "math", a, b, expected: a + b, timeShown };
    } else {
      next = { id, type: "drag", timeShown };
    }
    promptRef.current = next;
    setActivePrompt(next);
    hideTimerRef.current = window.setTimeout(() => {
      finalizeRef.current(id, "missed");
    }, PROMPT_VISIBLE_MS);
  }, []);

  const handlePromptResponse = useCallback((promptId: string, status: AttentionResponseStatus) => {
    finalizeRef.current(promptId, status);
  }, []);

  const start = useCallback(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    showPrompt();
    intervalRef.current = window.setInterval(() => {
      if (promptRef.current) return;
      showPrompt();
    }, PROMPT_INTERVAL_MS);
  }, [showPrompt]);

  const stop = useCallback(() => {
    runningRef.current = false;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    promptRef.current = null;
    setActivePrompt(null);
  }, []);

  useEffect(() => {
    return registerAttentionPromptCallbacks(start, stop);
  }, [start, stop]);

  const onMathSuccess = useCallback(() => {
    const id = promptRef.current?.id;
    if (id) handlePromptResponse(id, "success");
  }, [handlePromptResponse]);

  const onDragSuccess = useCallback(() => {
    const id = promptRef.current?.id;
    if (id) handlePromptResponse(id, "success");
  }, [handlePromptResponse]);

  return (
    <>
      {children}
      {activePrompt ? (
        <AttentionPromptOverlay
          key={activePrompt.id}
          prompt={activePrompt}
          onMathSuccess={onMathSuccess}
          onDragSuccess={onDragSuccess}
        />
      ) : null}
    </>
  );
}
