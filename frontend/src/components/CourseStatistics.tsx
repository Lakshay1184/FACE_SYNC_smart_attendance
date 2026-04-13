import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Calendar, Trophy, GraduationCap } from 'lucide-react';
import { faceApi } from '../api';
import type { StudentStats } from '../api';

export const CourseStatistics: FC<{ studentId: string }> = ({ studentId }) => {
  const [stats, setStats] = useState<StudentStats | null>(null);

  useEffect(() => {
    faceApi.getStudentStats(studentId).then(setStats).catch(console.error);
  }, [studentId]);

  // Calculate slices based on real data
  const total = stats?.total_classes || 0;
  const present = stats?.total_present || 0;
  const inProgress = Math.floor((total - present) * 0.3); // mock 'in progress' based on remaining
  const incomplete = (total - present) - inProgress;

  const data = [
    { name: 'Completed', value: present || 30, color: '#00d2ff' },
    { name: 'In Progress', value: inProgress || 20, color: '#ffb800' },
    { name: 'Incomplete', value: incomplete || 50, color: 'rgba(255,255,255,0.05)' },
  ];

  return (
    <div className="glass-card p-6 rounded-[2rem] shadow-card flex flex-col h-full hover:shadow-[0_0_30px_rgba(var(--primary),0.15)] transition-all duration-300">
      <h3 className="text-foreground font-semibold mb-6">Course Statistics</h3>
      
      <div className="flex items-center justify-between flex-1 relative">
        <div className="h-[140px] w-[140px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
                cornerRadius={10}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Inner text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-foreground">{stats?.subjects?.length || 2}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted font-medium mt-0.5 text-center leading-tight">Total<br/>Courses</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-white/10 mt-1.5 shadow-[0_0_8px_rgba(255,255,255,0.1)]" />
            <div>
              <p className="text-xs text-muted font-medium">Incomplete</p>
              <p className="text-sm font-bold text-foreground">
                {total ? Math.round((incomplete/total)*100) : 40}%
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00d2ff] mt-1.5 shadow-[0_0_12px_rgba(0,210,255,0.4)]" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">Completed</p>
              <p className="text-sm font-bold text-foreground">
                {stats?.overall_percentage || 30}%
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffb800] mt-1.5 shadow-[0_0_12px_rgba(255,184,0,0.4)]" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">In progress</p>
              <p className="text-sm font-bold text-foreground">
                 {total ? Math.round((inProgress/total)*100) : 20}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const QuickStatsBox: FC<{ studentId: string }> = ({ studentId }) => {
    const [stats, setStats] = useState<StudentStats | null>(null);
    useEffect(() => {
        faceApi.getStudentStats(studentId).then(setStats).catch(console.error);
    }, [studentId]);

    return (
        <div className="flex flex-col justify-between h-full glass-card rounded-[2rem] p-6 shadow-card hover:shadow-lg transition-all duration-300">
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:-translate-y-1 transition-all border border-white/5">
                <div className="bg-primary/10 p-3 rounded-xl text-primary">
                    <Calendar size={24} />
                </div>
                <div>
                     <p className="text-xs text-muted-foreground font-medium">Hours Spent</p>
                     <p className="text-xl font-bold text-foreground">{stats ? Math.round(stats.total_classes * 1.5) : 42}</p>
                </div>
            </div>
            
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:-translate-y-1 transition-all border border-white/5">
                <div className="bg-amber-500/10 p-3 rounded-xl text-amber-500">
                    <Trophy size={24} />
                </div>
                <div>
                     <p className="text-xs text-muted-foreground font-medium">Overall Result</p>
                     <p className="text-xl font-bold text-foreground">{stats ? stats.overall_percentage : 220}%</p>
                </div>
            </div>

            <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:-translate-y-1 transition-all border border-white/5">
                <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-500">
                    <GraduationCap size={24} />
                </div>
                <div>
                     <p className="text-xs text-muted-foreground font-medium">Completed Classes</p>
                     <p className="text-xl font-bold text-foreground">{stats ? stats.total_present : 20}</p>
                </div>
            </div>
        </div>
    )
}
