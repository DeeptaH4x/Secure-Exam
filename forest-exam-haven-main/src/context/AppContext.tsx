import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import { saveLog as saveSecureLog, initExamSession, EXAM_SESSION_STORAGE_KEY } from '@/lib/secureLogs';
import { stopAttentionPrompts } from '@/lib/attentionPromptRuntime';
import { buildSoftwareEngineeringDesignExam } from '@/data/softwareEngineeringDesignExam';

export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  password: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  module: string;
}

export interface ExamResult {
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  score: number;
  total: number;
  submittedAt: Date;
  violations: number;
  attentionScore: number;
}

export interface Exam {
  id: string;
  title: string;
  duration: number;
  questions: { id: string; text: string; options: string[]; correct: number }[];
  scheduledStart?: Date;
  scheduledEnd?: Date;
  status: 'upcoming' | 'active' | 'completed';
}

interface AppState {
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
  users: UserProfile[];
  demoMode: boolean;
  qrLinked: boolean;
  isFullscreen: boolean;
  fullscreenViolations: number;
  logs: LogEntry[];
  exams: Exam[];
  results: ExamResult[];
}

interface AppContextType extends AppState {
  register: (name: string, role: UserRole, password: string) => { success: boolean; id?: string; error?: string };
  login: (id: string, password: string) => boolean;
  logout: () => void;
  toggleDemo: () => void;
  setQrLinked: (v: boolean) => void;
  setIsFullscreen: (v: boolean) => void;
  addViolation: (violationType?: string) => void;
  logSuspiciousActivity: (violationType: string) => void;
  beginExamSession: () => string;
  addLog: (type: LogEntry['type'], message: string, module: string) => void;
  addExam: (exam: Omit<Exam, 'id' | 'status'>) => void;
  updateExam: (id: string, exam: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  addResult: (result: Omit<ExamResult, 'submittedAt'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function generateId(role: UserRole, count: number): string {
  const prefix = role === 'student' ? 'stud' : role === 'teacher' ? 'tea' : 'admin';
  return `${prefix}${(100 + count).toString()}`;
}

// Seed data
const seedUsers: UserProfile[] = [
  { id: 'stud100', name: 'Alice Johnson', role: 'student', password: 'pass123' },
  { id: 'stud101', name: 'Bob Smith', role: 'student', password: 'pass123' },
  { id: 'stud102', name: 'Charlie Lee', role: 'student', password: 'pass123' },
  { id: 'tea100', name: 'Dr. Sarah Green', role: 'teacher', password: 'pass123' },
  { id: 'admin100', name: 'System Admin', role: 'admin', password: 'admin123' },
];

const seedExams: Exam[] = [
  buildSoftwareEngineeringDesignExam(),
  {
    id: '2',
    title: 'Physics Midterm',
    duration: 45,
    status: 'completed',
    questions: [
      { id: 'q1', text: 'What is Newton\'s first law?', options: ['Inertia', 'Gravity', 'Force', 'Motion'], correct: 0 },
    ],
    scheduledStart: new Date(Date.now() - 7200000),
    scheduledEnd: new Date(Date.now() - 3600000),
  },
];

const seedResults: ExamResult[] = [
  { examId: '2', examTitle: 'Physics Midterm', studentId: 'stud100', studentName: 'Alice Johnson', score: 85, total: 100, submittedAt: new Date(Date.now() - 3600000), violations: 0, attentionScore: 98 },
  { examId: '2', examTitle: 'Physics Midterm', studentId: 'stud101', studentName: 'Bob Smith', score: 72, total: 100, submittedAt: new Date(Date.now() - 3500000), violations: 2, attentionScore: 78 },
  { examId: '2', examTitle: 'Physics Midterm', studentId: 'stud102', studentName: 'Charlie Lee', score: 91, total: 100, submittedAt: new Date(Date.now() - 3400000), violations: 1, attentionScore: 88 },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const currentUserRef = useRef<UserProfile | null>(null);

  const [state, setState] = useState<AppState>({
    isLoggedIn: false,
    currentUser: null,
    users: seedUsers,
    demoMode: false,
    qrLinked: false,
    isFullscreen: false,
    fullscreenViolations: 0,
    logs: [],
    exams: seedExams,
    results: seedResults,
  });

  currentUserRef.current = state.currentUser;

  const addLog = useCallback((type: LogEntry['type'], message: string, module: string) => {
    setState(s => ({
      ...s,
      logs: [{ id: Date.now().toString(), timestamp: new Date(), type, message, module }, ...s.logs].slice(0, 200),
    }));
  }, []);

  const register = useCallback((name: string, role: UserRole, password: string) => {
    let result = { success: false, id: '', error: '' };
    setState(s => {
      const roleUsers = s.users.filter(u => u.role === role);
      const id = generateId(role, roleUsers.length);
      if (s.users.find(u => u.name.toLowerCase() === name.toLowerCase() && u.role === role)) {
        result = { success: false, id: '', error: 'User already exists with this name and role' };
        return s;
      }
      const newUser: UserProfile = { id, name, role, password };
      result = { success: true, id, error: '' };
      return { ...s, users: [...s.users, newUser] };
    });
    if (result.success) addLog('success', `New ${role} registered: ${result.id}`, 'Registration');
    return result;
  }, [addLog]);

  const login = useCallback((id: string, password: string) => {
    const s = state;
    const user = s.users.find(u => u.id === id && u.password === password);
    if (user) {
      setState(prev => ({ ...prev, isLoggedIn: true, currentUser: user }));
      addLog('success', `User "${user.name}" (${user.role}) logged in`, 'SecureAccess');
      return true;
    }
    addLog('error', `Failed login attempt for ID "${id}"`, 'SecureAccess');
    return false;
  }, [state.users, addLog]);

  const logout = useCallback(() => {
    stopAttentionPrompts();
    sessionStorage.removeItem(EXAM_SESSION_STORAGE_KEY);
    setState(s => ({ ...s, isLoggedIn: false, currentUser: null, qrLinked: false, isFullscreen: false }));
    addLog('info', 'User logged out', 'SecureAccess');
  }, [addLog]);

  const toggleDemo = useCallback(() => {
    setState(s => ({ ...s, demoMode: !s.demoMode }));
  }, []);

  const setQrLinked = useCallback((v: boolean) => {
    setState(s => ({ ...s, qrLinked: v }));
    addLog(v ? 'success' : 'warning', v ? 'Secondary device linked' : 'Device disconnected', 'QRVerification');
  }, [addLog]);

  const setIsFullscreen = useCallback((v: boolean) => {
    setState(s => ({ ...s, isFullscreen: v }));
  }, []);

  const beginExamSession = useCallback(() => initExamSession(), []);

  const addViolation = useCallback((violationType = 'Fullscreen exited') => {
    saveSecureLog({
      user: currentUserRef.current?.id ?? null,
      violationType,
    });
    setState(s => ({ ...s, fullscreenViolations: s.fullscreenViolations + 1 }));
    addLog('warning', 'Fullscreen violation detected', 'FullscreenMode');
  }, [addLog]);

  const logSuspiciousActivity = useCallback((violationType: string) => {
    saveSecureLog({
      user: currentUserRef.current?.id ?? null,
      violationType,
    });
    addLog('warning', `Suspicious activity: ${violationType}`, 'Security');
  }, [addLog]);

  const addExam = useCallback((exam: Omit<Exam, 'id' | 'status'>) => {
    const id = Date.now().toString();
    setState(s => ({ ...s, exams: [...s.exams, { ...exam, id, status: 'upcoming' }] }));
    addLog('success', `Exam "${exam.title}" created`, 'ExamCreation');
  }, [addLog]);

  const updateExam = useCallback((id: string, exam: Partial<Exam>) => {
    setState(s => ({ ...s, exams: s.exams.map(e => e.id === id ? { ...e, ...exam } : e) }));
    addLog('info', `Exam updated`, 'ExamCreation');
  }, [addLog]);

  const deleteExam = useCallback((id: string) => {
    setState(s => ({ ...s, exams: s.exams.filter(e => e.id !== id) }));
    addLog('warning', `Exam deleted`, 'ExamCreation');
  }, [addLog]);

  const addResult = useCallback((result: Omit<ExamResult, 'submittedAt'>) => {
    setState(s => ({ ...s, results: [...s.results, { ...result, submittedAt: new Date() }] }));
    addLog('success', `Result submitted for ${result.studentName}`, 'ExamSubmission');
  }, [addLog]);

  return (
    <AppContext.Provider value={{
      ...state,
      register, login, logout, toggleDemo, setQrLinked, setIsFullscreen,
      addViolation, logSuspiciousActivity, beginExamSession, addLog, addExam, updateExam, deleteExam, addResult,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
