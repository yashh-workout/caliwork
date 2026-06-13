import React, { useState } from 'react';
import { LogEntry, CustomExercise } from '../types';
import { Trophy, CheckCircle, Zap, Dumbbell, Shield, Sword, Sparkles, AlertTriangle, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StepConfig, PUSH_STEPS, PULL_STEPS, GRIP_STEPS, CORE_STEPS } from '../data/steps';

interface DailyQuestsProps {
  logs: LogEntry[];
  customExercises: CustomExercise[];
  onLogWorkout: (exerciseName: string, value: number, notes: string) => void;
  xpRewardNotify: (xp: number, prUnlocked: boolean) => void;
  pushStep: string;
  setPushStep: (s: string) => void;
  pullStep: string;
  setPullStep: (s: string) => void;
  gripStep: string;
  setGripStep: (s: string) => void;
}

export default function DailyQuests({
  logs,
  customExercises,
  onLogWorkout,
  xpRewardNotify,
  pushStep,
  setPushStep,
  pullStep,
  setPullStep,
  gripStep,
  setGripStep,
}: DailyQuestsProps) {
  const [activeTab, setActiveTab] = useState<'A' | 'B' | 'C' | 'custom'>('A');
  const [inputValue1, setInputValue1] = useState('');
  const [inputValue2, setInputValue2] = useState('');
  const [notes1, setNotes1] = useState('');
  const [notes2, setNotes2] = useState('');
  const [customExerciseId, setCustomExerciseId] = useState('');
  const [customValue, setCustomValue] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [logSuccess, setLogSuccess] = useState<string | null>(null);

  // Helper: Find historical max for a specific exercise name
  const getHistoricalMax = (exerciseName: string): number => {
    const relevantLogs = logs.filter(
      (l) => l.exerciseName.toLowerCase() === exerciseName.toLowerCase()
    );
    if (relevantLogs.length === 0) return 0;
    return Math.max(...relevantLogs.map((l) => l.value));
  };

  // ADAPTIVE STEP CALCULATIONS BASED ON STATE PROPS
  const activePushObj = PUSH_STEPS.find((s) => s.id === pushStep) || PUSH_STEPS[0];
  const maxPushValue = getHistoricalMax(activePushObj.name);

  const activePullObj = PULL_STEPS.find((s) => s.id === pullStep) || PULL_STEPS[0];
  const maxPullValue = getHistoricalMax(activePullObj.name);

  const activeGripObj = GRIP_STEPS.find((s) => s.id === gripStep) || GRIP_STEPS[0];
  const maxGripValue = getHistoricalMax(activeGripObj.name);

  // Quest submissions
  const handleQuestSubmit = (e: React.FormEvent, questSlot: '1' | '2') => {
    e.preventDefault();
    let exerciseName = '';
    let valStr = '';
    let notes = '';

    if (activeTab === 'A') {
      if (questSlot === '1') {
        exerciseName = activePushObj.name;
        valStr = inputValue1;
        notes = notes1;
        setInputValue1('');
        setNotes1('');
      } else {
        // Option A2 Accessory: Steady handstand support
        exerciseName = 'Wallpike Shoulder Holds';
        valStr = inputValue2;
        notes = notes2;
        setInputValue2('');
        setNotes2('');
      }
    } else if (activeTab === 'B') {
      if (questSlot === '1') {
        exerciseName = activePullObj.name;
        valStr = inputValue1;
        notes = notes1;
        setInputValue1('');
        setNotes1('');
      } else {
        // Option B2 Accessory
        exerciseName = '45-degree Isometric Dumbbell Hold';
        valStr = inputValue2;
        notes = notes2;
        setInputValue2('');
        setNotes2('');
      }
    } else {
      // Tab C
      if (questSlot === '1') {
        exerciseName = activeGripObj.name;
        valStr = inputValue1;
        notes = notes1;
        setInputValue1('');
        setNotes1('');
      } else {
        // Option C2 Accessory
        exerciseName = 'Wrist Pronation Belt Leads';
        valStr = inputValue2;
        notes = notes2;
        setInputValue2('');
        setNotes2('');
      }
    }

    const value = parseInt(valStr, 10);
    if (isNaN(value) || value <= 0) {
      alert('Please enter a valid positive number.');
      return;
    }

    // Check if new PR
    const currentMax = getHistoricalMax(exerciseName);
    const isNewPR = value > currentMax;

    // Save
    onLogWorkout(exerciseName, value, notes);

    // Toast feed
    const xpGained = 15 + (isNewPR ? 35 : 0);
    xpRewardNotify(xpGained, isNewPR);

    setLogSuccess(`Logged Quest Slot: "${exerciseName}". Adaptation XP added!`);
    setTimeout(() => setLogSuccess(null), 3500);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExerciseId) {
      alert('Select a customized exercise to track.');
      return;
    }

    const value = parseInt(customValue, 10);
    if (isNaN(value) || value <= 0) {
      alert('Write a valid measurement value.');
      return;
    }

    const matched = customExercises.find((ex) => ex.id === customExerciseId);
    if (!matched) return;

    const currentMax = getHistoricalMax(matched.name);
    const isNewPR = value > currentMax;

    onLogWorkout(matched.name, value, customNotes);

    const xpGained = 10 + (isNewPR ? 25 : 0);
    xpRewardNotify(xpGained, isNewPR);

    setCustomValue('');
    setCustomNotes('');
    setLogSuccess(`Logged custom quest: "${matched.name}". Dynamic +${xpGained} XP!`);
    setTimeout(() => setLogSuccess(null), 3500);
  };

  // EXQUISITE ROADMAP LINE RENDERER
  const renderRoadmapLine = (steps: StepConfig[], activeStepId: string, prefix: string) => {
    const activeIndex = steps.findIndex((s) => s.id === activeStepId);

    return (
      <div className="mb-6 p-4 bg-slate-950/80 rounded-xl border border-cyan-500/20 font-mono shadow-inner">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            Skill Roadmap Line
          </span>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wide">
            {activeIndex + 1} / {steps.length} BRIDGES MATCHED
          </span>
        </div>

        {/* Dynamic Connected Visual Track */}
        <div className="relative flex items-center justify-between px-3 mt-5 mb-5">
          {/* Base Connection Strip */}
          <div className="absolute left-6 right-6 h-[2.5px] bg-slate-800/80 z-0 rounded-full"></div>
          {/* Completed Glowing Track */}
          <div
            className="absolute left-6 h-[2.5px] bg-gradient-to-r from-cyan-500 to-indigo-500 z-0 transition-all duration-700 rounded-full shadow-[0_0_8px_#00f0ff]"
            style={{
              width: `${(activeIndex / (steps.length - 1)) * 90}%`,
            }}
          ></div>

          {steps.map((st, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;
            const isLocked = idx > activeIndex;

            let requirementLabel = '';
            if (isLocked) {
              const prevConfig = steps[idx - 1];
              const prevMax = getHistoricalMax(prevConfig.name);
              const remaining = Math.max(0, prevConfig.goal - prevMax);
              requirementLabel = `Locked: Perform ${remaining} ${prevConfig.targetType === 'reps' ? 'more reps' : 'more seconds'} on "${prevConfig.name}" to unlock ${st.name}.`;
            }

            return (
              <div key={`${prefix}-node-${st.id}`} className="relative flex flex-col items-center z-10 group">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black transition-all duration-300 cursor-pointer ${
                    isCompleted
                      ? 'bg-cyan-500 text-slate-950 border border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                      : isActive
                        ? 'bg-slate-950 text-cyan-400 border-2 border-cyan-400 shadow-[0_0_15px_#00f0ff] animate-pulse scale-110'
                        : 'bg-slate-950 text-slate-600 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {isCompleted ? '✓' : st.stepValue}
                </div>

                {/* Cyber Hover Tooltip */}
                <div className="absolute top-9 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/95 border border-slate-800 text-[9px] text-slate-100 p-2.5 rounded-lg z-50 pointer-events-none mt-1 shadow-2xl max-w-[190px] text-center border-t-cyan-500">
                  <p className="font-extrabold text-cyan-400 tracking-wider uppercase">{st.name}</p>
                  <p className="text-[8px] text-slate-400 mt-1">Target Gate: <span className="text-yellow-400 font-bold">{st.goal} {st.targetType}</span></p>
                  {isLocked && <p className="text-[8px] text-red-400 mt-1.5 leading-tight">{requirementLabel}</p>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Real-time Requirement Output Log */}
        <div className="space-y-1 mt-6 border-t border-slate-900 pt-3">
          {steps.map((st, idx) => {
            const isLocked = idx > activeIndex;
            if (!isLocked) return null;

            const prevConfig = steps[idx - 1];
            const prevMax = getHistoricalMax(prevConfig.name);
            const remaining = Math.max(0, prevConfig.goal - prevMax);

            return (
              <div
                key={`line-req-${prefix}-${st.id}`}
                className="text-[9px] text-slate-500 flex items-center gap-1.5 bg-slate-950/30 p-2 rounded-md border border-slate-900/60 transition hover:bg-slate-950/50"
              >
                <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></div>
                <span className="font-mono">
                  <span className="text-slate-400 font-extrabold">Step {st.stepValue} Locked:</span> Achieve <span className="text-cyan-400 font-black">{remaining}</span> {prevConfig.targetType === 'reps' ? 'more reps' : 'more seconds'} on <span className="font-bold text-slate-300">"{prevConfig.name}"</span> (Current best: {prevMax}) to unlock.
                </span>
              </div>
            );
          })}
          {activeIndex === steps.length - 1 && (
            <div className="text-[10px] text-emerald-400 font-mono text-center bg-emerald-950/10 p-2 rounded border border-emerald-500/20">
              🏆 ULTIMATE ADAPTIVE MATRICES SATURATED. ALL STEPS COMPLETE!
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="daily-quests-board" className="bg-slate-900 border border-cyan-500/30 rounded-xl p-6 shadow-2xl relative">
      {/* Tabs */}
      <div className="flex border-b border-cyan-500/20 mb-6">
        <button
          id="quest-tab-a"
          onClick={() => setActiveTab('A')}
          className={`flex-1 py-3 text-sm font-mono font-bold tracking-wider transition ${
            activeTab === 'A'
              ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-950/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
          }`}
        >
          Quest Day A
          <span className="block text-[9px] text-slate-500 font-sans tracking-tight">Push & Handstand</span>
        </button>
        <button
          id="quest-tab-b"
          onClick={() => setActiveTab('B')}
          className={`flex-1 py-3 text-sm font-mono font-bold tracking-wider transition ${
            activeTab === 'B'
              ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-950/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
          }`}
        >
          Quest Day B
          <span className="block text-[9px] text-slate-500 font-sans tracking-tight">Pull & Arm Wrestling</span>
        </button>
        <button
          id="quest-tab-c"
          onClick={() => setActiveTab('C')}
          className={`flex-1 py-3 text-sm font-mono font-bold tracking-wider transition ${
            activeTab === 'C'
              ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-950/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
          }`}
        >
          Quest Day C
          <span className="block text-[9px] text-slate-500 font-sans tracking-tight">Core & Skill</span>
        </button>
        <button
          id="quest-tab-custom"
          onClick={() => setActiveTab('custom')}
          className={`flex-1 py-3 text-sm font-mono font-bold tracking-wider transition ${
            activeTab === 'custom'
              ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-950/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
          }`}
        >
          Custom
          <span className="block text-[9px] text-slate-500 font-sans tracking-tight">Personal PRs</span>
        </button>
      </div>

      {logSuccess && (
        <div id="quest-success-prompt" className="mb-4 p-2.5 bg-emerald-950/30 border border-emerald-500/40 text-emerald-300 text-xs text-center font-mono rounded animate-bounce">
          {logSuccess}
        </div>
      )}

      {/* RENDER ACTIVE QUEST */}
      <AnimatePresence mode="wait">
        {activeTab === 'A' && (
          <motion.div
            key="day-a"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Visual Skill Roadmap */}
            {renderRoadmapLine(PUSH_STEPS, pushStep, 'push')}

            {/* Exercise Slot 1 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-blue-500/10 border border-blue-400/30 text-blue-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    Slot A1 • Calisthenics Push Pathway (Active Step)
                  </span>
                  <h4 className="text-md font-mono font-extrabold text-slate-200 mt-2">
                    Step {activePushObj.stepValue}: {activePushObj.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    {activePushObj.description}
                  </p>
                  <div className="flex gap-4 mt-2.5 text-[10px] font-mono text-slate-500">
                    <span>Advance Gate: <span className="text-yellow-500 font-bold">{activePushObj.goal} {activePushObj.targetType}</span></span>
                    <span>Hold Record: <span className="text-cyan-400 font-bold">{maxPushValue || '0'} {activePushObj.targetType}</span></span>
                  </div>
                </div>
                <Dumbbell className="text-blue-405 text-cyan-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '1')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-a-val1"
                  type="number"
                  required
                  placeholder={activePushObj.targetType === 'reps' ? 'Total Clean Reps' : 'Hold Time (seconds)'}
                  value={inputValue1}
                  onChange={(e) => setInputValue1(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-a-notes1"
                  type="text"
                  placeholder="Notes (e.g., Strict elbow lockout)"
                  value={notes1}
                  onChange={(e) => setNotes1(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-blue-550 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Step Set
                </button>
              </form>
            </div>

            {/* Accessory Exercise 2 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    Slot A2 • Supplementary Overhead Stack Alignment
                  </span>
                  <h4 className="text-md font-mono font-bold text-slate-200 mt-2">
                    Wallpike Shoulder Holds
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    Isometric vertical alignment. Increases vestibular control and deep joint structural stability logs as supplementary metrics.
                  </p>
                  <div className="flex gap-4 mt-2 text-[10px] font-mono text-slate-500">
                    <span>Aesthetic Target: 30s Hold</span>
                    <span>Best Record: <span className="text-cyan-400 font-bold">{getHistoricalMax('Wallpike Shoulder Holds') || 'None'} seconds</span></span>
                  </div>
                </div>
                <Sparkles className="text-cyan-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '2')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-a-val2"
                  type="number"
                  required
                  placeholder="Holding Time (seconds)"
                  value={inputValue2}
                  onChange={(e) => setInputValue2(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-a-notes2"
                  type="text"
                  placeholder="Notes (e.g., Strong overhead locked)"
                  value={notes2}
                  onChange={(e) => setNotes2(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Accessory
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'B' && (
          <motion.div
            key="day-b"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Visual Skill Roadmap */}
            {renderRoadmapLine(PULL_STEPS, pullStep, 'pull')}

            {/* Exercise Slot 1 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-emerald-500/10 border border-emerald-400/30 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    Slot B1 • Pull & Grip Development Pathway (Active Step)
                  </span>
                  <h4 className="text-md font-mono font-extrabold text-slate-200 mt-2">
                    Step {activePullObj.stepValue}: {activePullObj.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    {activePullObj.description}
                  </p>
                  <div className="flex gap-4 mt-2.5 text-[10px] font-mono text-slate-500">
                    <span>Advance Gate: <span className="text-yellow-500 font-bold">{activePullObj.goal} {activePullObj.targetType}</span></span>
                    <span>Hold Record: <span className="text-cyan-400 font-bold">{maxPullValue || '0'} {activePullObj.targetType}</span></span>
                  </div>
                </div>
                <Shield className="text-emerald-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '1')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-b-val1"
                  type="number"
                  required
                  placeholder={activePullObj.targetType === 'reps' ? 'Total Clean Reps' : 'Hold Time (seconds)'}
                  value={inputValue1}
                  onChange={(e) => setInputValue1(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-b-notes1"
                  type="text"
                  placeholder="Notes (e.g., Forearms pumped)"
                  value={notes1}
                  onChange={(e) => setNotes1(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Step Set
                </button>
              </form>
            </div>

            {/* Accessory Exercise 2 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-amber-500/10 border border-amber-400/30 text-amber-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    Slot B2 • Arm Wrestling Tendon Armor
                  </span>
                  <h4 className="text-md font-mono font-bold text-slate-200 mt-2">
                    45-degree Isometric Dumbbell Hold
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    Hold dumbbell at tight 45-degree forearm leverage. Hardens tendon structures for athletic throwing actions.
                  </p>
                  <div className="flex gap-4 mt-2 text-[10px] font-mono text-slate-500">
                    <span>Aesthetic Target: 40s hold</span>
                    <span>Best Record: <span className="text-cyan-400 font-bold">{getHistoricalMax('45-degree Isometric Dumbbell Hold') || 'None'} seconds</span></span>
                  </div>
                </div>
                <Sword className="text-amber-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '2')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-b-val2"
                  type="number"
                  required
                  placeholder="Holding Time (seconds)"
                  value={inputValue2}
                  onChange={(e) => setInputValue2(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-b-notes2"
                  type="text"
                  placeholder="Notes (e.g., Used 15kg bar)"
                  value={notes2}
                  onChange={(e) => setNotes2(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Accessory
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'C' && (
          <motion.div
            key="day-c"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Visual Skill Roadmap */}
            {renderRoadmapLine(GRIP_STEPS, gripStep, 'grip')}

            {/* Exercise Slot 1 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-purple-500/10 border border-purple-400/30 text-purple-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    Slot C1 • Grip & Stamina Development Pathway (Active Step)
                  </span>
                  <h4 className="text-md font-mono font-extrabold text-slate-200 mt-2">
                    Step {activeGripObj.stepValue}: {activeGripObj.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    {activeGripObj.description}
                  </p>
                  <div className="flex gap-4 mt-2.5 text-[10px] font-mono text-slate-500">
                    <span>Advance Gate: <span className="text-yellow-500 font-bold">{activeGripObj.goal} {activeGripObj.targetType}</span></span>
                    <span>Hold Record: <span className="text-cyan-400 font-bold">{maxGripValue || '0'} {activeGripObj.targetType}</span></span>
                  </div>
                </div>
                <Shield className="text-purple-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '1')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-c-val1"
                  type="number"
                  required
                  placeholder="Hold Time (seconds)"
                  value={inputValue1}
                  onChange={(e) => setInputValue1(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-c-notes1"
                  type="text"
                  placeholder="Notes (e.g., Deep belly breathings)"
                  value={notes1}
                  onChange={(e) => setNotes1(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Step Set
                </button>
              </form>
            </div>

            {/* Accessory Exercise 2 */}
            <div className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-pink-500/10 border border-pink-400/30 text-pink-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    Slot C2 • Pronation Tendon Integrity
                  </span>
                  <h4 className="text-md font-mono font-bold text-slate-200 mt-2">
                    Wrist Pronation Belt Leads
                  </h4>
                  <p className="text-[11px] text-slate-400 font-sans mt-1">
                    Isometric and dynamic rotational loading focusing on wrist supination defense lines. Perfect for joint safety.
                  </p>
                  <div className="flex gap-4 mt-2 text-[10px] font-mono text-slate-500">
                    <span>Aesthetic Target: 40s hold</span>
                    <span>Best Record: <span className="text-cyan-400 font-bold">{getHistoricalMax('Wrist Pronation Belt Leads') || 'None'} seconds</span></span>
                  </div>
                </div>
                <Zap className="text-pink-400" size={24} />
              </div>

              {/* Log Form */}
              <form onSubmit={(e) => handleQuestSubmit(e, '2')} className="mt-4 flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-900">
                <input
                  id="day-c-val2"
                  type="number"
                  required
                  placeholder="Total Reps / Seconds"
                  value={inputValue2}
                  onChange={(e) => setInputValue2(e.target.value)}
                  className="flex-1 max-w-[170px] bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  id="day-c-notes2"
                  type="text"
                  placeholder="Notes (e.g., Used pronation belt loading)"
                  value={notes2}
                  onChange={(e) => setNotes2(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-pink-500 hover:bg-pink-400 text-slate-950 font-bold px-4 py-1.5 rounded text-xs tracking-wider transition uppercase"
                >
                  Log Accessory
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'custom' && (
          <motion.div
            key="custom-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {customExercises.length === 0 ? (
              <div className="text-center py-8 bg-slate-950/20 border border-dashed border-slate-800 rounded-lg">
                <Dumbbell className="mx-auto text-slate-600 mb-2" size={28} />
                <p className="text-xs text-slate-500 font-mono">No custom quest metrics initialized yet.</p>
                <p className="text-[10px] text-slate-600 font-mono mt-1">Use the "Create Custom Quest Metric" board on the right to add some!</p>
              </div>
            ) : (
              <form onSubmit={handleCustomSubmit} className="space-y-4 p-4 bg-slate-950/40 border border-slate-800 rounded-lg text-xs font-mono">
                <div>
                  <label className="block text-slate-400 uppercase tracking-widest font-bold mb-1.5">Select Custom Metric focus</label>
                  <select
                    id="custom-metric-select-field"
                    value={customExerciseId}
                    onChange={(e) => setCustomExerciseId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 text-slate-200 focus:outline-none"
                  >
                    <option value="">-- Choose metric to record --</option>
                    {(() => {
                      const seenCustom = new Set<string>();
                      return customExercises.map((ex) => {
                        let uniqueKey = ex.id;
                        if (seenCustom.has(uniqueKey)) {
                          uniqueKey = `${uniqueKey}_dup_${Math.random()}`;
                        }
                        seenCustom.add(uniqueKey);
                        return (
                          <option key={uniqueKey} value={ex.id}>
                            [{ex.category}] {ex.name} ({ex.trackingType === 'seconds' ? 'seconds' : 'reps/weight'})
                          </option>
                        );
                      });
                    })()}
                  </select>
                </div>

                {customExerciseId && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 uppercase tracking-widest font-bold mb-1">
                          Log Value ({customExercises.find((ex) => ex.id === customExerciseId)?.trackingType === 'seconds' ? 'Seconds' : 'Units/Reps'})
                        </label>
                        <input
                          id="custom-metric-value-field"
                          type="number"
                          required
                          value={customValue}
                          onChange={(e) => setCustomValue(e.target.value)}
                          placeholder="e.g., 40"
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-cyan-300 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 uppercase tracking-widest font-bold mb-1">Workout Notes</label>
                        <input
                          id="custom-metric-notes-field"
                          type="text"
                          value={customNotes}
                          onChange={(e) => setCustomNotes(e.target.value)}
                          placeholder="e.g., Pronation angle felt strong"
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      id="save-custom-metric"
                      type="submit"
                      className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2 rounded uppercase transition font-semibold"
                    >
                      Process Log Metric
                    </button>
                  </>
                )}
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
