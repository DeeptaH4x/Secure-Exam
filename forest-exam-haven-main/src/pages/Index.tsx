import { Routes, Route } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import Dashboard from '@/components/Dashboard';
import SecureAccess from '@/components/SecureAccess';
import QRVerification from '@/components/QRVerification';
import FullscreenMode from '@/components/FullscreenMode';
import AutoSubmitTimer from '@/components/AutoSubmitTimer';
import ExamScheduler from '@/components/ExamScheduler';
import ExamCreation from '@/components/ExamCreation';
import StudentExamSession from '@/components/StudentExamSession';
import Fireflies from '@/components/Fireflies';
import SuspiciousActivityLogger from '@/components/SuspiciousActivityLogger';
import forestBg from '@/assets/forest-bg.jpg';

export default function Index() {
  return (
    <SidebarProvider>
      <SuspiciousActivityLogger />
      <div className="min-h-screen flex w-full relative">
        {/* Background */}
        <div className="fixed inset-0 z-0">
          <img src={forestBg} alt="" className="w-full h-full object-cover opacity-15" width={1920} height={1080} />
          <div className="absolute inset-0 bg-background/80" />
        </div>

        <Fireflies count={12} />

        <AppSidebar />

        <div className="flex-1 flex flex-col relative z-10">
          <header className="h-12 flex items-center border-b border-border/50 backdrop-blur-sm bg-background/30">
            <SidebarTrigger className="ml-3" />
            <span className="ml-3 font-pixel text-[9px] text-muted-foreground">🌲 FOREST MODE</span>
          </header>
          <main className="flex-1 p-6 overflow-y-auto">
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="secure-access" element={<SecureAccess />} />
              <Route path="qr-verification" element={<QRVerification />} />
              <Route path="fullscreen" element={<FullscreenMode />} />
              <Route path="auto-submit" element={<AutoSubmitTimer />} />
              <Route path="scheduler" element={<ExamScheduler />} />
              <Route path="exam-creation" element={<ExamCreation />} />
              <Route path="student-exam/:examId" element={<StudentExamSession />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
