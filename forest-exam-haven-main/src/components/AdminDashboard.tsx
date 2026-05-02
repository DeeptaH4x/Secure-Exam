import { useApp } from '@/context/AppContext';
import { Shield, Users, BookOpen, AlertTriangle, Activity, Terminal, BarChart3, Wifi } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import LogPanel from './LogPanel';

export default function AdminDashboard() {
  const { currentUser, users, exams, results, logs } = useApp();

  if (!currentUser) return null;

  const students = users.filter(u => u.role === 'student');
  const teachers = users.filter(u => u.role === 'teacher');
  const totalViolations = results.reduce((a, r) => a + r.violations, 0);
  const loginAttempts = logs.filter(l => l.module === 'SecureAccess').length;
  const qrEvents = logs.filter(l => l.module === 'QRVerification').length;
  const violations = logs.filter(l => l.type === 'warning').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card-forest p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-destructive/20 flex items-center justify-center">
            <Shield className="w-7 h-7 text-destructive" />
          </div>
          <div>
            <h1 className="font-pixel text-sm text-destructive">ADMIN CONTROL PANEL</h1>
            <p className="text-foreground font-medium">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground font-mono">ID: {currentUser.id}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Students', value: students.length, icon: Users, color: 'text-primary' },
          { label: 'Teachers', value: teachers.length, icon: BookOpen, color: 'text-accent' },
          { label: 'Exams', value: exams.length, icon: BarChart3, color: 'text-primary' },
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

      {/* Network Activity Summary */}
      <div className="card-forest p-5">
        <h2 className="font-pixel text-[10px] text-accent mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4" /> NETWORK & ACTIVITY SUMMARY
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Login Attempts', value: loginAttempts, icon: Users, color: 'text-primary' },
            { label: 'QR Verifications', value: qrEvents, icon: Wifi, color: 'text-accent' },
            { label: 'Warnings', value: violations, icon: AlertTriangle, color: 'text-destructive' },
          ].map(s => (
            <div key={s.label} className="p-3 rounded-lg bg-muted/30 border border-border flex items-center gap-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-foreground font-semibold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Users */}
      <div className="card-forest p-5">
        <h2 className="font-pixel text-[10px] text-primary mb-4 flex items-center gap-2">
          <Users className="w-4 h-4" /> ALL USERS
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Exams</TableHead>
              <TableHead>Violations</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map(u => {
              const ur = results.filter(r => r.studentId === u.id);
              const viol = ur.reduce((a, r) => a + r.violations, 0);
              return (
                <TableRow key={u.id}>
                  <TableCell className="text-foreground font-medium">{u.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{u.id}</TableCell>
                  <TableCell><span className="capitalize text-xs bg-muted px-2 py-1 rounded text-muted-foreground">{u.role}</span></TableCell>
                  <TableCell>{ur.length}</TableCell>
                  <TableCell><span className={viol > 0 ? 'text-destructive' : 'text-primary'}>{viol}</span></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* All Results */}
      <div className="card-forest p-5">
        <h2 className="font-pixel text-[10px] text-accent mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4" /> ALL EXAM RESULTS
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Exam</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Attention</TableHead>
              <TableHead>Violations</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((r, i) => (
              <TableRow key={i}>
                <TableCell className="text-foreground">{r.studentName}</TableCell>
                <TableCell className="text-muted-foreground">{r.examTitle}</TableCell>
                <TableCell><span className={r.score / r.total >= 0.7 ? 'text-primary' : 'text-destructive'}>{r.score}/{r.total}</span></TableCell>
                <TableCell><span className={r.attentionScore >= 80 ? 'text-primary' : 'text-accent'}>{r.attentionScore}%</span></TableCell>
                <TableCell><span className={r.violations > 0 ? 'text-destructive' : 'text-primary'}>{r.violations}</span></TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.submittedAt.toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* System Logs */}
      <div>
        <h2 className="font-pixel text-[10px] text-primary mb-3 flex items-center gap-2">
          <Terminal className="w-4 h-4" /> SYSTEM LOGS
        </h2>
        <LogPanel />
        <p className="text-xs text-muted-foreground mt-3">
          <a href="/admin.html" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/90">
            Suspicious activity log (standalone admin view)
          </a>
        </p>
      </div>
    </div>
  );
}
