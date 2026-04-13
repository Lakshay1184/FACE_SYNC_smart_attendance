import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import { faceApi } from '../api';
import type { TimetableEntry } from '../api';

export const RightPanel: FC = () => {
  const [schedules, setSchedules] = useState<TimetableEntry[]>([]);
  
  const jsDay = new Date().getDay();
  const backendDay = jsDay === 0 ? 6 : jsDay - 1;

  useEffect(() => {
    faceApi.getSchedules(backendDay).then(setSchedules).catch(console.error);
  }, [backendDay]);

  const colors = ["#00d2ff", "#ffb800", "#9d7cfa", "#36c6dd"];
  const studentName = localStorage.getItem('userName') || 'Student';
  const studentId = localStorage.getItem('userId') || '';

  const [semester, setSemester] = useState<string>('—');
  const [section, setSection] = useState<string>('—');

  useEffect(() => {
    if (studentId) {
      fetch(`/api/students/${studentId}`)
        .then(r => r.json())
        .then(data => {
          if (data.semester) setSemester(String(data.semester));
          if (data.section) setSection(data.section);
        })
        .catch(console.error);
    }
  }, [studentId]);

  return (
    <div className="w-80 glass-card border-l border-white/10 h-screen flex flex-col pt-8 pb-6 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10 flex-shrink-0">
      {/* Profile Section */}
      <div className="px-8 mb-8 text-center relative">
        <div className="absolute right-8 top-0">
           <button className="flex items-center gap-1 text-xs text-muted-foreground font-medium hover:text-foreground transition-colors">
               <Edit2 size={12}/> Edit
           </button>
        </div>
        
        <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary/20 to-amber-400/20 rounded-full p-1 mb-3 relative group overflow-hidden">
            <div className="absolute inset-0 border-2 border-primary rounded-full animate-pulse opacity-50" />
            <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center text-background text-2xl font-bold">
                {studentName.charAt(0).toUpperCase()}
            </div>
        </div>
        
        <h2 className="text-lg font-bold text-foreground mb-0.5">{studentName}</h2>
        <p className="text-sm text-muted-foreground font-medium">Student</p>

        <div className="flex justify-between mt-6 py-4 border-t border-b border-white/10">
            <div className="text-center group cursor-pointer">
                <p className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{semester}</p>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Semester</p>
            </div>
            <div className="w-px bg-white/10" />
            <div className="text-center group cursor-pointer">
                <p className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{section}</p>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Section</p>
            </div>
            <div className="w-px bg-white/10" />
            <div className="text-center group cursor-pointer">
                <p className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{schedules.length}</p>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Classes</p>
            </div>
        </div>
      </div>

      {/* Calendar Strip */}
      <div className="px-8 mb-10">
        <div className="flex items-center justify-between font-semibold text-foreground mb-4">
             <button className="p-1 hover:bg-white/10 rounded-lg transition-colors"><ChevronLeft size={16}/></button>
             <span>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
             <button className="p-1 hover:bg-white/10 rounded-lg transition-colors"><ChevronRight size={16}/></button>
        </div>
        
        <div className="flex justify-between gap-2 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => {
                const d = new Date();
                d.setDate(d.getDate() - 2 + i);
                const isSelected = i === 2;
                return (
                    <div 
                        key={i} 
                        className={`flex flex-col items-center p-3 rounded-2xl cursor-pointer transition-all duration-300 ${
                            isSelected 
                            ? 'bg-primary text-background shadow-[0_0_15px_rgba(var(--primary),0.4)] scale-105' 
                            : 'text-foreground hover:bg-white/5'
                        }`}
                    >
                        <span className="text-xs font-semibold mb-1 opacity-70">
                            {d.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span className="text-base font-bold">{d.getDate()}</span>
                    </div>
                );
            })}
        </div>
      </div>

      {/* Today's Classes */}
      <div className="px-8 flex-1 overflow-y-auto hide-scrollbar pb-4">
          <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-foreground">Today's Classes</h3>
              <button className="p-1 hover:bg-white/10 rounded-lg transition-colors"><ChevronRight size={16}/></button>
          </div>
          
          <div className="space-y-4">
              {schedules.map((schedule, idx) => (
                  <div key={schedule.id} className="flex gap-4 items-start group cursor-pointer p-2 -mx-2 rounded-xl hover:bg-white/5 transition-colors">
                      <span className="text-sm font-semibold text-foreground mt-0.5 whitespace-nowrap min-w-[40px] text-right">
                          {schedule.start_time?.slice(0, 5)}
                      </span>
                      <div 
                          className="h-10 w-1 rounded-full flex-shrink-0" 
                          style={{
                              backgroundColor: colors[idx % colors.length], 
                              boxShadow: `0 0 8px ${colors[idx % colors.length]}88`
                          }} 
                      />
                      <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                              {schedule.subjects?.name || 'Unknown Class'}
                          </p>
                          <p className="text-xs text-muted-foreground font-medium mt-1 truncate">
                              {schedule.teachers?.name || 'In Person'}
                          </p>
                      </div>
                  </div>
              ))}

              {!schedules.length && (
                  <p className="text-sm text-muted-foreground text-center py-4">No classes scheduled for today.</p>
              )}
          </div>
      </div>
    </div>
  );
};
