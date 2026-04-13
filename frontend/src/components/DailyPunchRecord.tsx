import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { CalendarCheck, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE } from '../api';

interface PunchEntry {
    id: string;
    subject_id: string;
    status: 'present' | 'absent';
    date: string;
    marked_at: string | null;
    subject_name?: string;
    subject_code?: string;
}

export const DailyPunchRecord: FC<{ studentId: string }> = ({ studentId }) => {
    const [records, setRecords] = useState<PunchEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        setLoading(true);
        fetch(`${API_BASE}/students/${studentId}/punch-records?date=${selectedDate}`)
            .then(r => r.json())
            .then(data => {
                setRecords(data.records || []);
            })
            .catch(() => {
                setRecords([]);
            })
            .finally(() => setLoading(false));
    }, [studentId, selectedDate]);

    const changeDate = (offset: number) => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + offset);
        setSelectedDate(d.toISOString().split('T')[0]);
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    };

    const isToday = selectedDate === new Date().toISOString().split('T')[0];

    const presentCount = records.filter(r => r.status === 'present').length;
    const absentCount = records.filter(r => r.status === 'absent').length;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Daily Punch Record</h2>
                    <p className="text-muted mt-1">Your class-by-class attendance log</p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3 bg-primary/10 text-primary px-4 py-2 rounded-xl border border-primary/20">
                        <CheckCircle size={18} />
                        <span className="font-bold">{presentCount}</span>
                        <span className="text-sm">Present</span>
                    </div>
                    <div className="flex items-center gap-3 bg-red-500/10 text-red-500 px-4 py-2 rounded-xl border border-red-500/20">
                        <XCircle size={18} />
                        <span className="font-bold">{absentCount}</span>
                        <span className="text-sm">Absent</span>
                    </div>
                </div>
            </div>

            {/* Date Selector */}
            <div className="flex items-center justify-center gap-4 mb-8">
                <button onClick={() => changeDate(-1)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <div className="text-center min-w-[260px]">
                    <p className="font-bold text-foreground text-lg">{formatDate(selectedDate)}</p>
                    {isToday && <span className="text-xs bg-primary/10 text-primary px-3 py-0.5 rounded-full font-semibold">Today</span>}
                </div>
                <button onClick={() => changeDate(1)} disabled={isToday} className="p-2 hover:bg-white/5 rounded-xl transition-colors disabled:opacity-30">
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Records */}
            {loading ? (
                <div className="text-center py-16">
                    <span className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block" />
                </div>
            ) : records.length > 0 ? (
                <div className="glass-card rounded-[2rem] shadow-card overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Subject</th>
                                <th className="text-left py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Code</th>
                                <th className="text-center py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                                <th className="text-right py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Punched At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map((rec, idx) => (
                                <tr key={rec.id || idx} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                                    <td className="py-4 px-6 font-semibold text-foreground text-sm">{rec.subject_name || '—'}</td>
                                    <td className="py-4 px-6 text-muted text-sm font-medium">{rec.subject_code || '—'}</td>
                                    <td className="py-4 px-6 text-center">
                                        {rec.status === 'present' ? (
                                            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1.5 rounded-lg border border-primary/20">
                                                <CheckCircle size={13} /> Present
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-500 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-500/20">
                                                <XCircle size={13} /> Absent
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6 text-right text-muted text-sm">
                                        {rec.marked_at ? new Date(rec.marked_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="glass-card rounded-[2rem] shadow-card p-16 text-center">
                    <CalendarCheck className="text-muted/20 mx-auto mb-4" size={56} />
                    <p className="text-foreground font-semibold text-lg mb-1">No records for this date</p>
                    <p className="text-muted text-sm">Attendance records will appear here once classes are conducted.</p>
                </div>
            )}
        </div>
    );
};
