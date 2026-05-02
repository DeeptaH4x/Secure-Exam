import { useState, useEffect, useRef } from 'react';
import { useAttentionSummary } from '@/hooks/useAttentionSummary';
import { useApp } from '@/context/AppContext';
import { initExamSession } from '@/lib/secureLogs';
import { startAttentionPrompts, stopAttentionPrompts } from '@/lib/attentionPromptRuntime';
import { Clock, Flame, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AutoSubmitTimer() {
  const { demoMode, addLog } = useApp();
  const attention = useAttentionSummary();
  const [totalSeconds, setTotalSeconds] = useState(300); // 5 min default
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!running || submitted) return;
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          setRunning(false);
          setSubmitted(true);
          addLog('success', 'Exam auto-submitted (timer expired)', 'AutoSubmitTimer');
          return 0;
        }
        if (r % 30 === 0) addLog('info', `Auto-save: ${r}s remaining`, 'AutoSubmitTimer');
        return r - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, submitted, addLog]);

  useEffect(() => {
    if (submitted) stopAttentionPrompts();
  }, [submitted]);

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  const start = () => {
    initExamSession();
    startAttentionPrompts();
    setRunning(true);
    setSubmitted(false);
    setRemaining(totalSeconds);
    addLog('info', `Timer started: ${totalSeconds}s`, 'AutoSubmitTimer');
  };

  const fastForward = () => {
    setRemaining(5);
    addLog('info', 'Demo: Fast-forwarding timer', 'AutoSubmitTimer');
  };

  const reset = () => {
    stopAttentionPrompts();
    setRunning(false);
    setSubmitted(false);
    setRemaining(totalSeconds);
  };

  return (
    <div className="card-forest p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <Clock className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-pixel text-sm text-accent">AUTO-SUBMIT</h2>
          <p className="text-xs text-muted-foreground">Exam timeout control</p>
        </div>
      </div>

      {/* Torch Timer Visual */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-16 h-32 flex flex-col items-center justify-end">
          {/* Flame */}
          <div
            className="w-6 animate-torch transition-all duration-500"
            style={{
              height: `${Math.max(progress * 60, 4)}px`,
              background: `linear-gradient(to top, hsl(25 90% 50%), hsl(45 100% 60%))`,
              borderRadius: '50% 50% 20% 20%',
              opacity: progress > 0 ? 1 : 0.2,
              filter: `blur(${progress < 0.2 ? 2 : 0}px)`,
            }}
          />
          {/* Torch body */}
          <div className="w-4 h-16 bg-secondary rounded-b" />
        </div>
        <Flame className={`w-4 h-4 mt-1 ${progress > 0.5 ? 'text-accent' : progress > 0.2 ? 'text-orange-400' : 'text-destructive'}`} />
      </div>

      {/* Timer Display */}
      <div className="text-center mb-4">
        <p className={`font-pixel text-2xl ${progress < 0.2 ? 'text-destructive animate-pulse-glow' : 'text-foreground'}`}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {submitted ? 'Exam Submitted' : running ? 'Time Remaining' : 'Ready'}
        </p>
      </div>

      {submitted ? (
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 text-center space-y-2">
          <CheckCircle className="w-8 h-8 text-primary mx-auto" />
          <p className="font-pixel text-[10px] text-primary">EXAM SUBMITTED</p>
          <p className="text-xs text-muted-foreground">All answers saved successfully</p>
          {attention.totalPrompts > 0 && (
            <p className="text-xs text-muted-foreground">
              Missed Attention Checks: {attention.missed} / {attention.totalPrompts}
            </p>
          )}
          <Button onClick={reset} variant="outline" size="sm" className="mt-2">Reset Timer</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {!running ? (
            <Button onClick={start} className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Clock className="w-4 h-4" /> Start Timer (5:00)
            </Button>
          ) : null}
          {running && demoMode && (
            <Button onClick={fastForward} variant="outline" className="w-full gap-2 border-accent/50 text-accent hover:bg-accent/10">
              ⏩ Fast Forward (Demo)
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
