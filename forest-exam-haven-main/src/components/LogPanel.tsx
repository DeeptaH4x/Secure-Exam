import { useApp } from '@/context/AppContext';
import { Terminal } from 'lucide-react';

const typeColors: Record<string, string> = {
  info: 'text-muted-foreground',
  success: 'text-primary',
  warning: 'text-accent',
  error: 'text-destructive',
};

export default function LogPanel() {
  const { logs } = useApp();

  return (
    <div className="card-forest p-4 h-64 flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <Terminal className="w-4 h-4 text-primary" />
        <h3 className="font-pixel text-[10px] text-primary">SYSTEM LOG</h3>
      </div>
      <div className="flex-1 overflow-y-auto space-y-0.5 font-mono text-xs bg-background/50 rounded p-2">
        {logs.length === 0 && <p className="text-muted-foreground italic">No logs yet...</p>}
        {logs.map(log => (
          <div key={log.id} className="console-log flex gap-2">
            <span className="text-muted-foreground shrink-0">
              [{log.timestamp.toLocaleTimeString()}]
            </span>
            <span className={`shrink-0 ${typeColors[log.type]}`}>
              [{log.module}]
            </span>
            <span className={typeColors[log.type]}>{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
