import { TrendingUp, RefreshCw, ArrowRight, BrainCircuit, ShieldAlert, Zap } from 'lucide-react';

export default function ProgressionEngineInfo() {
  return (
    <div id="progression-engine-panel" className="bg-slate-900 border border-purple-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden font-mono">
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex items-center gap-3 mb-4 border-b border-purple-500/20 pb-3">
        <div className="p-2 bg-purple-500/10 border border-purple-400/30 rounded-lg text-purple-400">
          <BrainCircuit size={20} />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-100 tracking-wide uppercase">
            Micro-Step Engine
          </h3>
          <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Direct Adaptation Matrices</p>
        </div>
      </div>

      <p className="text-[10px] text-slate-350 leading-relaxed mb-4">
        Arbitrary level jumps are completely discarded. The System enforces a linear calisthenics matrix with active 0.5-step "bridge" escalators and protective auto-fallbacks.
      </p>

      <div className="space-y-4 text-[10px]">
        {/* Branch 1 */}
        <div className="p-2.5 bg-slate-950/40 border border-slate-800 rounded-lg space-y-1.5">
          <p className="font-extrabold text-cyan-400 uppercase tracking-widest text-[9px]">PUSH_BRANCH PATHWAY</p>
          <div className="text-[9px] text-slate-400 leading-relaxed space-y-1">
            <p>• <span className="text-slate-200">STEP 1.0:</span> Regular Push-ups (Gate: ≥12 reps)</p>
            <p>• <span className="text-slate-200">STEP 1.5:</span> Incline Close-Grip (Gate: ≥15 reps; <span className="text-red-400">Fallback:</span> &lt;5 reps x2 consecutive workouts)</p>
            <p>• <span className="text-slate-200">STEP 2.0:</span> Flat Diamond (Gate: ≥12 reps; <span className="text-red-400">Fallback:</span> 0 reps)</p>
            <p>• <span className="text-slate-200">STEP 2.5:</span> Wall Pike Holds (Gate: ≥45s hold; <span className="text-red-400">Fallback:</span> &lt;15s hold)</p>
            <p>• <span className="text-slate-200">STEP 3.0:</span> Wall Handstands & HSPU Negatives</p>
          </div>
        </div>

        {/* Branch 2 */}
        <div className="p-2.5 bg-slate-950/40 border border-slate-800 rounded-lg space-y-1.5">
          <p className="font-extrabold text-emerald-400 uppercase tracking-widest text-[9px]">PULL_BRANCH PATHWAY</p>
          <div className="text-[9px] text-slate-400 leading-relaxed space-y-1">
            <p>• <span className="text-slate-200">STEP 1.0:</span> Active Dead Hangs (Gate: ≥45s hold)</p>
            <p>• <span className="text-slate-200">STEP 1.5:</span> Inverted Body Rows (Gate: ≥12 reps; <span className="text-red-400">Fallback:</span> &lt;4 reps)</p>
            <p>• <span className="text-slate-200">STEP 2.0:</span> 5s Chin-up Negatives (Gate: ≥8 reps; <span className="text-red-400">Fallback:</span> &lt;3 reps)</p>
            <p>• <span className="text-slate-200">STEP 2.5:</span> Band-Assisted Pullups (Gate: ≥5 reps; <span className="text-red-400">Fallback:</span> &lt;2 reps)</p>
            <p>• <span className="text-slate-200">STEP 3.0:</span> Strict Pull-ups (Clean Lockout)</p>
          </div>
        </div>

        {/* Branch 3 */}
        <div className="p-2.5 bg-slate-950/40 border border-slate-800 rounded-lg space-y-1.5">
          <p className="font-extrabold text-purple-400 uppercase tracking-widest text-[9px]">GRIP_STAMINA PATHWAY</p>
          <div className="text-[9px] text-slate-400 leading-relaxed space-y-1">
            <p>• <span className="text-slate-200">STEP 1.0:</span> Forearm Planks & Dumbbells (Gate: ≥60s/50s)</p>
            <p>• <span className="text-slate-200">STEP 1.5:</span> Plank-to-Pike Walks (Gate: ≥45s; <span className="text-red-400">Fallback:</span> &lt;15s)</p>
            <p>• <span className="text-slate-200">STEP 2.0:</span> Side Planks & Isometric Arm Wrestling Holds</p>
          </div>
        </div>

        {/* Note block */}
        <div className="p-2.5 bg-red-950/20 border border-red-500/30 rounded-lg flex gap-2 items-start">
          <ShieldAlert size={14} className="text-red-400 shrink-0 mt-0.5 animate-pulse" />
          <p className="text-[8.5px] text-red-200 leading-normal">
            <strong>JOINT PROTECTION PROTOCOL:</strong> Falling below active step stamina thresholds triggers instant joint protection calibration. The System automatically scaling back secures your elbows and bicep insertion points.
          </p>
        </div>
      </div>
    </div>
  );
}
