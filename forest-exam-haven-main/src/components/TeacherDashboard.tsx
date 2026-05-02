import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, BarChart3, AlertTriangle, Hammer, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function TeacherDashboard() {
  const { currentUser, users, exams, results } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const students = users.filter(u => u.role === 'student');
  const avgScore = results.length
    ? Math.round(results.reduce((a, r) => a + (r.score / r.total) * 100, 0) / results.length)
    : 0;
  const totalViolations = results.reduce((a, r) => a + r.violations, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card-forest p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center">
            <BookOpen className="w-7 h-7 text-accent" />
          </div>
          <div>
            <h1 className="font-pixel text-sm text-accent">TEACHER DASHBOARD</h1>
            <p className="text-foreground font-medium">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground font-mono">ID: {currentUser.id}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Students', value: students.length, icon: Users, color: 'text-primary' },
          { label: 'Exams', value: exams.length, icon: BookOpen, color: 'text-accent' },
          { label: 'Avg Score', value: `${avgScore}%`, icon: BarChart3, color: 'text-primary' },
          { label: 'Violations', value: totalViolations, icon: AlertTriangle, color: 'text-destructive' },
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

      {/* Student Performance */}
      <div className="card-forest p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-pixel text-[10px] text-primary flex items-center gap-2">
            <Users className="w-4 h-4" /> STUDENT PERFORMANCE
          </h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Exams Taken</TableHead>
              <TableHead>Avg Score</TableHead>
              <TableHead>Violations</TableHead>
              <TableHead>Attention</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map(student => {
              const sr = results.filter(r => r.studentId === student.id);
              const avg = sr.length ? Math.round(sr.reduce((a, r) => a + (r.score / r.total) * 100, 0) / sr.length) : 0;
              const viol = sr.reduce((a, r) => a + r.violations, 0);
              const att = sr.length ? Math.round(sr.reduce((a, r) => a + r.attentionScore, 0) / sr.length) : 0;
              return (
                <TableRow key={student.id}>
                  <TableCell className="text-foreground font-medium">{student.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{student.id}</TableCell>
                  <TableCell>{sr.length}</TableCell>
                  <TableCell><span className={avg >= 70 ? 'text-primary' : 'text-destructive'}>{avg}%</span></TableCell>
                  <TableCell><span className={viol > 0 ? 'text-destructive' : 'text-primary'}>{viol}</span></TableCell>
                  <TableCell><span className={att >= 80 ? 'text-primary' : 'text-accent'}>{att}%</span></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Exam List */}
      <div className="card-forest p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-pixel text-[10px] text-accent flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> EXAM LIST
          </h2>
          <Button size="sm" onClick={() => navigate('/exam-creation')} className="gap-1 bg-primary hover:bg-primary/90 text-primary-foreground">
            <Hammer className="w-3 h-3" /> Create Exam
          </Button>
        </div>
        <div className="space-y-2">
          {exams.map(exam => (
            <div key={exam.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
              <div>
                <p className="text-sm font-medium text-foreground">{exam.title}</p>
                <p className="text-xs text-muted-foreground">{exam.duration} min · {exam.questions.length} Qs · <span className="capitalize">{exam.status}</span></p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => navigate('/exam-creation')} className="gap-1 text-xs">
                  <Eye className="w-3 h-3" /> View
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
