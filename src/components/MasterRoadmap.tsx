import React from 'react';
import { Lock, Unlock, ArrowRight, Check } from 'lucide-react';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from '../data/steps';

interface RoadmapProps {
  pushStep: string;
  pullStep: string;
  coreStep: string;
  gripStep: string;
  logs: any[];
}

export default function MasterRoadmap({ pushStep, pullStep, coreStep, gripStep, logs }: RoadmapProps) {
  
  const getHistoricalMax = (exerciseName: string): number => {
    const relevantLogs = logs.filter(
      (l) => l.exerciseName.toLowerCase() === exerciseName.toLowerCase()
    );
    if (relevantLogs.length === 0) return 0;
    return Math.max(...relevantLogs.map((l) => l.value));
  };

  const renderTree = (title: string, steps: any[], activeStepId: string, colorClass: string, bgGradient: string) => {
    const activeIndex = steps.findIndex(s => s.id === activeStepId) !== -1 ? steps.findIndex(s => s.id === activeStepId) : 0;
    
    return (
      <div className={`flex-1 min-w-[300px] md:min-w-[360px] snap-center rounded-[2.5rem] border border-white/5 p-6 md:p-8 relative overflow-hidden bg-white/[0.02] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-3xl group transition-colors`}>
        {/* Sleek column glow */}
        <div className={`absolute inset-0 pointer-events-none opacity-20 bg-gradient-to-b ${bgGradient}`} />
        
        <h3 className={`text-2xl md:text-3xl font-black font-sans tracking-tight mb-8 relative z-10 flex items-center gap-4 ${colorClass}`}>
          <div className={`w-3 h-3 rounded-full ${colorClass.replace('text-', 'bg-')} shadow-[0_0_15px_currentColor]`} />
          {title}
        </h3>
        
        <div className="relative border-l border-white/10 ml-3 pl-8 md:pl-10 space-y-10 z-10">
          {steps.map((st, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;
            const isLocked = idx > activeIndex;

            let requirement = '';
            if (isLocked) {
              const reqStep = steps[idx - 1];
              // Extract the unlock requirement string if present
              const match = reqStep.description.match(/Unlock Requirement:\s*(.*)/i);
              requirement = match ? match[1] : `${reqStep.goal} ${reqStep.targetType === 'reps' ? 'Reps' : 'Seconds'} in 1 set of ${reqStep.name}`;
            }

            return (
              <div key={st.id} className="relative group/node">
                {/* Node dot */}
                <div 
                  className={`absolute -left-[32.5px] md:-left-[40.5px] flex items-center justify-center transition-all ${
                    isCompleted 
                      ? 'w-5 h-5 -ml-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                      : isActive 
                        ? `w-4 h-4 rounded-full border bg-black ${colorClass.replace('text-', 'border-')} scale-[1.35] animate-pulse shadow-[0_0_20px_currentColor]` 
                        : 'w-4 h-4 rounded-full border bg-black border-white/20'
                  }`} 
                >
                  {isCompleted && <Check size={12} strokeWidth={4} />}
                </div>
                
                <div className={`p-6 rounded-3xl border transition-all ${
                  isActive 
                    ? 'bg-white/[0.05] border-white/20 shadow-2xl scale-[1.02] transform origin-left backdrop-blur-md' 
                    : isLocked 
                      ? 'bg-transparent border-white/5 opacity-50' 
                      : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]'
                }`}>
                  <div className="flex justify-between items-start mb-3">
                     <h4 className={`text-base md:text-lg font-bold font-sans tracking-tight ${isActive ? colorClass : 'text-slate-300'}`}>
                      {st.name}
                    </h4>
                    {isLocked ? <Lock size={16} className="text-slate-600" /> : <Unlock size={16} className={isActive ? colorClass : 'text-emerald-500'} />}
                  </div>
                  <p className="text-[11px] md:text-xs text-slate-400 font-sans mb-4 leading-relaxed">{st.description.replace(/Unlock Requirement:.*/i, '')}</p>
                  
                  {isActive && (
                    <div className="mt-4 p-4 bg-black/20 rounded-2xl border border-white/5 shadow-inner">
                      <div className="text-xs text-slate-400 uppercase tracking-widest font-bold">Target Gate</div>
                      <div className={`font-black tracking-tight text-2xl mt-1 mb-2 ${colorClass}`}>{st.goal} <span className="text-sm text-slate-500 font-medium">{st.targetType === 'reps' ? 'Reps' : 'Seconds'}</span></div>
                      <div className="text-xs text-slate-500 font-medium whitespace-pre-wrap">Condition: <span className="text-slate-300">{st.description.match(/Unlock Requirement:\s*(.*)/i)?.[1] || 'Single unbroken effort'}</span></div>
                      <div className="text-xs text-slate-500 font-medium mt-2">Current Best: <span className="text-slate-300 ml-1">{getHistoricalMax(st.name)}</span></div>
                    </div>
                  )}

                  {isLocked && (
                    <div className="mt-3 text-[11px] font-sans font-medium text-slate-500 flex items-center gap-2 bg-black/20 p-2.5 rounded-xl border border-white/5">
                      <Lock size={12} className="shrink-0 text-slate-600" /> Unlock Requires: {requirement} of {steps[idx - 1].name}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full -mx-4 md:-mx-8 px-4 md:px-8">
      {/* Edge shadow fades to imply scrolling */}
      <div className="absolute left-0 top-0 bottom-0 w-8 md:w-12 bg-gradient-to-r from-[#03060c] to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 md:w-12 bg-gradient-to-l from-[#03060c] to-transparent z-20 pointer-events-none" />
      
      {/* Horizontal scrolling, snapping columns */}
      <div 
        className="flex overflow-x-auto snap-x snap-mandatory gap-6 md:gap-8 pb-8 pt-4 px-4 md:px-8 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {renderTree('Push Protocol', PUSH_STEPS, pushStep, 'text-blue-400', 'from-blue-600/20 to-transparent')}
        {renderTree('Pull Protocol', PULL_STEPS, pullStep, 'text-emerald-400', 'from-emerald-600/20 to-transparent')}
        {renderTree('Core Protocol', CORE_STEPS, coreStep, 'text-yellow-400', 'from-yellow-600/20 to-transparent')}
        {renderTree('Grip Protocol', GRIP_STEPS, gripStep, 'text-purple-400', 'from-purple-600/20 to-transparent')}
      </div>
    </div>
  );
}
