import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { BookOpen, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { faceApi } from '../api';
import type { StudentStats } from '../api';

export const AttendanceRecords: FC<{ studentId: string }> = ({ studentId }) => {
    const [stats, setStats] = useState<StudentStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        faceApi.getStudentStats(studentId)
            .then(setStats)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [studentId]);

    const getStatusColor = (pct: number) => {
        if (pct >= 75) return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: TrendingUp };
        if (pct >= 50) return { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', icon: AlertTriangle };
        return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: TrendingDown };
    };

    const colors = ["#5b8def", "#36c6dd", "#ff545a", "#9d7cfa", "#f59e0b", "#10b981", "#ec4899", "#6366f1"];

    if (loading) {
        return (
            <div className="glass-card p-8 rounded-[2rem] shadow-card">
                <div className="animate-pulse space-y-4">
                    <div className="h-6 bg-white/10 rounded w-48" />
                    <div className="h-32 bg-white/5 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-8 rounded-[2rem] shadow-card hover:shadow-[0_0_30px_rgba(var(--primary),0.15)] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-foreground">Attendance Records</h3>
                    <p className="text-sm text-muted mt-0.5">Subject-wise attendance percentage</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-2xl font-bold text-foreground">{stats?.overall_percentage ?? 0}%</p>
                        <p className="text-xs text-muted font-medium">Overall</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <BookOpen className="text-primary" size={22} />
                    </div>
                </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mb-6">
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary to-pink-400 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${stats?.overall_percentage ?? 0}%` }}
                    />
                </div>
                <div className="flex justify-between mt-1.5">
                    <span className="text-xs text-muted">{stats?.total_present ?? 0} present</span>
                    <span className="text-xs text-muted">{stats?.total_classes ?? 0} total classes</span>
                </div>
            </div>

            {/* Subject-wise breakdown */}
            <div className="space-y-3">
                {stats?.subjects?.map((subj, idx) => {
                    const pct = Math.round(subj.attendance_percentage);
                    const status = getStatusColor(pct);
                    const StatusIcon = status.icon;
                    return (
                        <div
                            key={subj.subject_id}
                            className={`flex items-center gap-4 p-4 rounded-xl border ${status.border} ${status.bg} transition-all duration-300 hover:scale-[1.01]`}
                        >
                            <div
                                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                                style={{ backgroundColor: colors[idx % colors.length] }}
                            >
                                {subj.subject_code?.slice(0, 2)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <p className="font-semibold text-foreground text-sm truncate">{subj.subject_name}</p>
                                    <span className={`text-sm font-bold ${status.text} flex items-center gap-1`}>
                                        <StatusIcon size={14} />
                                        {pct}%
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-700"
                                            style={{ width: `${pct}%`, backgroundColor: colors[idx % colors.length] }}
                                        />
                                    </div>
                                    <span className="text-xs text-muted font-medium whitespace-nowrap">
                                        {subj.present_count}/{subj.total_classes}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {!stats?.subjects?.length && (
                    <div className="text-center py-8">
                        <BookOpen className="text-muted/30 mx-auto mb-3" size={40} />
                        <p className="text-muted font-medium">No attendance records yet.</p>
                        <p className="text-muted/70 text-sm mt-1">Records will appear once attendance is marked.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
