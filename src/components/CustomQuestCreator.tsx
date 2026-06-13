import React, { useState } from 'react';
import { PlusCircle, Sparkles } from 'lucide-react';
import { CustomExercise, TrackingType } from '../types';

interface CustomQuestCreatorProps {
  onAddCustomMetric: (exercise: CustomExercise) => void;
}

export default function CustomQuestCreator({ onAddCustomMetric }: CustomQuestCreatorProps) {
  const [name, setName] = useState('');
  const [trackingType, setTrackingType] = useState<TrackingType>('reps');
  const [category, setCategory] = useState<'Push' | 'Pull' | 'Core' | 'Skill' | 'Arm Wrestling'>('Arm Wrestling');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setMessage('Name field cannot be left blank.');
      return;
    }

    const newExercise: CustomExercise = {
      id: `custom_${Date.now()}`,
      name: name.trim(),
      trackingType,
      category,
    };

    onAddCustomMetric(newExercise);
    setName('');
    setMessage(`Successfully customized metric: "${newExercise.name}"`);
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div id="custom-quest-container" className="bg-slate-900 border border-cyan-500/30 rounded-xl p-6 shadow-2xl relative">
      <div className="flex items-center gap-3 mb-4 border-b border-cyan-500/20 pb-3">
        <div className="p-2 bg-cyan-500/10 border border-cyan-400/30 rounded-lg text-cyan-400">
          <PlusCircle size={20} />
        </div>
        <h3 className="text-md font-mono font-bold text-slate-100 tracking-wide uppercase">
          Create Custom Quest Metric
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs text-slate-200">
        {/* Name input */}
        <div className="space-y-1.5">
          <label className="block text-slate-400 uppercase tracking-widest font-bold">Quest Metric Name</label>
          <input
            id="custom-metric-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Left Arm Cup Isometric"
            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-cyan-300 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            maxLength={32}
          />
        </div>

        {/* Tracking Type Toggle */}
        <div className="space-y-1.5">
          <label className="block text-slate-400 uppercase tracking-widest font-bold">Metrics Format</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="track-reps-btn"
              type="button"
              onClick={() => setTrackingType('reps')}
              className={`py-2 rounded border font-bold transition text-center ${
                trackingType === 'reps'
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.15)]'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              Reps & Weight / Count
            </button>
            <button
              id="track-seconds-btn"
              type="button"
              onClick={() => setTrackingType('seconds')}
              className={`py-2 rounded border font-bold transition text-center ${
                trackingType === 'seconds'
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.15)]'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              Time Limit (Seconds)
            </button>
          </div>
        </div>

        {/* Category selector */}
        <div className="space-y-1.5">
          <label className="block text-slate-400 uppercase tracking-widest font-bold">Combat Focus Domain</label>
          <select
            id="custom-metric-category-select"
            value={category}
            onChange={(e: any) => setCategory(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="Arm Wrestling">Arm Wrestling Static PR</option>
            <option value="Push">Push Progressions</option>
            <option value="Pull">Pull Pathway</option>
            <option value="Core">Core Endurance</option>
            <option value="Skill">Skill & Isometrics</option>
          </select>
        </div>

        {/* Submit */}
        <button
          id="submit-custom-metric-btn"
          type="submit"
          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2.5 rounded transition uppercase flex items-center justify-center gap-1.5 shadow-md font-mono"
        >
          <Sparkles size={14} /> Inject Custom Quest Metric
        </button>

        {message && (
          <p id="custom-metric-msg" className="text-[11px] text-cyan-400 text-center animate-pulse bg-cyan-950/20 border border-cyan-500/30 py-1.5 rounded mt-2">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
