import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import type { ViewType } from './components/Sidebar';
import { Header } from './components/Header';
import { RightPanel } from './components/RightPanel';
import { TimeSpendingChart } from './components/TimeSpendingChart';
import { CourseStatistics, QuickStatsBox } from './components/CourseStatistics';
import { AttendanceRecords } from './components/AttendanceRecords';
import { DailyPunchRecord } from './components/DailyPunchRecord';
import { ScheduleView } from './components/ScheduleView';
import { AttendanceModal } from './components/AttendanceModal';
import { Login } from './components/Login';
import { TeacherDashboard } from './components/TeacherDashboard';
import { faceApi } from './api';

export type UserRole = 'student' | 'teacher' | null;

function App() {
  const [userRole, setUserRole] = useState<UserRole>(localStorage.getItem('userRole') as UserRole);
  const [userId, setUserId] = useState<string | null>(localStorage.getItem('userId'));
  const [userName, setUserName] = useState<string>(localStorage.getItem('userName') || 'User');
  
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [activeSubjectCode, setActiveSubjectCode] = useState<string | null>(null);

  const handleLoginSuccess = (role: 'student' | 'teacher', id: string, name: string) => {
      localStorage.setItem('userRole', role);
      localStorage.setItem('userId', id);
      localStorage.setItem('userName', name);
      setUserRole(role);
      setUserId(id);
      setUserName(name);
  };

  const handleLogout = () => {
      localStorage.clear();
      setUserRole(null);
      setUserId(null);
      setUserName('User');
      setActiveView('dashboard');
  };

  // Poll for active attendance windows (Students Only)
  useEffect(() => {
    if (userRole !== 'student' || !userId) return;

    const checkWindows = async () => {
      try {
        const schedules = await faceApi.getSchedules();
        const subjectCodes = new Set<string>();
        schedules.forEach(s => {
          if (s.subjects?.code) subjectCodes.add(s.subjects.code);
        });
        
        for (const code of subjectCodes) {
          try {
            const res = await faceApi.checkActiveWindow(code);
            if (res.has_active_window) {
              setActiveSubjectCode(code);
              return;
            }
          } catch { /* skip */ }
        }
        setActiveSubjectCode(null);
      } catch { /* ignore */ }
    };

    checkWindows();
    const interval = setInterval(checkWindows, 15000);
    return () => clearInterval(interval);
  }, [userRole, userId]);


  // ── ROUTING ──
  if (!userRole || !userId) {
      return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // ── TEACHER VIEW ──
  if (userRole === 'teacher') {
      return (
          <div className="flex h-screen bg-background overflow-hidden font-sans text-foreground">
             <div className="flex-1 flex flex-col h-screen overflow-y-auto hide-scrollbar">
                <div className="flex-1 p-10 max-w-[1400px] mx-auto w-full">
                   <Header studentName={userName.split(' ')[0]} onLogout={handleLogout} />
                   <TeacherDashboard teacherId={userId} />
                </div>
             </div>
          </div>
      );
  }

  // ── STUDENT VIEW ──
  const renderMainContent = () => {
    switch (activeView) {
      case 'punch':
        return (
          <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
            <Header studentName={userName.split(' ')[0]} onLogout={handleLogout} />
            <DailyPunchRecord studentId={userId} />
          </div>
        );
      case 'attendance':
        return (
          <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
            <Header studentName={userName.split(' ')[0]} onLogout={handleLogout} />
            <AttendanceRecords studentId={userId} />
          </div>
        );
      case 'schedule':
        return (
          <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
            <Header studentName={userName.split(' ')[0]} onLogout={handleLogout} />
            <ScheduleView />
          </div>
        );
      default: // dashboard
        return (
          <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
            <Header studentName={userName.split(' ')[0]} onLogout={handleLogout} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2">
                <TimeSpendingChart studentId={userId} />
              </div>
              <div className="lg:col-span-1">
                <QuickStatsBox studentId={userId} />
              </div>
            </div>
            <div className="mb-8">
              <AttendanceRecords studentId={userId} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              <CourseStatistics studentId={userId} />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans text-foreground">
      <Sidebar activeView={activeView} onNavigate={setActiveView} userName={userName} />
      
      <main className="flex-1 flex flex-col h-screen overflow-y-auto hide-scrollbar relative z-10">
        {renderMainContent()}
      </main>

      {/* Only show right panel on dashboard */}
      {activeView === 'dashboard' && (
        <RightPanel />
      )}

      {activeSubjectCode && (
        <AttendanceModal subjectCode={activeSubjectCode} />
      )}
    </div>
  );
}

export default App;
