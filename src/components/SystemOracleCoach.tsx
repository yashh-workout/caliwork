import { useState } from 'react';
import { UserProfile, LogEntry, CustomExercise } from '../types';
import { Eye, Terminal, Sparkles, AlertCircle, RefreshCw, Lock, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SystemOracleCoachProps {
  profile: UserProfile;
  logs: LogEntry[];
  customExercises: CustomExercise[];
}

export default function SystemOracleCoach({ profile, logs, customExercises }: SystemOracleCoachProps) {
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const startAssessment = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    const loadingStages = [
      '⚡ Aligning System Status indicators...',
      '🔍 Inspecting Hunter shoulder & joint kinetic load logs...',
      '🏏 Factoring fast bowling arm rotational stress overrides...',
      '🧬 Estimating calisthenic leveling curves for muscle recruitment...',
      '🌌 Awakening the Shadow Monarch Core tactical advisors...'
    ];

    let stageIndex = 0;
    setLoadingMessage(loadingStages[stageIndex]);

    const interval = setInterval(() => {
      stageIndex++;
      if (stageIndex < loadingStages.length) {
        setLoadingMessage(loadingStages[stageIndex]);
      }
    }, 1200);

    try {
      const res = await fetch('/api/oracle-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, logs, customExercises }),
      });

      clearInterval(interval);

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData?.error || 'System response failed.');
      }

      const data = await res.json();
      setResponse(data.text);
    } catch (e: any) {
      clearInterval(interval);
      setError(e.message || 'The System Oracle is busy regenerating. Verify your Gemini key setup.');
    } finally {
      setLoading(false);
    }
  };

  // Convert raw Markdown text from Gemini to highly styled HTML blocks
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');

    return (
      <div className="space-y-4 font-mono text-xs leading-relaxed text-slate-300">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          const uniqueLineKey = `oracle-line-${idx}`;

          // Check main major sections (### or ## or **)
          if (trimmed.startsWith('###') || trimmed.startsWith('##') || trimmed.startsWith('**[')) {
            const cleanTitle = trimmed
              .replace(/###/g, '')
              .replace(/##/g, '')
              .replace(/\*\*/g, '')
              .trim();

            return (
              <h5 key={uniqueLineKey} className="text-sm font-bold text-cyan-400 uppercase tracking-widest mt-6 border-l-2 border-cyan-500 pl-2">
                {cleanTitle}
              </h5>
            );
          }

          // Check lists starting with * or -
          if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            const cleanList = trimmed.substring(1).trim().replace(/\*\*/g, '');
            return (
              <li key={uniqueLineKey} className="list-none ml-2 text-slate-300 flex items-start gap-2 mt-1">
                <span className="text-cyan-500 font-extrabold mt-0.5">▪</span>
                <span>{cleanList}</span>
              </li>
            );
          }

          if (trimmed === '') return <div key={uniqueLineKey} className="h-2" />;

          // Default text paragraphs
          const cleanText = trimmed.replace(/\*\*/g, '');
          return <p key={uniqueLineKey}>{cleanText}</p>;
        })}
      </div>
    );
  };

  return (
    <div id="system-oracle-panel" className="bg-slate-900 border-2 border-purple-500/40 rounded-xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Visual cybernetic accent highlights */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-cyan-500 to-purple-500"></div>

      <div className="flex items-center justify-between mb-4 border-b border-purple-500/20 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-purple-500/10 border border-purple-400/40 rounded-lg text-purple-400">
            <Radio className="animate-pulse" size={18} />
          </div>
          <div>
            <h3 className="text-sm font-mono font-bold text-slate-100 tracking-wider uppercase">
              System Assessment Module
            </h3>
            <p className="text-[10px] text-slate-400 font-sans">
              Tactical AI Advisor • Connected via system protocols
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-300 font-mono leading-relaxed mb-6">
        Consult the Absolute Oracle to run an offline tactical scan. The Oracle reads your cricket bowling activities, arm wrestling holds, and progression states to prevent fatigue injury and boost your level.
      </p>

      {/* ACTION TRIGGER */}
      {!loading && !response && (
        <button
          id="consult-oracle-btn"
          onClick={startAssessment}
          className="w-full py-4.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-slate-100 font-mono font-extrabold text-xs tracking-widest rounded-xl transition uppercase flex items-center justify-center gap-2.5 shadow-[0_0_15px_rgba(168,85,247,0.3)] animate-pulse"
        >
          <Sparkles size={16} /> [ ACTIVATE SYSTEM DIAGNOSTICS ]
        </button>
      )}

      {/* LOADING SCREEN */}
      {loading && (
        <div id="oracle-loading-screen" className="p-6 bg-slate-950 border border-purple-500/30 rounded-lg text-center space-y-4">
          <RefreshCw className="mx-auto text-purple-400 animate-spin" size={32} />
          <h4 className="text-xs font-mono font-bold text-purple-300 animate-pulse uppercase tracking-widest">
            {loadingMessage}
          </h4>
          <p className="text-[10.5px] text-slate-500 font-sans">
            Please stand by. Analyzing neural-kinetic connections...
          </p>
        </div>
      )}

      {/* ERROR SCREEN */}
      {error && (
        <div id="oracle-error-screen" className="p-4 bg-red-950/20 border border-red-500/30 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-red-400 font-mono text-xs font-bold">
            <AlertCircle size={16} /> TACTICAL COMMUNICATION FAILED
          </div>
          <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
            {error}
          </p>
          <button
            onClick={startAssessment}
            className="text-xs text-cyan-400 underline font-mono hover:text-cyan-300 transition"
          >
            Re-establish Connection Link
          </button>
        </div>
      )}

      {/* RESPONSE VIEW */}
      {response && !loading && (
        <motion.div
          id="oracle-response-area"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <div className="p-5 bg-slate-950 border border-cyan-500/30 rounded-lg min-h-[220px] max-h-[380px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-2 mb-3">
              <Terminal size={14} className="text-cyan-400" />
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Oracle Session Logs Received</span>
            </div>
            {renderMarkdown(response)}
          </div>

          <div className="flex gap-2">
            <button
              id="re-scan-oracle-btn"
              onClick={startAssessment}
              className="flex-1 py-2 bg-slate-950 border border-purple-500/30 hover:border-purple-400 text-purple-300 rounded font-mono text-[10.5px] tracking-widest uppercase transition"
            >
              Request Re-Diagnostic
            </button>
            <button
              id="clear-oracle-btn"
              onClick={() => setResponse(null)}
              className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-300 rounded font-mono text-[10.5px] tracking-widest uppercase transition"
            >
              Clear
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
