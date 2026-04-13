import type { FC } from 'react';
import { LayoutDashboard, CalendarCheck, BarChart3, Clock } from 'lucide-react';

export type ViewType = 'dashboard' | 'punch' | 'attendance' | 'schedule';

const navItems: { icon: typeof LayoutDashboard; label: string; view: ViewType }[] = [
  { icon: LayoutDashboard, label: 'Dashboard', view: 'dashboard' },
  { icon: CalendarCheck, label: 'Punch Record', view: 'punch' },
  { icon: BarChart3, label: 'Attendance', view: 'attendance' },
  { icon: Clock, label: 'Schedule', view: 'schedule' },
];

export const Sidebar: FC<{ activeView: ViewType; onNavigate: (view: ViewType) => void; userName?: string }> = ({ activeView, onNavigate, userName = 'Student' }) => {
  return (
    <div className="w-20 bg-slate-950 border-r border-slate-800 h-screen flex flex-col items-center py-8 shadow-2xl z-20 flex-shrink-0">
      {/* Logo */}
      <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-amber-400 rounded-2xl flex items-center justify-center mb-10 shadow-lg shadow-cyan-500/20 hover:scale-110 transition-transform cursor-pointer">
        <span className="text-slate-950 font-bold text-lg">FR</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-3 flex-1">
        {navItems.map(({ icon: Icon, label, view }) => {
          const isActive = activeView === view;
          return (
            <button
              key={view}
              title={label}
              onClick={() => onNavigate(view)}
              className={`p-3 rounded-xl transition-all duration-300 group relative ${
                isActive
                  ? 'bg-primary text-background shadow-[0_0_20px_rgba(var(--primary),0.4)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Icon size={22} />
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-1.5 h-6 bg-primary rounded-full" />}
              {/* Tooltip */}
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-lg z-50">
                {label}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom avatar */}
      <div className="mt-auto relative group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-pink-200 flex items-center justify-center text-primary font-bold text-sm cursor-pointer hover:scale-110 transition-transform">
          {userName.charAt(0).toUpperCase()}
        </div>
        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-lg z-50">
          {userName}
        </div>
      </div>
    </div>
  );
};
