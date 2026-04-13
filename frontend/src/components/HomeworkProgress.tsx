import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { ChevronRight } from 'lucide-react';
import { faceApi } from '../api';
import type { StudentStats } from '../api';

const HomeworkTask: FC<{ progress: number; title: string; tasks: string; color: string }> = ({ progress, title, tasks, color }) => (
    <div className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-colors duration-300 cursor-pointer group">
        <div className="relative w-12 h-12 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-12 h-12 rotate-[-90deg]">
                <path
                    className="text-white/10"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                />
                <path
                    className="transition-all duration-1000 ease-out"
                    style={{ color, strokeDasharray: `${progress}, 100` }}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-[10px] font-bold" style={{color}}>{progress}%</span>
            </div>
        </div>
        
        <div className="flex-1">
            <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{title}</h4>
            <p className="text-xs text-muted font-medium mt-0.5">{tasks}</p>
        </div>
        
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground group-hover:bg-white/10 group-hover:text-primary transition-all">
            <ChevronRight size={18} />
        </div>
    </div>
);

export const HomeworkProgress: FC<{ studentId: string }> = ({ studentId }) => {
    const [stats, setStats] = useState<StudentStats | null>(null);

    useEffect(() => {
        faceApi.getStudentStats(studentId).then(setStats).catch(console.error);
    }, [studentId]);

    const colors = ["#5b8def", "#36c6dd", "#ff545a", "#9d7cfa"];

    return (
        <div className="glass-card p-6 rounded-[2rem] shadow-card flex flex-col h-full hover:shadow-[0_0_30px_rgba(var(--primary),0.15)] transition-all duration-300">
            <h3 className="text-foreground font-semibold mb-2">Subject Progress</h3>
            
            <div className="flex-1 flex flex-col justify-center space-y-2 mt-4 overflow-y-auto hide-scrollbar">
                {stats?.subjects?.map((subj, idx) => (
                    <HomeworkTask 
                        key={subj.subject_id}
                        progress={Math.round(subj.attendance_percentage)} 
                        title={subj.subject_name} 
                        tasks={`${subj.present_count} / ${subj.total_classes} Classes Attended`} 
                        color={colors[idx % colors.length]} 
                    />
                ))}
                {!stats?.subjects?.length && (
                    <p className="text-sm text-muted text-center py-4">No subjects enrolled yet.</p>
                )}
            </div>
        </div>
    )
}
