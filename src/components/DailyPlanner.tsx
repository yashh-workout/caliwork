import React, { useState, useEffect } from 'react';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from '../data/steps';
import { Dumbbell, Shield, Zap, Sparkles, Timer } from 'lucide-react';

interface DailyPlannerProps {
  logs: any[];
  onLogWorkout: (exerciseName: string, value: number, notes: string) => void;
  pushStep: string;
  pullStep: string;
  coreStep: string;
  gripStep: string;
}

export default function DailyPlanner({ logs, onLogWorkout, pushStep, pullStep, coreStep, gripStep }: DailyPlannerProps) {
  const [selectedBranches, setSelectedBranches] = useState({
    push: false,
    pull: false,
    core: false,
    grip: false,
  });
  const [isTraining, setIsTraining] = useState(false);
  const [inputValues, setInputValues] = useState<Record<string, { val: string, notes: string }>>({});
  const [restTime, setRestTime] = useState(0);

  useEffect(() => {
    if (restTime > 0) {
      const timerId = setTimeout(() => setRestTime(restTime - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [restTime]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const pushObj = PUSH_STEPS.find(s => s.id === pushStep) || PUSH_STEPS[0];
  const pullObj = PULL_STEPS.find(s => s.id === pullStep) || PULL_STEPS[0];
  const coreObj = CORE_STEPS.find(s => s.id === coreStep) || CORE_STEPS[0];
  const gripObj = GRIP_STEPS.find(s => s.id === gripStep) || GRIP_STEPS[0];

  const branches = [
    { id: 'push', name: 'Push', color: 'text-blue-400', border: 'border-blue-400/30', bg: 'bg-blue-400/10', obj: pushObj },
    { id: 'pull', name: 'Pull', color: 'text-emerald-400', border: 'border-emerald-400/30', bg: 'bg-emerald-400/10', obj: pullObj },
    { id: 'core', name: 'Core', color: 'text-yellow-400', border: 'border-yellow-400/30', bg: 'bg-yellow-400/10', obj: coreObj },
    { id: 'grip', name: 'Grip', color: 'text-purple-400', border: 'border-purple-400/30', bg: 'bg-purple-400/10', obj: gripObj },
  ];

  const handleToggle = (id: string) => {
    setSelectedBranches(prev => ({ ...prev, [id]: !prev[id as keyof typeof prev] }));
  };

  const startTraining = () => {
    if (!Object.values(selectedBranches).some(v => v)) {
      alert("Select at least one branch to train today.");
      return;
    }
    setIsTraining(true);
    setRestTime(0);
  };

  const handleLog = (e: React.FormEvent, exerciseName: string, category: string) => {
    e.preventDefault();
    const data = inputValues[exerciseName] || { val: '', notes: '' };
    const valObj = parseInt(data.val, 10);
    if (!valObj || valObj < 0 || isNaN(valObj)) {
      // 0 reps is ok to log
      if(valObj !== 0){
        alert("Enter a valid number. Use 0 if failed.");
        return;
      }
    }
    onLogWorkout(exerciseName, valObj, data.notes);
    setInputValues(prev => ({ ...prev, [exerciseName]: { val: '', notes: '' } }));

    if (category.toLowerCase() === 'core' || category.toLowerCase() === 'grip') {
      setRestTime(60);
    } else {
      setRestTime(90);
    }
  };

  const getHistoricalMax = (exerciseName: string): number => {
    const relevantLogs = logs.filter(
      (l) => l.exerciseName.toLowerCase() === exerciseName.toLowerCase()
    );
    if (relevantLogs.length === 0) return 0;
    return Math.max(...relevantLogs.map((l) => l.value));
  };


  if (!isTraining) {
    return (
      <div className="bg-white/[0.02] p-4 sm:p-6 md:p-8 rounded-3xl border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-3xl space-y-6 md:space-y-8 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none rounded-3xl bg-gradient-to-tr from-white/[0.02] via-transparent to-white/[0.02]" />
        <div className="relative z-10 font-sans">
          <h2 className="text-2xl font-black font-sans tracking-tight text-slate-100 mb-2">Daily Planner</h2>
          <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">Select the pathways for today's session. The system will load your current objectives.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 relative z-10 w-full">
          {branches.map(b => (
            <div 
              key={b.id} 
              onClick={() => handleToggle(b.id)}
              className={`p-4 sm:p-6 rounded-2xl transition-all cursor-pointer flex flex-col items-center text-center space-y-2.5 sm:space-y-3 select-none border border-white/5
                ${selectedBranches[b.id as keyof typeof selectedBranches] ? `bg-white/10 shadow-lg shadow-${b.color.replace('text-', '')}/10 scale-[1.02] border border-white/20` : 'bg-black/20 hover:border-white/10 hover:bg-black/40'}`}
            >
              <h3 className={`font-black uppercase tracking-widest text-base sm:text-lg ${b.color}`}>{b.name} Module</h3>
              <p className="text-xs text-slate-400 font-medium">Objective: <span className="text-slate-200">{b.obj.name}</span></p>
            </div>
          ))}
        </div>

        <button 
          onClick={startTraining}
          className="w-full py-3.5 sm:py-4 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold font-sans tracking-wide rounded-xl shadow-lg active:scale-[0.98] transition-all relative z-10 text-base sm:text-lg backdrop-blur-md"
        >
          Initialize Session
        </button>
      </div>
    );
  }

  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');

    return (
      <div className="space-y-4 font-mono text-sm leading-relaxed text-slate-200">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          const uniqueLineKey = `routine-line-${idx}`;

          if (trimmed.startsWith('###') || trimmed.startsWith('##') || trimmed.startsWith('**[')) {
            const cleanTitle = trimmed
              .replace(/###/g, '')
              .replace(/##/g, '')
              .replace(/\*\*/g, '')
              .trim();
            return (
              <h5 key={uniqueLineKey} className="text-base font-black text-cyan-400 uppercase tracking-widest mt-8 border-l-4 border-cyan-500 pl-3">
                {cleanTitle}
              </h5>
            );
          }

          if (trimmed.startsWith('####')) {
             return (
               <h6 key={uniqueLineKey} className="text-sm font-bold text-slate-300 uppercase tracking-wider mt-6 border-b border-white/10 pb-1">
                 {trimmed.replace(/####/g, '').trim()}
               </h6>
             );
          }

          if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            const cleanList = trimmed.substring(1).trim();
            return (
              <li key={uniqueLineKey} className="list-none ml-2 text-slate-300 flex items-start gap-2 mt-1">
                <span className="text-cyan-500 font-extrabold mt-0.5">▪</span>
                <span dangerouslySetInnerHTML={{__html: cleanList.replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>').replace(/`(.*?)`/g, '<code class="bg-black/30 border border-white/5 py-0.5 px-1 rounded text-cyan-300 text-xs">$1</code>') }}></span>
              </li>
            );
          }

          if (trimmed === '') return <div key={uniqueLineKey} className="h-2" />;

          const htmlString = trimmed.replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>').replace(/`(.*?)`/g, '<code class="bg-black/30 border border-white/5 py-0.5 px-1 rounded text-cyan-300 text-xs">$1</code>');
          return <p key={uniqueLineKey} dangerouslySetInnerHTML={{__html: htmlString}}></p>;
        })}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <button onClick={() => { setIsTraining(false); setRestTime(0); }} className="text-sm text-slate-300 font-bold tracking-widest uppercase mb-4 hover:text-white transition-colors flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
        <span>←</span> Abort Session
      </button>

      {/* Global Rest Timer */}
      <div className="bg-black/20 border border-white/5 rounded-3xl p-6 md:p-8 text-center shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-3xl relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none rounded-3xl bg-gradient-to-tr from-white/[0.02] via-transparent to-white/[0.02]" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-2 mb-4 text-cyan-400 font-bold tracking-widest uppercase text-sm">
            <Timer size={18} />
            Rest Timer
          </div>
          
          <div className="text-6xl md:text-7xl font-mono font-black text-white mb-8 tracking-tighter drop-shadow-md">
            {formatTime(restTime)}
          </div>
          
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => setRestTime(60)} className="px-4 md:px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 shadow-sm rounded-xl text-sm font-bold text-slate-300 transition-all active:scale-95">60s (Core/Iso)</button>
            <button onClick={() => setRestTime(90)} className="px-4 md:px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 shadow-sm rounded-xl text-sm font-bold text-slate-300 transition-all active:scale-95">90s (Strength)</button>
            <button onClick={() => setRestTime(120)} className="px-4 md:px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 shadow-sm rounded-xl text-sm font-bold text-slate-300 transition-all active:scale-95">120s (Heavy)</button>
            <button onClick={() => setRestTime(0)} className="px-4 md:px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 shadow-sm rounded-xl text-sm font-bold text-red-400 transition-all active:scale-95">Clear</button>
          </div>
        </div>
      </div>

      {branches.filter(b => selectedBranches[b.id as keyof typeof selectedBranches]).map(b => (
        <div key={b.id} className={`bg-white/[0.02] backdrop-blur-3xl border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] rounded-3xl p-4 sm:p-6 md:p-8 relative overflow-hidden group`}>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-20" style={{ color: b.color.replace('text-', 'var(--tw-') + ')' }} />
          <div className="mb-6">
               <span className={`text-[10px] bg-black/20 border border-white/10 ${b.color} px-3 py-1 rounded-full font-sans font-bold uppercase tracking-wider shadow-sm`}>
                 {b.name} Pathway
               </span>
               <h4 className="text-2xl font-sans font-extrabold text-slate-100 mt-4 tracking-tight">
                 Step {b.obj.stepValue}: {b.obj.name}
               </h4>
               <p className="text-sm text-slate-400 mt-2 leading-relaxed">{b.obj.description}</p>
               
               <div className="flex flex-wrap gap-4 mt-5 p-4 bg-black/20 rounded-2xl border border-white/5 shadow-inner">
                  <div className="flex-1 min-w-[120px]">
                    <div className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Target Gate</div>
                    <div className="text-lg text-slate-200 font-medium">{b.obj.goal} <span className="text-sm text-slate-400">{b.obj.targetType}</span></div>
                  </div>
                  <div className="flex-1 min-w-[120px] pl-4 border-l border-white/5">
                    <div className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-widest">Current Record</div>
                    <div className="text-lg text-slate-200 font-medium">{getHistoricalMax(b.obj.name)} <span className="text-sm text-slate-400">{b.obj.targetType}</span></div>
                  </div>
               </div>
          </div>

           <form onSubmit={(e) => handleLog(e, b.obj.name, b.name)} className="flex flex-col sm:flex-row gap-3 mt-6">
              <input
                type="number"
                required
                placeholder={b.obj.targetType === 'reps' ? 'Reps completed' : 'Hold duration (sec)'}
                value={inputValues[b.obj.name]?.val || ''}
                onChange={(e) => setInputValues(prev => ({ ...prev, [b.obj.name]: { ...prev[b.obj.name], val: e.target.value } }))}
                className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-base text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
              />
              <input
                type="text"
                placeholder="Session notes (optional)"
                value={inputValues[b.obj.name]?.notes || ''}
                onChange={(e) => setInputValues(prev => ({ ...prev, [b.obj.name]: { ...prev[b.obj.name], notes: e.target.value } }))}
                className="flex-[2] bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-base text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
              />
              <button
                type="submit"
                className={`bg-white/10 hover:bg-white/20 text-white border border-white/10 shadow-lg font-bold px-6 py-3 rounded-xl transition-all font-sans flex items-center justify-center backdrop-blur-md`}
              >
                Log Set
              </button>
           </form>
        </div>
      ))}
    </div>
  );
}
