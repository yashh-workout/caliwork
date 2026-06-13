import React, { useState, useEffect } from 'react';
import { X, Copy, FileText, Sparkles, Check, Download, BrainCircuit } from 'lucide-react';
import { LogEntry, UserProfile } from '../types';
import { PUSH_STEPS, PULL_STEPS, CORE_STEPS, GRIP_STEPS } from '../data/steps';

interface AIExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: LogEntry[];
  profile: UserProfile;
  pushStep: string;
  pullStep: string;
  coreStep: string;
  gripStep: string;
}

export default function AIExportModal({
  isOpen,
  onClose,
  logs,
  profile,
  pushStep,
  pullStep,
  coreStep,
  gripStep
}: AIExportModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  if (!isOpen) return null;

  // Active exercises configurations
  const currentPush = PUSH_STEPS.find(s => s.id === pushStep) || PUSH_STEPS[0];
  const currentPull = PULL_STEPS.find(s => s.id === pullStep) || PULL_STEPS[0];
  const currentCore = CORE_STEPS.find(s => s.id === coreStep) || CORE_STEPS[0];
  const currentGrip = GRIP_STEPS.find(s => s.id === gripStep) || GRIP_STEPS[0];

  // Raw logs sorted chronologically for the AI analysis
  const sortedLogsChronological = [...logs].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Group logs by exercise to calculate stats
  const logsByExercise: Record<string, LogEntry[]> = {};
  logs.forEach(log => {
    if (!logsByExercise[log.exerciseName]) {
      logsByExercise[log.exerciseName] = [];
    }
    logsByExercise[log.exerciseName].push(log);
  });

  // Calculate detailed parameters per exercise
  const exerciseStatsList = Object.keys(logsByExercise).map(exName => {
    const exLogs = logsByExercise[exName].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const values = exLogs.map(l => l.value);
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values);
    const sum = values.reduce((acc, v) => acc + v, 0);
    const avgVal = parseFloat((sum / values.length).toFixed(1));
    const firstLog = exLogs[0];
    const latestLog = exLogs[exLogs.length - 1];
    const totalImprovement = latestLog.value - firstLog.value;

    // Find custom steps config
    const stepConfig = [...PUSH_STEPS, ...PULL_STEPS, ...CORE_STEPS, ...GRIP_STEPS].find(
      s => s.name.toLowerCase() === exName.toLowerCase()
    );
    const unit = stepConfig?.targetType === 'reps' ? 'Reps' : 'Seconds';

    return {
      name: exName,
      count: exLogs.length,
      max: maxVal,
      min: minVal,
      avg: avgVal,
      firstDate: new Date(firstLog.date).toLocaleDateString(),
      firstVal: firstLog.value,
      latestDate: new Date(latestLog.date).toLocaleDateString(),
      latestVal: latestLog.value,
      improvement: totalImprovement,
      unit,
      rawLogsCount: exLogs.length
    };
  });

  // Build the compiled markdown payload
  const buildPayload = () => {
    const today = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    let statsSection = '';
    if (exerciseStatsList.length === 0) {
      statsSection = 'No workout logs recorded yet. Ready to start training to establish values!\n';
    } else {
      exerciseStatsList.forEach(stat => {
        statsSection += `### ${stat.name} Summary
- Total Sessions Logged: ${stat.count}
- Personal Best / Max Performance: ${stat.max} ${stat.unit}
- Baseline / Min Performance: ${stat.min} ${stat.unit}
- Average Output: ${stat.avg} ${stat.unit}
- First Entry: ${stat.firstDate} with ${stat.firstVal} ${stat.unit}
- Latest Entry: ${stat.latestDate} with ${stat.latestVal} ${stat.unit}
- Net Absolute Progress: ${stat.improvement >= 0 ? '+' : ''}${stat.improvement} ${stat.unit}
\n`;
      });
    }

    let logsSection = '';
    if (sortedLogsChronological.length === 0) {
      logsSection = 'No chronological logs recorded yet.\n';
    } else {
      sortedLogsChronological.forEach(log => {
        const d = new Date(log.date);
        const datetimeStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const prTag = log.isPR ? ' [⭐ PERSONAL RECORD (PR)]' : '';
        const noteStr = log.notes ? ` | Notes: "${log.notes}"` : '';
        logsSection += `- [${datetimeStr}] ${log.exerciseName} -> ${log.value} ${prTag}${noteStr}\n`;
      });
    }

    return `# CALISTHENICS DYNAMIC PROGRESSION ENGINE DATA
Exported On: ${today} (UTC)

## ATHLETE IDENTIFICATION
- Name: ${profile.name}
- Current General Level: ${profile.level}
- Athlete Rank: ${profile.rank}

## ATHLETE ATTRIBUTE SPLIT
- Strength Progress: Level ${profile.stats.strength} (XP: ${profile.stats.strengthXp}/${profile.stats.strengthNextXp})
- Stamina Progress: Level ${profile.stats.stamina} (XP: ${profile.stats.staminaXp}/${profile.stats.staminaNextXp})
- Balance Progress: Level ${profile.stats.balance} (XP: ${profile.stats.balanceXp}/${profile.stats.balanceNextXp})
- Grip Progress: Level ${profile.stats.grip} (XP: ${profile.stats.gripXp}/${profile.stats.gripNextXp})

## CURRENT ACTIVE ROADMAP MILESTONES
- Push Category Objective: Step ${currentPush.stepValue} - ${currentPush.name} (Goal: ${currentPush.goal} ${currentPush.targetType})
- Pull Category Objective: Step ${currentPull.stepValue} - ${currentPull.name} (Goal: ${currentPull.goal} ${currentPull.targetType})
- Core Category Objective: Step ${currentCore.stepValue} - ${currentCore.name} (Goal: ${currentCore.goal} ${currentCore.targetType})
- Grip Category Objective: Step ${currentGrip.stepValue} - ${currentGrip.name} (Goal: ${currentGrip.goal} ${currentGrip.targetType})

## METRIC STATS & PEAK RECORDS
${statsSection}
## COMPLETE CHRONOLOGICAL LOGS
${logsSection}
## AI COACHING PROMPT / INSTRUCTIONS
You are an elite Calisthenics master coach, sport scientist, and physical therapist assistant. 
Review my profile levels, objectives, peak performance milestones, and chronological log history above. 

Please perform a high-fidelity diagnostic breakdown and reply with:
1. ATHLETE PERFORMANCE RATING: Assess my current overall rank and attribute levels. Which areas look dominant vs. lagging?
2. WORKOUT FREQUENCY & VOLUME AUDIT: Analyze the intervals between my logged dates. Am I training consistently, or risks of burnout?
3. PROGRESSION RATE: Look at the difference between my first and latest logs. How is my stamina or strength velocity scaling?
4. STAGNATION BUSTER STRATEGIES: Recommend custom periodization rules, concentric/eccentric tweaks, or drop set strategies to break active plateaus on my current objectives.
5. RECOMMENDATION PLAN: Suggest a 4-week split to level up my attributes.
`;
  };

  const payload = buildPayload();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([payload], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `calisthenics_stats_for_ai.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/85 backdrop-blur-md" 
        onClick={onClose}
      />
      
      <div className="bg-[#080d19] border border-white/10 rounded-[2rem] p-6 md:p-8 w-full max-w-2xl relative z-10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Sleek top ambient gradients */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-2.5 rounded-full transition-all duration-200"
          id="close-ai-modal-btn"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="mb-5 relative z-10">
          <div className="flex items-center gap-2 text-fuchsia-400 font-bold text-[11px] uppercase tracking-widest bg-fuchsia-400/5 border border-fuchsia-400/20 px-3 py-1 rounded-full w-max">
            <BrainCircuit size={13} className="animate-pulse" />
            AI Training Intelligence
          </div>
          <h2 className="text-2xl font-black text-white font-sans tracking-tight mt-2 flex items-center gap-2">
            Export Stats for AI Coach
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
            Copy or download this diagnostic payload of history, milestones, and attribute XP levels. Paste it directly into Gemini, ChatGPT, or Claude to receive elite physical coaching, progression plans, and form adjustments.
          </p>
        </div>

        {/* Preview Scrollbox */}
        <div className="flex-1 overflow-y-auto bg-black/40 border border-white/5 rounded-2xl p-4 md:p-5 font-mono text-[11px] text-slate-300 space-y-4 select-all scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <pre className="whitespace-pre-wrap">{payload}</pre>
        </div>

        {/* Stats Quick Readout info */}
        <div className="my-4 flex flex-wrap gap-2 text-[10px] sm:text-xs text-slate-400 border-t border-white/5 pt-4 font-sans">
          <span className="bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
            Logs Compiled: <strong className="text-cyan-400">{logs.length}</strong>
          </span>
          <span className="bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
            Unique Exercises: <strong className="text-emerald-400">{exerciseStatsList.length}</strong>
          </span>
          <span className="bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
            Active Rank: <strong className="text-purple-400">{profile.rank}</strong>
          </span>
        </div>

        {/* Actions Button Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10 pt-2">
          <button
            onClick={handleCopy}
            className={`w-full py-3.5 px-5 rounded-xl font-sans font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(168,85,247,0.2)] active:scale-[0.99]
              ${copied 
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                : 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white hover:scale-[1.01]'}`}
            id="copy-ai-payload-btn"
          >
            {copied ? (
              <>
                <Check size={18} />
                Copied Payload!
              </>
            ) : (
              <>
                <Copy size={18} />
                Copy Payload for AI
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="w-full bg-slate-800 hover:bg-slate-700 hover:border-slate-600 border border-slate-700 text-slate-200 py-3.5 px-5 rounded-xl font-sans font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            id="download-ai-payload-btn"
          >
            <Download size={18} />
            Download Markdown File
          </button>
        </div>
      </div>
    </div>
  );
}
