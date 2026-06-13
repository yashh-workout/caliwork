import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Shield, Sparkles, User, UserPlus, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface CharacterCardProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export default function CharacterCard({ profile, onUpdateProfile }: CharacterCardProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(profile.name);

  const handleNameChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onUpdateProfile({
        ...profile,
        name: newName.trim(),
      });
      setIsEditingName(false);
    }
  };

  const strPct = (profile.stats.strengthXp / profile.stats.strengthNextXp) * 100;
  const staPct = (profile.stats.staminaXp / profile.stats.staminaNextXp) * 100;
  const balPct = (profile.stats.balanceXp / profile.stats.balanceNextXp) * 100;
  const grpPct = (profile.stats.gripXp / profile.stats.gripNextXp) * 100;

  const xpPercentage = Math.min(100, Math.floor((strPct + staPct + balPct + grpPct) / 4));

  return (
    <div id="character-card-container" className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] relative overflow-hidden backdrop-blur-3xl">
      {/* Sleek background mesh glowing effect */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 border-b border-white/10 pb-6 gap-4 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-cyan-300 shadow-[inset_0_1px_rgba(255,255,255,0.1)]">
            <User size={32} />
          </div>
          <div>
            {isEditingName ? (
              <form onSubmit={handleNameChange} className="flex items-center gap-3">
                <input
                  id="hunter-name-input"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-cyan-200 focus:outline-none focus:ring-2 focus:ring-white/20 text-xl font-sans font-bold w-48 shadow-inner"
                  maxLength={16}
                  autoFocus
                />
                <button
                  id="save-name-btn"
                  type="submit"
                  className="bg-white/10 text-white px-4 py-2 rounded-xl text-sm hover:bg-white/20 transition font-sans font-bold border border-white/10 shadow-lg"
                >
                  SAVE
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h3 onClick={() => setIsEditingName(true)} className="text-2xl font-sans font-black text-slate-100 hover:text-cyan-400 cursor-pointer flex items-center gap-2 transition tracking-tight">
                  {profile.name} <span className="text-[10px] text-cyan-500/60 font-sans tracking-normal opacity-0 hover:opacity-100 transition-opacity">(click to edit)</span>
                </h3>
              </div>
            )}
            <p className="text-sm text-slate-400 font-sans mt-1 flex items-center gap-2">
              Status Rank <span className="text-cyan-400 font-extrabold uppercase tracking-wide bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">{profile.rank}</span>
            </p>
          </div>
        </div>

        <div className="text-left md:text-right bg-white/5 p-4 rounded-2xl border border-white/10 shadow-inner">
          <div className="text-4xl font-sans font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-tight">
            Level {profile.level}
          </div>
          <span className="text-[10px] text-slate-500 font-sans tracking-widest uppercase mt-1 block font-bold">
            System Registered
          </span>
        </div>
      </div>

      {/* XP PROGRESS BAR */}
      <div id="character-xp-section" className="mb-8 relative z-10">
        <div className="flex justify-between text-xs font-sans font-bold text-slate-300 mb-2 px-1">
          <span className="tracking-widest uppercase text-slate-400">Mastery Adaptability</span>
          <span className="text-cyan-300">{xpPercentage}%</span>
        </div>
        <div className="w-full h-4 bg-black/40 border border-white/5 rounded-full overflow-hidden p-0.5 shadow-inner backdrop-blur-sm">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${xpPercentage}%` }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_15px_rgba(0,240,255,0.4)] relative"
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="absolute inset-0 bg-white/20 w-full rounded-full" style={{ maskImage: 'linear-gradient(to bottom, white 0%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, white 100%)' }}></div>
          </motion.div>
        </div>
      </div>

      {/* ATTRIBUTES LIST */}
      <div id="character-attributes-list" className="space-y-4 font-sans relative z-10">
        <h4 className="text-sm text-slate-400 uppercase tracking-widest font-black border-b border-white/10 pb-2 mb-4">
          Core Attributes
        </h4>

        {/* Strength Row */}
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 hover:bg-white/[0.07] transition-colors shadow-inner backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="text-base font-black text-slate-200 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-yellow-400/20 shadow-[0_0_15px_rgba(250,204,21,0.2)] text-yellow-400 border border-yellow-400/20"><Zap size={16} /></span>
              STRENGTH
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-slate-500 font-bold tracking-widest">LVL</span>
              <span className="text-2xl font-black text-yellow-400">{profile.stats.strength}</span>
            </div>
          </div>
          <div className="text-xs text-slate-400">Push & Pull rep mechanics.</div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500">
              <span>XP Gauge</span>
              <span>{profile.stats.strengthXp} / {profile.stats.strengthNextXp}</span>
            </div>
            <div className="w-full h-2 bg-black/40 border border-white/5 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" 
                style={{ width: `${Math.min(100, Math.floor((profile.stats.strengthXp / profile.stats.strengthNextXp) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stamina Row */}
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 hover:bg-white/[0.07] transition-colors shadow-inner backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="text-base font-black text-slate-200 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-400/20 shadow-[0_0_15px_rgba(52,211,153,0.2)] text-emerald-400 border border-emerald-400/20"><Shield size={16} /></span>
              STAMINA
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-slate-500 font-bold tracking-widest">LVL</span>
              <span className="text-2xl font-black text-emerald-400">{profile.stats.stamina}</span>
            </div>
          </div>
          <div className="text-xs text-slate-400">Core isometric holds.</div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500">
              <span>XP Gauge</span>
              <span>{profile.stats.staminaXp} / {profile.stats.staminaNextXp}</span>
            </div>
            <div className="w-full h-2 bg-black/40 border border-white/5 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" 
                style={{ width: `${Math.min(100, Math.floor((profile.stats.staminaXp / profile.stats.staminaNextXp) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Balance Row */}
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 hover:bg-white/[0.07] transition-colors shadow-inner backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="text-base font-black text-slate-200 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-cyan-400/20 shadow-[0_0_15px_rgba(34,211,238,0.2)] text-cyan-400 border border-cyan-400/20"><Sparkles size={16} /></span>
              BALANCE
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-slate-500 font-bold tracking-widest">LVL</span>
              <span className="text-2xl font-black text-cyan-400">{profile.stats.balance}</span>
            </div>
          </div>
          <div className="text-xs text-slate-400">Vertical overhead holds.</div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500">
              <span>XP Gauge</span>
              <span>{profile.stats.balanceXp} / {profile.stats.balanceNextXp}</span>
            </div>
            <div className="w-full h-2 bg-black/40 border border-white/5 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" 
                style={{ width: `${Math.min(100, Math.floor((profile.stats.balanceXp / profile.stats.balanceNextXp) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Grip Row */}
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 hover:bg-white/[0.07] transition-colors shadow-inner backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="text-base font-black text-slate-200 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-purple-400/20 shadow-[0_0_15px_rgba(192,132,252,0.2)] text-purple-400 border border-purple-400/20"><UserPlus size={16} /></span>
              GRIP & TENDONS
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-slate-500 font-bold tracking-widest">LVL</span>
              <span className="text-2xl font-black text-purple-400">{profile.stats.grip}</span>
            </div>
          </div>
          <div className="text-xs text-slate-400">Arm wrestling statics.</div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500">
              <span>XP Gauge</span>
              <span>{profile.stats.gripXp} / {profile.stats.gripNextXp}</span>
            </div>
            <div className="w-full h-2 bg-black/40 border border-white/5 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.5)]" 
                style={{ width: `${Math.min(100, Math.floor((profile.stats.gripXp / profile.stats.gripNextXp) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
