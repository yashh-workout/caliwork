import { useState } from 'react';
import { LogEntry, UserProfile } from '../types';
import { History, TrendingUp, Award, Trash2, BrainCircuit } from 'lucide-react';
import { motion } from 'motion/react';
import AIExportModal from './AIExportModal';

interface HistoryTrackerProps {
  logs: LogEntry[];
  onDeleteLog: (id: string) => void;
  profile: UserProfile;
  pushStep: string;
  pullStep: string;
  coreStep: string;
  gripStep: string;
}

export default function HistoryTracker({ 
  logs, 
  onDeleteLog,
  profile,
  pushStep,
  pullStep,
  coreStep,
  gripStep
}: HistoryTrackerProps) {
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  // Extract all unique exercise names available in history
  const uniqueExercises = Array.from(new Set(logs.map((l) => l.exerciseName)));
  const [selectedExercise, setSelectedExercise] = useState<string>(
    uniqueExercises.length > 0 ? uniqueExercises[0] : 'Regular Push-ups'
  );

  // Set selected if the list changes and the selected is missing
  if (uniqueExercises.length > 0 && !uniqueExercises.includes(selectedExercise)) {
    setSelectedExercise(uniqueExercises[0]);
  }

  // Filter logs for selected exercise, sorted chronologically (oldest to newest) for chart
  const selectedLogs = logs
    .filter((l) => l.exerciseName === selectedExercise)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // All logs sorted reverse chronologically (newest to oldest) for list
  const recentLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Growth calculation
  let growthMessage = '';
  if (selectedLogs.length >= 2) {
    const last = selectedLogs[selectedLogs.length - 1];
    const prev = selectedLogs[selectedLogs.length - 2];
    const diff = last.value - prev.value;
    const sign = diff >= 0 ? '+' : '';

    const formatDateString = (dtStr: string) => {
      const d = new Date(dtStr);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    };

    growthMessage = `${formatDateString(prev.date)} (${prev.value}) → ${formatDateString(last.date)} (${last.value}) : [ ${sign}${diff} improvement ]`;
  } else if (selectedLogs.length === 1) {
    growthMessage = 'First baseline combat record added. Keep pushing to map trend progression!';
  } else {
    growthMessage = 'No historical logs mapped for this exercise yet.';
  }

  // Dynamic SVG Line chart generation
  const renderLineChart = () => {
    if (selectedLogs.length < 2) {
      return (
        <div className="h-32 flex items-center justify-center border border-dashed border-slate-800 rounded text-slate-500 text-[11px] font-mono">
          Add at least 2 historical logs to populate the trend map.
        </div>
      );
    }

    const values = selectedLogs.map((l) => l.value);
    const minVal = Math.min(...values) * 0.95; // padding
    const maxVal = Math.max(...values) * 1.05; // padding
    const valRange = maxVal - minVal || 1;

    // SVG coordinates
    const width = 500;
    const height = 150;
    const padding = 15;

    const points = selectedLogs.map((log, index) => {
      const x = padding + (index / (selectedLogs.length - 1)) * (width - padding * 2);
      const y = height - padding - ((log.value - minVal) / valRange) * (height - padding * 2);
      return { x, y, value: log.value, date: new Date(log.date).toLocaleDateString() };
    });

    const pathData = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');

    const areaData = `${pathData} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div id="dynamic-graph" className="bg-slate-950 p-3 border border-slate-800 rounded-lg">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.3"></stop>
              <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.0"></stop>
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" strokeWidth="1" />
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="3 3" />

          {/* Path area fill color */}
          <path d={areaData} fill="url(#chartGlow)" />

          {/* Line */}
          <path d={pathData} fill="none" stroke="#00f0ff" strokeWidth="2.5" strokeLinecap="round" />

          {/* Interactive circles and tooltip overlays */}
          {points.map((p, i) => (
            <g key={`linechart-point-${i}`}>
              <circle cx={p.x} cy={p.y} r="4" fill="#00f0ff" stroke="#0f172a" strokeWidth="1" />
              <text x={p.x} y={p.y - 8} fill="#38bdf8" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                {p.value}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div id="combatlogs-panel" className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] space-y-6 backdrop-blur-3xl relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none rounded-3xl bg-gradient-to-bl from-white/[0.02] via-transparent to-white/[0.02]" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-4 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-cyan-300 shadow-[inset_0_1px_rgba(255,255,255,0.1)]">
            <History size={24} />
          </div>
          <h3 className="text-xl font-sans font-black text-slate-100 tracking-tight">
            History & Trends
          </h3>
        </div>

        <button
          onClick={() => setIsAiModalOpen(true)}
          className="bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(168,85,247,0.3)] active:scale-95 shrink-0"
          id="trigger-ai-export-modal"
        >
          <BrainCircuit size={14} className="text-white animate-pulse" />
          Export to AI Coach
        </button>
      </div>

      {/* Select Box Toggle */}
      <div className="flex items-center justify-between gap-4 font-sans text-sm relative z-10">
        <label className="text-slate-400 uppercase tracking-widest font-bold text-xs">Filter Concept:</label>
        <select
          id="trend-exercise-select"
          value={selectedExercise}
          onChange={(e) => setSelectedExercise(e.target.value)}
          className="bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-cyan-300 font-bold focus:outline-none focus:ring-2 focus:ring-white/20 shadow-inner backdrop-blur-md"
        >
          {uniqueExercises.length === 0 ? (
            <option>Regular Push-ups</option>
          ) : (() => {
            const seenEx = new Set<string>();
            return uniqueExercises.map((ex) => {
              let uniqueKey = ex;
              if (seenEx.has(uniqueKey)) {
                uniqueKey = `${uniqueKey}_dup_${Math.random()}`;
              }
              seenEx.add(uniqueKey);
              return (
                <option key={uniqueKey} value={ex}>
                  {ex}
                </option>
              );
            });
          })()}
        </select>
      </div>

      {/* PROGRESS TRACKER */}
      <div id="progression-trend-box" className="space-y-3 font-sans relative z-10 p-5 bg-white/5 border border-white/10 rounded-2xl shadow-inner backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 uppercase tracking-widest font-bold flex items-center gap-2">
            <TrendingUp size={14} className="text-cyan-400" /> Improvement Vector
          </span>
        </div>
        <div className="text-sm font-sans font-medium text-slate-400 mb-6 py-2">
          {growthMessage}
        </div>

        {/* Dynamic Custom Chart */}
        {renderLineChart()}
      </div>

      {/* CHRONOLOGICAL HISTORICAL LOG */}
      <div id="chronological-entries" className="space-y-3 relative z-10 mt-6">
        <h4 className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-bold border-b border-white/10 pb-2">
          Historical Quest Log
        </h4>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-slate-500 font-sans text-center py-4">No quests logged yet in current hunter cycle.</p>
        ) : (
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {(() => {
              const seenLogIds = new Set<string>();
              return recentLogs.map((log) => {
                let uniqueKey = log.id;
                if (seenLogIds.has(uniqueKey)) {
                  uniqueKey = `${uniqueKey}_dup_${Math.random()}`;
                }
                seenLogIds.add(uniqueKey);
                return (
                  <div
                    key={uniqueKey}
                    className={`p-3 rounded-xl border text-sm font-sans relative group transition-colors ${
                      log.isPR
                        ? 'bg-purple-500/10 border-purple-500/30 shadow-[inset_0_0_10px_rgba(168,85,247,0.1)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {/* Delete Log */}
                    <button
                      id={`delete-entry-${log.id}`}
                      onClick={() => onDeleteLog(log.id)}
                      className="absolute top-2.5 right-2.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                      title="Remove status entry"
                    >
                      <Trash2 size={13} />
                    </button>

                    <div className="flex items-center justify-between pb-1 text-[10px] text-slate-500">
                      <span>{new Date(log.date).toLocaleDateString()}</span>
                      {log.isPR && (
                        <span className="text-purple-400 font-bold bg-purple-500/10 px-1 py-0.5 rounded border border-purple-500/20 flex items-center gap-0.5">
                          <Award size={10} /> CRIT HIT! PR
                        </span>
                      )}
                    </div>

                    <div className="text-slate-200 font-bold flex items-center justify-between pr-6">
                      <span>{log.exerciseName} :</span>
                      <span className="text-cyan-400 font-extrabold">{log.value}</span>
                    </div>

                    {log.notes && (
                      <p className="text-[11px] text-slate-400 italic mt-1.5 pl-2 border-l border-cyan-500/20">
                        "{log.notes}"
                      </p>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>

      {/* AI Coach Data Exporter Modal */}
      <AIExportModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        logs={logs}
        profile={profile}
        pushStep={pushStep}
        pullStep={pullStep}
        coreStep={coreStep}
        gripStep={gripStep}
      />
    </div>
  );
}
