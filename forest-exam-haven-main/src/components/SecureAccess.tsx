import { useState } from 'react';
import { useApp, UserRole } from '@/context/AppContext';
import { Lock, LogIn, UserPlus, User, Key, Shield, GraduationCap, BookOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const roleIcons: Record<UserRole, React.ReactNode> = {
  student: <GraduationCap className="w-4 h-4" />,
  teacher: <BookOpen className="w-4 h-4" />,
  admin: <Shield className="w-4 h-4" />,
};

const roleLabels: Record<UserRole, string> = {
  student: 'Student',
  teacher: 'Teacher',
  admin: 'Admin',
};

export default function SecureAccess() {
  const { isLoggedIn, currentUser, login, logout, register, demoMode, addLog } = useApp();
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [shaking, setShaking] = useState(false);

  const shake = () => { setShaking(true); setTimeout(() => setShaking(false), 500); };

  const handleLogin = () => {
    if (demoMode) {
      if (loginId && loginPass) {
        login('stud100', 'pass123');
        setError('');
      } else {
        setError('Demo: Enter any credentials');
        shake();
      }
      return;
    }
    const ok = login(loginId, loginPass);
    if (!ok) { setError('Invalid ID or password'); shake(); }
    else setError('');
  };

  const handleRegister = () => {
    if (!regName.trim() || !regPass.trim()) {
      setError('Name and password are required');
      shake();
      return;
    }
    const res = register(regName.trim(), regRole, regPass);
    if (res.success) {
      setSuccess(`Registered! Your ID: ${res.id}`);
      setError('');
      setRegName('');
      setRegPass('');
    } else {
      setError(res.error || 'Registration failed');
      shake();
    }
  };

  if (isLoggedIn && currentUser) {
    return (
      <div className="card-forest p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-pixel text-sm text-primary">SESSION ACTIVE</h2>
            <p className="text-sm text-muted-foreground">Welcome, {currentUser.name}</p>
          </div>
        </div>
        <div className="bg-muted/30 rounded p-3 mb-4 text-sm text-muted-foreground space-y-1">
          <p>✅ Authenticated as <span className="text-primary font-medium capitalize">{currentUser.role}</span></p>
          <p>🆔 ID: <span className="text-foreground font-mono">{currentUser.id}</span></p>
        </div>
        <Button onClick={logout} variant="outline" className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10">
          <Lock className="w-4 h-4" /> End Session
        </Button>
      </div>
    );
  }

  return (
    <div className={`card-forest p-6 animate-fade-in max-w-md ${shaking ? 'animate-shake' : ''}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <Lock className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-pixel text-sm text-accent">SECURE ACCESS</h2>
          <p className="text-xs text-muted-foreground">Login or register to continue</p>
        </div>
      </div>

      <Tabs defaultValue="login" className="w-full">
        <TabsList className="w-full bg-muted/50">
          <TabsTrigger value="login" className="flex-1 gap-1"><LogIn className="w-3 h-3" /> Login</TabsTrigger>
          <TabsTrigger value="register" className="flex-1 gap-1"><UserPlus className="w-3 h-3" /> Register</TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="space-y-4 mt-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="User ID (e.g. stud100)" value={loginId} onChange={e => setLoginId(e.target.value)}
              className="pl-10 bg-background/50 border-border" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="password" placeholder="Password" value={loginPass} onChange={e => setLoginPass(e.target.value)}
              className="pl-10 bg-background/50 border-border" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <Button onClick={handleLogin} className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground glow-emerald">
            <LogIn className="w-4 h-4" /> Enter Exam
          </Button>
          <p className="text-xs text-muted-foreground text-center">Demo: stud100 / pass123 · tea100 / pass123 · admin100 / admin123</p>
        </TabsContent>

        <TabsContent value="register" className="space-y-4 mt-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Full Name" value={regName} onChange={e => setRegName(e.target.value)}
              className="pl-10 bg-background/50 border-border" />
          </div>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="password" placeholder="Password" value={regPass} onChange={e => setRegPass(e.target.value)}
              className="pl-10 bg-background/50 border-border" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-2">Select Role:</p>
            <div className="grid grid-cols-3 gap-2">
              {(['student', 'teacher', 'admin'] as UserRole[]).map(role => (
                <button key={role} onClick={() => setRegRole(role)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all text-xs
                    ${regRole === role ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/50'}`}>
                  {roleIcons[role]}
                  <span className="capitalize">{roleLabels[role]}</span>
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleRegister} className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground glow-emerald">
            <UserPlus className="w-4 h-4" /> Register
          </Button>
          {success && <p className="text-primary text-xs font-medium text-center bg-primary/10 p-2 rounded">{success}</p>}
        </TabsContent>
      </Tabs>

      {error && <p className="text-destructive text-xs font-medium mt-3 text-center">{error}</p>}

      {demoMode && (
        <Button onClick={() => { addLog('error', 'Demo: Simulated failed login', 'SecureAccess'); setError('Access Denied!'); shake(); }}
          variant="outline" className="w-full gap-2 mt-3 border-destructive/50 text-destructive hover:bg-destructive/10">
          Simulate Failed Login
        </Button>
      )}
    </div>
  );
}
