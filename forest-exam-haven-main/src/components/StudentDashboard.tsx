import { useApp } from '@/context/AppContext';
import { initExamSession } from '@/lib/secureLogs';
import { startAttentionPrompts } from '@/lib/attentionPromptRuntime';
import { useAttentionSummary } from '@/hooks/useAttentionSummary';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Clock, CheckCircle, Download, PlayCircle, Calendar, Award, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function StudentDashboard() {
  const { currentUser, exams, results, setIsFullscreen } = useApp();
  const navigate = useNavigate();
  const attention = useAttentionSummary();

  if (!currentUser) return null;

  const myResults = results.filter(r => r.studentId === currentUser.id);
  const myCompletedExamIds = new Set(myResults.map(r => r.examId));
  const upcomingExams = exams.filter(e => e.status === 'upcoming' && !myCompletedExamIds.has(e.id));
  const completedExamIds = myResults.map(r => r.examId);
  const completedExams = exams.filter(e => completedExamIds.includes(e.id));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card-forest p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
            <GraduationCap className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="font-pixel text-sm text-primary">STUDENT DASHBOARD</h1>
            <p className="text-foreground font-medium">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground font-mono">ID: {currentUser.id}</p>
            {attention.totalPrompts > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                Missed Attention Checks: {attention.missed} / {attention.totalPrompts}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Upcoming', value: upcomingExams.length, icon: Calendar, color: 'text-accent' },
          { label: 'Completed', value: completedExams.length, icon: CheckCircle, color: 'text-primary' },
          { label: 'Avg Score', value: myResults.length ? `${Math.round(myResults.reduce((a, r) => a + (r.score / r.total) * 100, 0) / myResults.length)}%` : 'N/A', icon: Award, color: 'text-accent' },
        ].map(s => (
          <div key={s.label} className="card-forest p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-lg font-semibold text-foreground">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Exams */}
      <div className="card-forest p-5">
        <h2 className="font-pixel text-[10px] text-accent mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4" /> UPCOMING EXAMS
        </h2>
        {upcomingExams.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No upcoming exams</p>
        ) : (
          <div className="space-y-3">
            {upcomingExams.map(exam => (
              <div key={exam.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">{exam.title}</p>
                  <p className="text-xs text-muted-foreground">{exam.duration} min · {exam.questions.length} questions</p>
                  {exam.scheduledStart && <p className="text-xs text-accent">{exam.scheduledStart.toLocaleString()}</p>}
                </div>
                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    size="sm"
                    onClick={() => {
                      initExamSession();
                      void document.documentElement.requestFullscreen().then(() => {
                        setIsFullscreen(true);
                      }).catch(() => {});
                      navigate(`/student-exam/${exam.id}`);
                    }}
                    className="gap-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    <PlayCircle className="w-3 h-3" /> Start exam
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { initExamSession(); startAttentionPrompts(); navigate('/fullscreen'); }}
                    className="gap-1 text-xs"
                  >
                    <Maximize className="w-3 h-3" /> Fullscreen
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Exams / Results */}
      <div className="card-forest p-5">
        <h2 className="font-pixel text-[10px] text-primary mb-4 flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> COMPLETED EXAMS & RESULTS
        </h2>
        {myResults.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No completed exams yet</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Attention</TableHead>
                <TableHead>Date</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myResults.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-foreground font-medium">{r.examTitle}</TableCell>
                  <TableCell>
                    <span className={r.score / r.total >= 0.7 ? 'text-primary' : 'text-destructive'}>
                      {r.score}/{r.total} ({Math.round(r.score / r.total * 100)}%)
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={r.attentionScore >= 80 ? 'text-primary' : 'text-accent'}>
                      {r.attentionScore}%
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">{r.submittedAt.toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" className="gap-1 text-xs text-muted-foreground hover:text-foreground">
                      <Download className="w-3 h-3" /> PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
