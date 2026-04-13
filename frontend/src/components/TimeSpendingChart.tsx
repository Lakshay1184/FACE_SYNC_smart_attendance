import { useEffect, useState, type FC } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { API_BASE } from '../api';

interface ActivityEntry {
    name: string;
    value: number;
    date: string;
    highlight?: boolean;
}

export const TimeSpendingChart: FC<{ studentId: string }> = ({ studentId }) => {
    const [data, setData] = useState<ActivityEntry[]>([]);
    
    useEffect(() => {
        fetch(`${API_BASE}/students/${studentId}/weekly-activity`)
            .then(r => r.json())
            .then(res => {
                if (res.activity) {
                    // Highlight the day with max value
                    let maxVal = -1;
                    res.activity.forEach((a: ActivityEntry) => { if (a.value > maxVal) maxVal = a.value; });
                    const proc = res.activity.map((a: ActivityEntry) => ({...a, highlight: a.value === maxVal && a.value > 0 }));
                    setData(proc);
                }
            })
            .catch(console.error);
    }, [studentId]);

    const totalHours = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="glass-card p-6 rounded-[2rem] relative overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow duration-300 group">
      {/* Decorative bg circle */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-primary/30 transition-colors duration-500" />
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-muted-foreground text-sm font-medium mb-1">Time Spendings (Classes Attended)</h3>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{totalHours}</span>
            <span className="text-muted-foreground font-medium">h</span>
            <span className="text-3xl font-bold text-foreground ml-1">00</span>
            <span className="text-muted-foreground font-medium">m</span>
          </div>
        </div>
        
        <select className="bg-white/5 border border-white/10 text-sm px-4 py-2 rounded-xl text-foreground font-medium outline-none cursor-pointer backdrop-blur-md">
          <option className="bg-background">Past 7 Days</option>
        </select>
      </div>

      <div className="flex-1 w-full mt-4 min-h-[200px] relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9a9cab', fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9a9cab', fontSize: 12, fontWeight: 500 }}
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-foreground text-background text-xs px-3 py-2 rounded-lg shadow-xl font-bold border border-white/10">
                      <span>{payload[0].value} hours</span>
                      <div className="text-muted-foreground mt-0.5" style={{fontSize: "10px"}}>{payload[0].payload.date}</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="value" 
              radius={[6, 6, 6, 6]} 
              barSize={12}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.highlight ? '#ff545a' : 'rgba(255,255,255,0.1)'} 
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
