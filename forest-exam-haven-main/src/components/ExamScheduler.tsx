import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { CalendarDays, Lock, Unlock, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ExamScheduler() {
  const { addLog } = useApp();
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [scheduled, setScheduled] = useState(false);
  const [accessState, setAccessState] = useState<'early' | 'open' | 'late' | null>(null);

  const handleSchedule = () => {
    if (!startDate || !startTime || !endDate || !endTime) return;
    setScheduled(true);
    addLog('success', `Exam scheduled: ${startDate} ${startTime} - ${endDate} ${endTime}`, 'ExamScheduler');
  };

  const simulateAccess = (type: 'early' | 'open' | 'late') => {
    setAccessState(type);
    const msgs = {
      early: 'Early access attempt blocked',
      open: 'Exam window is open — access granted',
      late: 'Late access attempt blocked',
    };
    addLog(type === 'open' ? 'success' : 'warning', msgs[type], 'ExamScheduler');
  };

  return (
    <div className="card-forest p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <CalendarDays className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-pixel text-sm text-accent">EXAM SCHEDULER</h2>
          <p className="text-xs text-muted-foreground">Admin time control</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Start Date</label>
            <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-background/50" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Start Time</label>
            <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="bg-background/50" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">End Date</label>
            <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-background/50" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">End Time</label>
            <Input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="bg-background/50" />
          </div>
        </div>

        <Button onClick={handleSchedule} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <CalendarDays className="w-4 h-4" /> Schedule Exam
        </Button>

        {scheduled && (
          <div className="space-y-2 pt-2">
            <p className="font-pixel text-[10px] text-primary mb-2">SIMULATE ACCESS:</p>
            <div className="grid grid-cols-3 gap-2">
              <Button size="sm" variant="outline" onClick={() => simulateAccess('early')} className="text-xs gap-1">
                <Lock className="w-3 h-3" /> Early
              </Button>
              <Button size="sm" variant="outline" onClick={() => simulateAccess('open')} className="text-xs gap-1 border-primary/50 text-primary">
                <Unlock className="w-3 h-3" /> Open
              </Button>
              <Button size="sm" variant="outline" onClick={() => simulateAccess('late')} className="text-xs gap-1">
                <Clock className="w-3 h-3" /> Late
              </Button>
            </div>
            {accessState && (
              <div className={`p-3 rounded text-sm ${accessState === 'open' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                {accessState === 'early' && '🔒 Access Denied — Exam has not started yet'}
                {accessState === 'open' && '🔓 Access Granted — Exam window is open'}
                {accessState === 'late' && '🔒 Access Denied — Exam window has closed'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
