import { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { initExamSession } from '@/lib/secureLogs';
import { startAttentionPrompts } from '@/lib/attentionPromptRuntime';
import { Maximize, AlertTriangle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function FullscreenMode() {
  const { isFullscreen, setIsFullscreen, addViolation, fullscreenViolations, demoMode, addLog } = useApp();
  const [showWarning, setShowWarning] = useState(false);
  const [redTint, setRedTint] = useState(false);

  const enterFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      initExamSession();
      startAttentionPrompts();
      setIsFullscreen(true);
      addLog('info', 'Entered fullscreen mode', 'FullscreenMode');
    } catch {
      // Simulate in demo mode
      if (demoMode) {
        initExamSession();
        startAttentionPrompts();
        setIsFullscreen(true);
        addLog('info', 'Demo: Entered fullscreen mode', 'FullscreenMode');
      }
    }
  }, [setIsFullscreen, addLog, demoMode, startAttentionPrompts]);

  useEffect(() => {
    const handler = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
        addViolation('Fullscreen exited');
        setShowWarning(true);
        setRedTint(true);
        setTimeout(() => setRedTint(false), 2000);
      }
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, [isFullscreen, setIsFullscreen, addViolation]);

  const simulateExit = () => {
    setIsFullscreen(false);
    addViolation('Fullscreen exited');
    setShowWarning(true);
    setRedTint(true);
    setTimeout(() => setRedTint(false), 2000);
    addLog('warning', 'Demo: Simulated fullscreen exit', 'FullscreenMode');
  };

  return (
    <div className={`card-forest p-6 animate-fade-in relative overflow-hidden ${redTint ? 'ring-2 ring-destructive/50' : ''}`}>
      {redTint && <div className="absolute inset-0 bg-destructive/10 pointer-events-none z-10 transition-opacity" />}

      <div className="flex items-center gap-3 mb-6 relative z-20">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <Maximize className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-pixel text-sm text-accent">FULLSCREEN MODE</h2>
          <p className="text-xs text-muted-foreground">Anti-cheat enforcement</p>
        </div>
      </div>

      <div className="relative z-20 space-y-4">
        <div className="flex items-center gap-3 p-3 rounded bg-muted/30">
          <Shield className={`w-5 h-5 ${isFullscreen ? 'text-primary' : 'text-muted-foreground'}`} />
          <div>
            <p className="text-sm font-medium">{isFullscreen ? 'Fullscreen Active' : 'Fullscreen Inactive'}</p>
            <p className="text-xs text-muted-foreground">Violations: {fullscreenViolations}</p>
          </div>
        </div>

        {!isFullscreen && (
          <Button onClick={enterFullscreen} className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Maximize className="w-4 h-4" /> Enter Fullscreen
          </Button>
        )}

        {demoMode && (
          <Button onClick={simulateExit} variant="outline" className="w-full gap-2 border-accent/50 text-accent hover:bg-accent/10">
            <AlertTriangle className="w-4 h-4" /> Simulate Fullscreen Exit
          </Button>
        )}

        {/* Warning Modal */}
        {showWarning && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <h3 className="font-pixel text-[10px] text-destructive">⚠ GAME ALERT</h3>
            </div>
            <p className="text-sm text-destructive/80">Fullscreen violation detected! This has been logged. Please return to fullscreen immediately.</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { setShowWarning(false); enterFullscreen(); }} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Return to Fullscreen
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowWarning(false)}>
                Dismiss
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
