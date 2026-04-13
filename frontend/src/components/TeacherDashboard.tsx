import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Calendar, Plus, Edit2, CheckCircle, Clock } from 'lucide-react';
import type { TimetableEntry } from '../api';

export const TeacherDashboard: FC<{ teacherId: string }> = ({ teacherId }) => {
    const [schedules, setSchedules] = useState<TimetableEntry[]>([]);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        // Fetch all schedules for this teacher
        fetch(`/api/teachers/schedules/all?teacher_id=${teacherId}`)
            .then(r => r.json())
            .then(data => setSchedules(data.schedules || []))
            .catch(console.error);
    }, [teacherId]);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-foreground">Teacher Dashboard</h2>
                    <p className="text-muted-foreground mt-1">Manage your course schedules and sections</p>
                </div>
                <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="glass px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors flex items-center gap-2 border border-white/5"
                >
                    {isEditing ? <CheckCircle size={18} className="text-emerald-500" /> : <Edit2 size={18} className="text-primary" />}
                    {isEditing ? 'Done Editing' : 'Update Schedules'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {days.map((dayName, dayIdx) => {
                    const daySchedules = schedules.filter(s => s.day_of_week === dayIdx).sort((a, b) => a.start_time.localeCompare(b.start_time));
                    
                    return (
                        <div key={dayIdx} className="glass-card rounded-3xl p-6 min-h-[400px] flex flex-col relative overflow-hidden">
                            {/* Day Header */}
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                                <h3 className="text-xl font-bold text-foreground">{dayName}</h3>
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground text-xs font-bold">
                                    {daySchedules.length}
                                </div>
                            </div>

                            {/* Schedule Cards */}
                            <div className="flex-1 space-y-4">
                                {daySchedules.length > 0 ? (
                                    daySchedules.map((entry) => (
                                        <div key={entry.id} className="bg-white/5 rounded-2xl p-4 border border-white/10 relative group">
                                            {isEditing && (
                                                <button className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                                    ×
                                                </button>
                                            )}
                                            <p className="font-bold text-foreground text-base mb-1 block truncate">
                                                {entry.subjects?.name || 'Subject'}
                                            </p>
                                            <div className="flex justify-between items-center text-xs text-muted-foreground font-medium mb-2">
                                                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                                                    {entry.subjects?.code}
                                                </span>
                                                <span>Room {entry.room || 'TBA'}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Clock size={12} />
                                                {entry.start_time.slice(0,5)} - {entry.end_time.slice(0,5)}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-muted/30">
                                        <Calendar size={40} className="mb-2" />
                                        <p className="text-sm font-medium">No classes</p>
                                    </div>
                                )}
                            </div>

                            {/* Add Button */}
                            {isEditing && (
                                <button className="mt-4 w-full py-3 border-2 border-dashed border-white/20 rounded-2xl text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors flex items-center justify-center gap-2 text-sm font-bold">
                                    <Plus size={16} /> Add Class
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
