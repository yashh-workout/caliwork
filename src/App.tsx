import { useState, useEffect } from 'react';
import { UserProfile, LogEntry, CustomExercise } from './types';
import CharacterCard from './components/CharacterCard';
import DailyStreak from './components/DailyStreak';
import MasterRoadmap from './components/MasterRoadmap';
import DailyPlanner from './components/DailyPlanner';
import HistoryTracker from './components/HistoryTracker';
import PerformanceChart from './components/PerformanceChart';
import QuickLogModal from './components/QuickLogModal';
import { Trophy, Swords, Sparkles, Activity, Award, Calendar, Map, User, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from './data/steps';

const INITIAL_PROFILE: UserProfile = {
  name: 'Calisthenics Athlete',
  level: 1,
  rank: 'Rank E Beginner',
  stats: {
    strength: 1, strengthXp: 0, strengthNextXp: 100,
    stamina: 1, staminaXp: 0, staminaNextXp: 100,
    balance: 1, balanceXp: 0, balanceNextXp: 100,
    grip: 1, gripXp: 0, gripNextXp: 100,
  },
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Roadmap Step Tracker States
  const [pushStep, setPushStep] = useState<string>('PUSH_02');
  const [pullStep, setPullStep] = useState<string>('PULL_01');
  const [coreStep, setCoreStep] = useState<string>('CORE_01');
  const [gripStep, setGripStep] = useState<string>('GRIP_01');
  const [fallbackAlert, setFallbackAlert] = useState<string | null>(null);
  
  const [prReward, setPrReward] = useState<{ exercise: string; val: number } | null>(null);
  const [xpFeed, setXpFeed] = useState<{ amount: number; attrName: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ message: string, onConfirm: () => void } | null>(null);

  const [currentPage, setCurrentPage] = useState<'dashboard' | 'roadmap' | 'planner' | 'logs'>('roadmap');
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('cali_profile');
      const storedLogs = localStorage.getItem('cali_logs');
      
      const storedPush = localStorage.getItem('cali_push');
      const storedPull = localStorage.getItem('cali_pull');
      const storedCore = localStorage.getItem('cali_core');
      const storedGrip = localStorage.getItem('cali_grip');

      if (storedPush && storedPush.startsWith('PUSH_')) setPushStep(storedPush);
      if (storedPull && storedPull.startsWith('PULL_')) setPullStep(storedPull);
      if (storedCore && storedCore.startsWith('CORE_')) setCoreStep(storedCore);
      if (storedGrip && storedGrip.startsWith('GRIP_')) setGripStep(storedGrip);

      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }
    } catch (e) {
      console.error('Error fetching data', e);
    }
  }, []);

  useEffect(() => {
    if (prReward) {
      const timer = setTimeout(() => setPrReward(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [prReward]);

  const saveProfile = (p: UserProfile) => {
    setProfile(p);
    localStorage.setItem('cali_profile', JSON.stringify(p));
  };
  const saveLogs = (l: LogEntry[]) => {
    setLogs(l);
    localStorage.setItem('cali_logs', JSON.stringify(l));
  };

  const updateState = (branch: string, current: string, steps: any[], setter: any, lsKey: string, val: number, allLogs: LogEntry[], exerciseName: string) => {
    const activeObj = steps.find(s => s.id === current);
    if (!activeObj) return;

    if (val >= activeObj.goal) {
      const nextIdx = steps.findIndex(s => s.id === current) + 1;
      if (nextIdx < steps.length) {
        const nextStepObj = steps[nextIdx];
        setter(nextStepObj.id);
        localStorage.setItem(lsKey, nextStepObj.id);
      }
    } else {
      // Stagnation logic: Fails to improve single-set max for 3 consecutive logged sessions.
      const logsForThisEx = allLogs.filter(l => l.exerciseName.toLowerCase() === activeObj.name.toLowerCase());
      if (logsForThisEx.length >= 3) {
        const recent3 = logsForThisEx.slice(0, 3);
        const hasImprovement = recent3.some(l => l.isPR);
        if (!hasImprovement) {
          const idx = steps.findIndex(s => s.id === current);
          if (idx > 0) {
            const prevStep = steps[idx - 1];
            setter(prevStep.id);
            localStorage.setItem(lsKey, prevStep.id);
            setFallbackAlert(`Stagnation detected: Failed to improve on ${activeObj.name} for 3 sessions. Dropping down to ${prevStep.name} to rebuild joint conditioning!`);
            setTimeout(() => setFallbackAlert(null), 7000);
          }
        }
      }
    }
  };

  const handleLogWorkout = (exerciseName: string, value: number, notes: string) => {
    const relevantLogs = logs.filter(l => l.exerciseName.toLowerCase() === exerciseName.toLowerCase());
    const pastMax = relevantLogs.length > 0 ? Math.max(...relevantLogs.map(l => l.value)) : 0;
    const isPR = value > pastMax && value > 0;

    const newLog: LogEntry = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString(),
      exerciseName,
      value,
      notes,
      isPR,
    };
    
    const updatedLogs = [newLog, ...logs];
    saveLogs(updatedLogs);

    const lowerExName = exerciseName.toLowerCase();
    
    let attrKey: 'strength' | 'stamina' | 'balance' | 'grip' = 'strength';
    let xpAmount = 15;
    if (isPR) xpAmount += 35;
    
    if (PUSH_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
      updateState('Push', pushStep, PUSH_STEPS, setPushStep, 'cali_push', value, updatedLogs, exerciseName);
      attrKey = 'strength';
      xpAmount += value * 2;
    } else if (PULL_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
      updateState('Pull', pullStep, PULL_STEPS, setPullStep, 'cali_pull', value, updatedLogs, exerciseName);
      attrKey = 'balance';
      xpAmount += value * 2;
    } else if (CORE_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
      updateState('Core', coreStep, CORE_STEPS, setCoreStep, 'cali_core', value, updatedLogs, exerciseName);
      attrKey = 'stamina';
      xpAmount += Math.floor(value * 0.5);
    } else if (GRIP_STEPS.some(s => s.name.toLowerCase() === lowerExName)) {
      updateState('Grip', gripStep, GRIP_STEPS, setGripStep, 'cali_grip', value, updatedLogs, exerciseName);
      attrKey = 'grip';
      xpAmount += Math.floor(value * 0.5);
    }

    if (value > 0) {
      const statsObj = { ...profile.stats };
      const xpField = `${attrKey}Xp` as keyof typeof statsObj;
      const nextXpField = `${attrKey}NextXp` as keyof typeof statsObj;
      
      let currLvl = statsObj[attrKey];
      let currXP = statsObj[xpField];
      let nextXP = statsObj[nextXpField];

      currXP += xpAmount;
      while (currXP >= nextXP) {
        currXP -= nextXP;
        currLvl += 1;
        nextXP = 100 * currLvl;
      }

      statsObj[attrKey] = currLvl;
      (statsObj as any)[xpField] = currXP;
      (statsObj as any)[nextXpField] = nextXP;

      const newOverallLevel = Math.max(1, Math.floor((statsObj.strength + statsObj.stamina + statsObj.balance + statsObj.grip) / 4));

      const getRank = (lvl: number) => {
        if (lvl >= 20) return 'Rank S Overlord';
        if (lvl >= 15) return 'Rank A Elite Master';
        if (lvl >= 10) return 'Rank B High Ranker';
        if (lvl >= 6) return 'Rank C Advanced Hunter';
        if (lvl >= 3) return 'Rank D Active Novice';
        return 'Rank E Beginner';
      };

      saveProfile({
        ...profile,
        level: newOverallLevel,
        rank: getRank(newOverallLevel),
        stats: statsObj
      });

      setXpFeed({ amount: Math.floor(xpAmount), attrName: attrKey.toUpperCase() });
      setTimeout(() => setXpFeed(null), 3500);
    }

    if (isPR) {
      setPrReward({ exercise: exerciseName, val: value });
    }
  };

  const handleDeleteLog = (id: string) => {
    setConfirmAction({
      message: 'Are you sure you want to remove this log?',
      onConfirm: () => {
        saveLogs(logs.filter(l => l.id !== id));
        setConfirmAction(null);
      }
    });
  };

  const wipeData = () => {
    setConfirmAction({
      message: 'Are you sure you want to hard reset all progress and logs back to level 1?',
      onConfirm: () => {
        localStorage.clear();
        setProfile(INITIAL_PROFILE);
        setLogs([]);
        setPushStep('PUSH_02');
        setPullStep('PULL_01');
        setCoreStep('CORE_01');
        setGripStep('GRIP_01');
        setConfirmAction(null);
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#03060c] text-white flex flex-col font-sans relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8 flex-1 flex flex-col relative z-10">
        {/* TOP STATUS NAVIGATION BAR */}
        <header className="flex flex-col md:flex-row items-center justify-between border border-white/5 rounded-3xl p-5 bg-white/[0.02] backdrop-blur-3xl mb-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none" />
          <div className="flex items-center gap-4 relative z-10 w-full justify-between md:justify-start">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-tr from-indigo-500/20 to-cyan-500/20 border border-indigo-400/30 text-indigo-300 rounded-2xl shadow-[inset_0_1px_rgba(255,255,255,0.1)]">
                <Swords size={24} />
              </div>
              <div>
                <h1 className="text-xl font-sans font-black tracking-tight text-slate-100 flex items-center gap-3">
                  System Online <span className="bg-gradient-to-r from-emerald-500/20 to-emerald-400/10 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)] text-[10px] text-emerald-400 px-2 py-0.5 rounded-full font-bold tracking-widest uppercase">Active</span>
                </h1>
                <p className="text-xs text-slate-400 font-sans tracking-wide">Hunter Progression Engine</p>
              </div>
            </div>
            <button 
              onClick={wipeData}
              className="md:hidden px-3 py-1.5 font-sans text-[10px] tracking-wider uppercase text-slate-300 border border-white/10 rounded-xl bg-white/5 hover:bg-white/10 hover:text-red-400 hover:border-red-500/30 transition-all font-bold shadow-sm"
            >
              Wipe
            </button>
          </div>
          <button 
            onClick={wipeData}
            className="hidden md:block px-4 py-2 font-sans text-xs tracking-wider uppercase text-slate-300 border border-white/10 rounded-xl bg-white/5 hover:bg-white/10 hover:text-red-400 hover:border-red-500/30 transition-all font-bold shadow-sm relative z-10"
          >
            System Wipe
          </button>
        </header>

        {fallbackAlert && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-sm rounded-xl text-center">
            {fallbackAlert}
          </div>
        )}

        {/* SUB STATUS HUD PAGE SWAPPER */}
        <div className="flex bg-white/5 backdrop-blur-xl p-1 md:p-1.5 rounded-2xl border border-white/10 mb-8 overflow-x-auto gap-1 relative z-20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] max-w-full md:max-w-max mx-auto scrollbar-none whitespace-nowrap">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: User },
            { id: 'roadmap', label: 'Roadmap', icon: Map },
            { id: 'planner', label: 'Planner', icon: Calendar },
            { id: 'logs', label: 'Logs', icon: Award }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setCurrentPage(tab.id as any)}
              className={`px-3 md:px-5 py-2 md:py-2.5 font-sans text-xs sm:text-sm md:text-base tracking-wide transition-all flex items-center gap-1.5 md:gap-2 font-medium rounded-xl whitespace-nowrap shrink-0 ${
                currentPage === tab.id
                  ? 'bg-white/10 text-white shadow-[inset_0_1px_rgba(255,255,255,0.2)] border border-white/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <tab.icon size={14} className={currentPage === tab.id ? 'text-white' : 'text-slate-500'} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-grow flex flex-col min-h-0 relative z-10 transition-all">
          <AnimatePresence mode="wait">
            {currentPage === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                <DailyStreak logs={logs} />
                <CharacterCard profile={profile} onUpdateProfile={saveProfile} />
                <PerformanceChart logs={logs} />
                <div className="bg-white/[0.02] rounded-3xl border border-white/5 p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-3xl relative overflow-hidden">
                  <div className="absolute inset-0 pointer-events-none rounded-3xl bg-gradient-to-tr from-white/[0.02] via-transparent to-white/[0.02]" />
                  <div className="relative z-10">
                    <h3 className="font-black font-sans text-2xl tracking-tight mb-4 text-slate-100">Timeline Projections</h3>
                    <div className="text-sm text-slate-400 font-sans mb-6 leading-relaxed">
                      Based on a realistic 1-3 year athletic timeline, consistency is prioritized over immediate scaling. Ensure maximum tendon adaptations before advancing gates.
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                       {[
                         { name: 'Freestanding HSPU', weeks: Math.max(1, (10 - PUSH_STEPS.findIndex(s=>s.id === pushStep)) * 8), color: 'text-blue-400' },
                         { name: 'Strict Bar Muscle-Up', weeks: Math.max(1, (10 - PULL_STEPS.findIndex(s=>s.id === pullStep)) * 12), color: 'text-emerald-400' },
                         { name: 'Full Human Flag', weeks: Math.max(1, (10 - CORE_STEPS.findIndex(s=>s.id === coreStep)) * 10), color: 'text-yellow-400' },
                         { name: 'Elite Arm Wrestling', weeks: Math.max(1, (5 - GRIP_STEPS.findIndex(s=>s.id === gripStep)) * 20), color: 'text-purple-400' },
                       ].map(proj => (
                          <div key={proj.name} className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all shadow-inner backdrop-blur-md">
                            <div className={`text-xs uppercase font-black tracking-widest ${proj.color} mb-2`}>{proj.name}</div>
                            <div className="text-4xl font-black text-slate-200 font-sans tracking-tight">~{proj.weeks} <span className="text-base text-slate-500 font-medium">weeks away</span></div>
                          </div>
                       ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentPage === 'roadmap' && (
              <motion.div key="roadmap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MasterRoadmap pushStep={pushStep} pullStep={pullStep} coreStep={coreStep} gripStep={gripStep} logs={logs} />
              </motion.div>
            )}

            {currentPage === 'planner' && (
              <motion.div key="planner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <DailyPlanner logs={logs} onLogWorkout={handleLogWorkout} pushStep={pushStep} pullStep={pullStep} coreStep={coreStep} gripStep={gripStep} />
              </motion.div>
            )}

            {currentPage === 'logs' && (
              <motion.div key="logs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <HistoryTracker 
                  logs={logs} 
                  onDeleteLog={handleDeleteLog} 
                  profile={profile}
                  pushStep={pushStep}
                  pullStep={pullStep}
                  coreStep={coreStep}
                  gripStep={gripStep}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* PR / LEVEL UP MODALS */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
              onClick={() => setConfirmAction(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.15 }}
              className="bg-slate-900 border-2 border-slate-700 p-8 rounded-2xl max-w-sm w-full text-center space-y-6 shadow-[0_0_30px_rgba(0,0,0,0.4)] font-mono relative z-[110]"
            >
              <h3 className="text-xl font-bold text-slate-100">{confirmAction.message}</h3>
              <div className="flex gap-4">
                <button 
                  onClick={() => setConfirmAction(null)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-lg uppercase transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmAction.onConfirm}
                  className="flex-1 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 font-bold py-3 rounded-lg uppercase transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {prReward && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
              onClick={() => setPrReward(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.15 }}
              className="bg-slate-900 border-2 border-indigo-500 p-8 rounded-2xl max-w-md w-full text-center space-y-6 shadow-[0_0_30px_rgba(99,102,241,0.4)] font-mono relative z-[110]"
            >
              <Trophy size={48} className="mx-auto text-indigo-400 animate-bounce" />
              <h3 className="text-xl font-black text-slate-100 tracking-wider">NEW RECORD MET!</h3>
              <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                <p className="text-xs text-slate-400 uppercase tracking-wider">{prReward.exercise}</p>
                <p className="text-3xl font-black text-indigo-400 mt-1">{prReward.val}</p>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>

      {/* Floating Quick Log Button */}
      <button
        onClick={() => setIsQuickLogOpen(true)}
        className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[120] bg-cyan-600 hover:bg-cyan-500 text-white rounded-full p-4 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all hover:scale-110 flex items-center justify-center group"
        title="Quick Log"
        id="floating-quick-log-btn"
      >
        <Plus size={28} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => setIsQuickLogOpen(false)}
        onLogWorkout={handleLogWorkout}
        pushStep={pushStep}
        pullStep={pullStep}
        coreStep={coreStep}
        gripStep={gripStep}
      />
    </div>
  );
}
