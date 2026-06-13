import React, { useState, useEffect } from 'react';
import { X, Check, Edit2, Plus, Minus, Dumbbell, Shield, Zap, Award, Flame, Sparkles } from 'lucide-react';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from '../data/steps';

interface QuickLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogWorkout: (exerciseName: string, value: number, notes: string) => void;
  pushStep: string;
  pullStep: string;
  coreStep: string;
  gripStep: string;
}

export default function QuickLogModal({
  isOpen,
  onClose,
  onLogWorkout,
  pushStep,
  pullStep,
  coreStep,
  gripStep
}: QuickLogModalProps) {
  // Local storage keys for persisting the customized set rates
  const PUSH_RATE_KEY = 'cali_push_rate_v2';
  const PULL_RATE_KEY = 'cali_pull_rate_v2';
  const CORE_RATE_KEY = 'cali_core_rate_v2';
  const GRIP_RATE_KEY = 'cali_grip_rate_v2';

  // Find currently active workout steps
  const currentPush = PUSH_STEPS.find(s => s.id === pushStep) || PUSH_STEPS[0];
  const currentPull = PULL_STEPS.find(s => s.id === pullStep) || PULL_STEPS[0];
  const currentCore = CORE_STEPS.find(s => s.id === coreStep) || CORE_STEPS[0];
  const currentGrip = GRIP_STEPS.find(s => s.id === gripStep) || GRIP_STEPS[0];

  // Rates states
  const [pushRate, setPushRate] = useState<number>(() => {
    const saved = localStorage.getItem(PUSH_RATE_KEY);
    return saved ? parseInt(saved, 10) : currentPush.goal;
  });
  const [pullRate, setPullRate] = useState<number>(() => {
    const saved = localStorage.getItem(PULL_RATE_KEY);
    return saved ? parseInt(saved, 10) : currentPull.goal;
  });
  const [coreRate, setCoreRate] = useState<number>(() => {
    const saved = localStorage.getItem(CORE_RATE_KEY);
    return saved ? parseInt(saved, 10) : currentCore.goal;
  });
  const [gripRate, setGripRate] = useState<number>(() => {
    const saved = localStorage.getItem(GRIP_RATE_KEY);
    return saved ? parseInt(saved, 10) : currentGrip.goal;
  });

  // Track state for showing "Success Logging!" triggers
  const [loggedStatus, setLoggedStatus] = useState<Record<string, boolean>>({});
  
  // Toggle for Edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Sync state if goal weights start or change (and the user hasn't customized yet)
  useEffect(() => {
    if (!localStorage.getItem(PUSH_RATE_KEY)) setPushRate(currentPush.goal);
  }, [pushStep, currentPush.goal]);

  useEffect(() => {
    if (!localStorage.getItem(PULL_RATE_KEY)) setPullRate(currentPull.goal);
  }, [pullStep, currentPull.goal]);

  useEffect(() => {
    if (!localStorage.getItem(CORE_RATE_KEY)) setCoreRate(currentCore.goal);
  }, [coreStep, currentCore.goal]);

  useEffect(() => {
    if (!localStorage.getItem(GRIP_RATE_KEY)) setGripRate(currentGrip.goal);
  }, [gripStep, currentGrip.goal]);

  // Persist rates on change
  useEffect(() => {
    localStorage.setItem(PUSH_RATE_KEY, String(pushRate));
  }, [pushRate]);

  useEffect(() => {
    localStorage.setItem(PULL_RATE_KEY, String(pullRate));
  }, [pullRate]);

  useEffect(() => {
    localStorage.setItem(CORE_RATE_KEY, String(coreRate));
  }, [coreRate]);

  useEffect(() => {
    localStorage.setItem(GRIP_RATE_KEY, String(gripRate));
  }, [gripRate]);

  if (!isOpen) return null;

  // Handler for instant session log
  const handleInstantLog = (id: string, name: string, rateValue: number) => {
    if (rateValue <= 0) return;
    onLogWorkout(name, rateValue, 'Logged instantly via 1-Click Plus menu');
    
    // Set logged state to show success checkmark briefly
    setLoggedStatus(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setLoggedStatus(prev => ({ ...prev, [id]: false }));
    }, 1200);
  };

  const getUnit = (type: string) => type === 'reps' ? 'Reps' : 'Secs';

  const trackItems = [
    {
      id: 'push',
      name: 'Push',
      exerciseName: currentPush.name,
      color: 'text-blue-400',
      borderColor: 'border-blue-500/20',
      activeBg: 'bg-blue-500/10 hover:bg-blue-500/15 border-blue-500/30',
      icon: Dumbbell,
      accentColor: '#3b82f6',
      rate: pushRate,
      setRate: setPushRate,
      unit: getUnit(currentPush.targetType)
    },
    {
      id: 'pull',
      name: 'Pull',
      exerciseName: currentPull.name,
      color: 'text-emerald-400',
      borderColor: 'border-emerald-500/20',
      activeBg: 'bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/30',
      icon: Shield,
      accentColor: '#10b981',
      rate: pullRate,
      setRate: setPullRate,
      unit: getUnit(currentPull.targetType)
    },
    {
      id: 'core',
      name: 'Core',
      exerciseName: currentCore.name,
      color: 'text-yellow-400',
      borderColor: 'border-yellow-500/20',
      activeBg: 'bg-yellow-500/10 hover:bg-yellow-500/15 border-yellow-500/30',
      icon: Zap,
      accentColor: '#eab308',
      rate: coreRate,
      setRate: setCoreRate,
      unit: getUnit(currentCore.targetType)
    },
    {
      id: 'grip',
      name: 'Grip',
      exerciseName: currentGrip.name,
      color: 'text-purple-400',
      borderColor: 'border-purple-500/20',
      activeBg: 'bg-purple-500/10 hover:bg-purple-500/15 border-purple-500/30',
      icon: Award,
      accentColor: '#a855f7',
      rate: gripRate,
      setRate: setGripRate,
      unit: getUnit(currentGrip.targetType)
    }
  ];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md" 
        onClick={onClose}
      />
      
      <div className="bg-[#070b14] border border-white/10 rounded-[2rem] p-6 w-full max-w-md relative z-10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden font-sans">
        
        {/* Decorative lighting aesthetics */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Close Modal trigger */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all duration-200"
          id="close-quick-modal"
          title="Close"
        >
          <X size={16} />
        </button>

        {/* Header containing Name/Description and Edit Swap */}
        <div className="mb-6 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[10px] uppercase tracking-wider bg-cyan-400/5 border border-cyan-400/20 px-2.5 py-1 rounded-full w-max">
              <Flame size={12} className="animate-pulse" />
              Lightning Log Center
            </div>
            
            <div className="mr-10">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1 transition-all ${
                  isEditing 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                    : 'bg-white/5 text-slate-400 hover:text-white border-white/10 hover:bg-white/10'
                }`}
                id="toggle-edit-set-rates"
              >
                <Edit2 size={12} />
                {isEditing ? 'Done' : 'Edit Rates'}
              </button>
            </div>
          </div>

          <h3 className="text-xl font-black text-white tracking-tight mt-3">
            {isEditing ? 'Customize Average Rates' : 'Instant 1-Click Log'}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {isEditing 
              ? 'Set your daily average volume per workout set configuration.' 
              : 'Tap any icon below to automatically log your normalized set.'}
          </p>
        </div>

        {/* Primary Interactive grid */}
        <div className="grid grid-cols-2 gap-3 relative z-10">
          {trackItems.map((item) => {
            const Icon = item.icon;
            const isSuccess = loggedStatus[item.id];

            return (
              <div 
                key={item.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isEditing 
                    ? 'bg-black/40 border-white/5' 
                    : isSuccess 
                    ? 'bg-emerald-500/15 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)] scale-[0.98]'
                    : `${item.borderColor} ${item.activeBg} cursor-pointer hover:scale-[1.02] active:scale-[0.98] select-none hover:shadow-md`
                }`}
                onClick={() => {
                  if (!isEditing) {
                    handleInstantLog(item.id, item.exerciseName, item.rate);
                  }
                }}
              >
                {/* Visual Top row */}
                <div className="flex items-center justify-between w-full mb-3">
                  <div className={`p-2 rounded-xl bg-black/40 border border-white/5`} style={{ color: item.accentColor }}>
                    <Icon size={18} />
                  </div>
                  
                  {/* Status Indicator */}
                  {!isEditing && isSuccess ? (
                    <span className="text-[10px] text-emerald-400 font-bold font-sans flex items-center gap-0.5">
                      <Check size={11} strokeWidth={3} /> Logged
                    </span>
                  ) : (
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${item.color}`}>
                      {item.name}
                    </span>
                  )}
                </div>

                {/* Exercise and Current rate readouts */}
                <div className="space-y-1.5 w-full">
                  <h4 className="text-xs font-black text-slate-200 tracking-tight leading-tight truncate" title={item.exerciseName}>
                    {item.exerciseName}
                  </h4>
                  
                  {isEditing ? (
                    /* Editor Controls with numeric increment/decrement */
                    <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-xl p-1 mt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          item.setRate(prev => Math.max(1, prev - 1));
                        }}
                        className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Minus size={11} />
                      </button>

                      <span className="text-xs font-bold text-slate-200 font-mono">
                        {item.rate} <span className="text-[9px] text-slate-500">{item.unit}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          item.setRate(prev => prev + 1);
                        }}
                        className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Plus size={11} />
                      </button>
                    </div>
                  ) : (
                    /* Clean readout rating value */
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xl font-bold text-white font-mono">{item.rate}</span>
                      <span className="text-[10px] text-slate-500 font-sans tracking-wide">{item.unit}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Helpful user tip footer */}
        <div className="mt-5 text-center text-[10px] text-slate-500 font-sans tracking-wide border-t border-white/5 pt-4">
          {isEditing 
            ? 'Adjust values to match your routine sets, then tap "Done".'
            : 'Zero typing. Just tap any tile to log and earn progression XP.'}
        </div>

      </div>
    </div>
  );
}
