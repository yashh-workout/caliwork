import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { LogEntry } from '../types';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from '../data/steps';

interface PerformanceChartProps {
  logs: LogEntry[];
}

export default function PerformanceChart({ logs }: PerformanceChartProps) {
  const chartData = useMemo(() => {
    // We will group by day (YYYY-MM-DD) for the last 7 days
    const last7Days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d.toISOString().split('T')[0]);
    }

    const dataMap: Record<string, { date: string, label: string, Strength: number, Endurance: number }> = {};
    
    last7Days.forEach(dateStr => {
      const [year, month, day] = dateStr.split('-');
      const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      dataMap[dateStr] = {
        date: dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        Strength: 0,
        Endurance: 0,
      };
    });

    logs.forEach(log => {
      const dateStr = log.date.split('T')[0];
      if (dataMap[dateStr]) {
        const lowerExName = log.exerciseName.toLowerCase();
        let isStrength = false;
        let isEndurance = false;

        if (PUSH_STEPS.some(s => s.name.toLowerCase() === lowerExName) || PULL_STEPS.some(s => s.name.toLowerCase() === lowerExName) || GRIP_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
          isStrength = true;
        } else if (CORE_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
          isEndurance = true;
        }

        if (isStrength) {
          dataMap[dateStr].Strength += log.value;
        }
        if (isEndurance) {
          dataMap[dateStr].Endurance += log.value;
        }
      }
    });

    return Object.values(dataMap);
  }, [logs]);

  return (
    <div className="bg-white/[0.02] rounded-3xl border border-white/5 p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-3xl relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none rounded-3xl bg-gradient-to-tr from-white/[0.02] via-transparent to-white/[0.02]" />
      <div className="relative z-10 w-full">
        <h3 className="font-black font-sans text-2xl tracking-tight mb-6 text-slate-100">Weekly Performance Trend</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="label" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f1f5f9' }}
                itemStyle={{ fontWeight: 600 }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey="Strength" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4, fill: '#3b82f6' }} />
              <Line type="monotone" dataKey="Endurance" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4, fill: '#10b981' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
