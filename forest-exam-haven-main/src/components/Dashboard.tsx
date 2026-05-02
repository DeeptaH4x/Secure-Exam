import { useApp } from '@/context/AppContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import AdminDashboard from './AdminDashboard';
import { useNavigate } from 'react-router-dom';
import { Lock, QrCode, Maximize, Clock, CalendarDays, Hammer } from 'lucide-react';
import LogPanel from './LogPanel';

const guestCards = [
  { title: 'Secure Access', desc: 'Login & authentication', icon: Lock, path: '/secure-access', color: 'text-primary' },
  { title: 'QR Verification', desc: 'Secondary device linking', icon: QrCode, path: '/qr-verification', color: 'text-accent' },
  { title: 'Fullscreen Mode', desc: 'Anti-cheat enforcement', icon: Maximize, path: '/fullscreen', color: 'text-primary' },
  { title: 'Auto Submit', desc: 'Timeout & auto-save', icon: Clock, path: '/auto-submit', color: 'text-accent' },
  { title: 'Exam Scheduler', desc: 'Time window control', icon: CalendarDays, path: '/scheduler', color: 'text-primary' },
  { title: 'Exam Creation', desc: 'Build & manage exams', icon: Hammer, path: '/exam-creation', color: 'text-accent' },
];

export default function Dashboard() {
  const { isLoggedIn, currentUser } = useApp();
  const navigate = useNavigate();

  if (isLoggedIn && currentUser) {
    switch (currentUser.role) {
      case 'student': return <StudentDashboard />;
      case 'teacher': return <TeacherDashboard />;
      case 'admin': return <AdminDashboard />;
    }
  }

  // Guest view
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-pixel text-lg text-primary glow-text mb-1">SECURE EXAM SYSTEM</h1>
        <p className="text-sm text-muted-foreground">Please log in to access your dashboard</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {guestCards.map(card => (
          <button key={card.path} onClick={() => navigate(card.path)}
            className="card-forest p-5 text-left group hover:border-primary/40 transition-all duration-300 hover:glow-emerald">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <card.icon className={`w-5 h-5 ${card.color} transition-colors`} />
              </div>
              <div>
                <h3 className="font-pixel text-[10px] text-foreground">{card.title}</h3>
                <p className="text-xs text-muted-foreground">{card.desc}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
      <LogPanel />
    </div>
  );
}
