import type { FC } from 'react';
import { Search, Bell, LogOut } from 'lucide-react';

export const Header: FC<{ studentName: string; onLogout?: () => void }> = ({ studentName, onLogout }) => {
  return (
    <div className="flex items-center justify-between mb-10">
      <div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          Welcome back, <span className="bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent">{studentName}</span> 👋
        </h1>
        <p className="text-muted font-medium mt-1">Here's your attendance dashboard for today.</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="pl-10 pr-4 py-3 glass-card border border-white/10 rounded-xl text-sm text-foreground w-52 focus:w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-card transition-all duration-300"
          />
        </div>
        
        <button className="relative p-3 glass-card rounded-xl shadow-card hover:shadow-lg transition-all group border border-white/10">
          <Bell size={20} className="text-foreground group-hover:text-primary transition-colors" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full animate-pulse" />
        </button>

        {onLogout && (
          <button 
            onClick={onLogout}
            className="p-3 glass-card rounded-xl shadow-card hover:shadow-lg hover:bg-red-500/10 transition-all group border border-white/10"
            title="Logout & Reset"
          >
            <LogOut size={20} className="text-muted group-hover:text-red-500 transition-colors" />
          </button>
        )}
      </div>
    </div>
  );
};
