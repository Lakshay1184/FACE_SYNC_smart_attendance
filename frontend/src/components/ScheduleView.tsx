import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { faceApi } from '../api';
import type { TimetableEntry } from '../api';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const colors = ["#5b8def", "#36c6dd", "#ff545a", "#9d7cfa", "#f59e0b", "#10b981", "#ec4899"];

export const ScheduleView: FC = () => {
    const [schedules, setSchedules] = useState<TimetableEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const jsDay = new Date().getDay();
    const today = jsDay === 0 ? 6 : jsDay - 1; // Convert JS day to backend day
    const [selectedDay, setSelectedDay] = useState(today);

    useEffect(() => {
        setLoading(true);
        faceApi.getSchedules(selectedDay)
            .then(setSchedules)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [selectedDay]);

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-foreground">Weekly Schedule</h2>
                <p className="text-muted mt-1">Your class timetable for the week</p>
            </div>

            {/* Day Tabs */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                {dayNames.slice(0, 5).map((day, idx) => (
                    <button
                        key={day}
                        onClick={() => setSelectedDay(idx)}
                        className={`px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 whitespace-nowrap ${
                            selectedDay === idx
                                ? 'bg-primary text-background shadow-[0_0_15px_rgba(var(--primary),0.4)]'
                                : 'bg-white/[0.03] text-muted-foreground hover:text-foreground hover:bg-white/[0.08] border border-white/5'
                        }`}
                    >
                        {day}
                        {idx === today && <span className="ml-1.5 text-[10px] opacity-70">(Today)</span>}
                    </button>
                ))}
            </div>

            {/* Schedule Cards */}
            {loading ? (
                <div className="text-center py-16">
                    <span className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block" />
                </div>
            ) : schedules.length > 0 ? (
                <div className="space-y-4">
                    {schedules.map((entry, idx) => (
                        <div
                            key={entry.id}
                            className="glass-card rounded-[2rem] shadow-2xl hover:shadow-[0_0_30px_rgba(var(--primary),0.15)] transition-all duration-300 p-6 flex items-center gap-6 group hover:scale-[1.01]"
                        >
                            {/* Color stripe */}
                            <div
                                className="w-1.5 h-16 rounded-full flex-shrink-0"
                                style={{ backgroundColor: colors[idx % colors.length] }}
                            />

                            {/* Time */}
                            <div className="text-center min-w-[80px]">
                                <p className="text-lg font-bold text-foreground">{entry.start_time?.slice(0, 5)}</p>
                                <p className="text-xs text-muted font-medium">{entry.end_time?.slice(0, 5)}</p>
                            </div>

                            {/* Subject Info */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-foreground text-base truncate">
                                    {entry.subjects?.name || 'Unknown Subject'}
                                </h3>
                                <div className="flex items-center gap-4 mt-1.5">
                                    <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                                        {entry.subjects?.code || '—'}
                                    </span>
                                    <span className="text-sm text-muted-foreground font-medium flex items-center gap-1">
                                        <Clock size={12} /> 1 hour
                                    </span>
                                </div>
                            </div>

                            {/* Teacher */}
                            <div className="text-right flex-shrink-0">
                                <p className="text-sm font-semibold text-foreground">{entry.teachers?.name || '—'}</p>
                                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 justify-end">
                                    <MapPin size={10} /> Room {entry.room || '—'}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass-card rounded-[2rem] shadow-card p-16 text-center">
                    <Clock className="text-muted/20 mx-auto mb-4" size={56} />
                    <p className="text-foreground font-semibold text-lg mb-1">No classes on {dayNames[selectedDay]}</p>
                    <p className="text-muted text-sm">Enjoy your free day!</p>
                </div>
            )}
        </div>
    );
};
