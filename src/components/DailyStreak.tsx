import React, { useMemo } from 'react';
import { LogEntry } from '../types';
import { Flame, Calendar, Info, Sparkles, Check, Trophy } from 'lucide-react';
import { motion } from 'motion/react';

interface DailyStreakProps {
  logs: LogEntry[];
}

export default function DailyStreak({ logs }: DailyStreakProps) {
  // Calculate dynamic streak
  const streakInfo = useMemo(() => {
    if (!logs || logs.length === 0) {
      return { streak: 0, status: 'inactive', message: 'Ignite your streak today!' };
    }

    // Convert log dates to unique local YYYY-MM-DD strings and sort descending
    const loggedDates = Array.from(
      new Set(
        logs.map(log => {
          const d = new Date(log.date);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })
      )
    ).sort((a, b) => b.localeCompare(a));

    if (loggedDates.length === 0) {
      return { streak: 0, status: 'inactive', message: 'Ignite your streak today!' };
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    const hasLoggedToday = loggedDates.includes(todayStr);
    const hasLoggedYesterday = loggedDates.includes(yesterdayStr);

    // If both today and yesterday are missing, streak is broken
    if (!hasLoggedToday && !hasLoggedYesterday) {
      return {
        streak: 0,
        status: 'broken',
        message: 'Streak expired. Complete a workout today to restart the cycle!'
      };
    }

    // Calculate count backward from the most recent active date
    let streakCount = 0;
    const currentDate = hasLoggedToday ? new Date() : yesterday;

    while (true) {
      const checkStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      if (loggedDates.includes(checkStr)) {
        streakCount++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    let status: 'active' | 'pending' = 'pending';
    let message = 'You logged yesterday! Complete any workout today to keep the fire alive!';

    if (hasLoggedToday) {
      status = 'active';
      message = 'Your streak is secured for today! Legendary commitment!';
    }

    return {
      streak: streakCount,
      status,
      message
    };
  }, [logs]);

  // Generate 7-day retrospective overview (From 6 days ago to today)
  const retrospectiveDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(today.getDate() - (6 - i));
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      
      const dayLogs = logs.filter(log => {
        const logD = new Date(log.date);
        const logDateStr = `${logD.getFullYear()}-${String(logD.getMonth() + 1).padStart(2, '0')}-${String(logD.getDate()).padStart(2, '0')}`;
        return logDateStr === dateStr;
      });

      const isToday = d.toDateString() === today.toDateString();
      const weekday = d.toLocaleDateString(undefined, { weekday: 'short' }); // "Mon", "Tue"
      const dayNum = d.getDate();

      return {
        dateStr,
        weekday,
        dayNum,
        isToday,
        hasLogs: dayLogs.length > 0,
        count: dayLogs.length
      };
    });
  }, [logs]);

  // Count total distinct workout days in history
  const totalDisciplinedDays = useMemo(() => {
    const dates = logs.map(l => {
      const d = new Date(l.date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    return new Set(dates).size;
  }, [logs]);

  const isStreakActive = streakInfo.streak > 0;

  return (
    <div id="daily-streak-widget" className="bg-white/[0.02] border border-white/5 rounded-3xl p-5 md:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] relative overflow-hidden backdrop-blur-3xl font-sans">
      {/* Dynamic Background Glow representing the streak status */}
      {isStreakActive ? (
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-[60px] pointer-events-none" />
      ) : (
        <div className="absolute top-0 right-0 w-48 h-48 bg-slate-500/10 rounded-full blur-[60px] pointer-events-none" />
      )}

      {/* Grid Layout splits Streak metric and 7-day visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Metric block (4 cols) */}
        <div className="lg:col-span-5 flex items-center gap-5 border-b lg:border-b-0 lg:border-r border-white/10 pb-5 lg:pb-0 lg:pr-6">
          <div className="relative">
            {/* Visual Flame Halo */}
            <div className={`absolute inset-0 rounded-full blur-xl opacity-30 animate-pulse ${
              isStreakActive ? 'bg-amber-500' : 'bg-slate-700'
            }`} />
            
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 relative z-10 ${
              isStreakActive 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-[inset_0_1px_rgba(251,191,36,0.2)]' 
                : 'bg-white/5 border-white/10 text-slate-500'
            }`}>
              <Flame size={32} className={isStreakActive ? 'animate-bounce delay-100' : ''} />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">
              Consistency Buff
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-4xl font-black tracking-tight ${isStreakActive ? 'text-amber-400' : 'text-slate-400'}`}>
                {streakInfo.streak}
              </span>
              <span className="text-sm font-bold text-slate-500">
                {streakInfo.streak === 1 ? 'Day Streak' : 'Days Streak'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed font-sans font-medium">
              {streakInfo.message}
            </p>
          </div>
        </div>

        {/* 7-Day Consistency Timeline Block (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Calendar size={13} className="text-cyan-400" />
              7-Day Activity Pipeline
            </h4>
            
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500/85" /> Active
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white/10 border border-white/10" /> Rest
              </span>
            </div>
          </div>

          {/* Consecutive days grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {retrospectiveDays.map((day) => (
              <div 
                key={day.dateStr}
                className={`relative flex flex-col items-center justify-between p-2 rounded-xl border text-center transition-all ${
                  day.hasLogs 
                    ? 'bg-amber-500/10 border-amber-500/30' 
                    : day.isToday
                    ? 'bg-white/5 border-cyan-500/30'
                    : 'bg-black/20 border-white/5'
                }`}
              >
                {/* Active Indicator check or circle dot */}
                <div className="mb-2">
                  {day.hasLogs ? (
                    <div className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.4)]">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  ) : (
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono leading-none ${
                      day.isToday 
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                        : 'bg-black/40 text-slate-600 border border-white/5'
                    }`}>
                      {day.dayNum}
                    </div>
                  )}
                </div>

                <div className="space-y-0.5">
                  <span className={`text-[9px] uppercase tracking-wider font-bold block ${
                    day.isToday 
                      ? 'text-cyan-400 font-black' 
                      : day.hasLogs 
                      ? 'text-amber-500 font-extrabold' 
                      : 'text-slate-500'
                  }`}>
                    {day.weekday}
                  </span>
                  
                  {day.hasLogs && (
                    <span className="text-[8px] px-1 bg-amber-500/20 text-amber-300 rounded font-mono font-bold">
                      x{day.count}
                    </span>
                  )}
                </div>

                {/* Micro today highlight pill */}
                {day.isToday && (
                  <span className="absolute -top-1 px-1 py-0.5 bg-cyan-500 text-slate-950 text-[6px] font-black uppercase rounded tracking-widest leading-none">
                    TOD
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Gamified summary stats */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 bg-black/20 p-2.5 rounded-xl border border-white/5 font-sans font-medium">
            <span className="flex items-center gap-1">
              <Trophy size={12} className="text-yellow-500" />
              Total active training days: <strong className="text-white font-mono">{totalDisciplinedDays}</strong>
            </span>
            <span className="text-[10px] text-slate-500 italic">
              "Disciplined reps forge ultimate tendons"
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
