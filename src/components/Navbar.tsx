import React from 'react';
import { Sparkles, BrainCircuit, Volume2, VolumeX, BookOpen, Layers, FileText, PlusCircle } from 'lucide-react';
import { PRESET_SCENARIOS } from '../data/sampleReels';

interface NavbarProps {
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  algorithmMode: 'deep-gemini' | 'shallow-keyword';
  onToggleAlgorithm: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSessionView: () => void;
  onOpenRequiredFormatModal: () => void;
  onOpenCustomReelModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePresetId,
  onSelectPreset,
  algorithmMode,
  onToggleAlgorithm,
  soundEnabled,
  onToggleSound,
  onOpenSessionView,
  onOpenRequiredFormatModal,
  onOpenCustomReelModal,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500 shadow-lg shadow-cyan-500/20 ring-1 ring-white/20">
              <BrainCircuit className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  ReelMind
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-full">
                  AI Rec Agent
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                The Algorithm Knows You Too Well • Turning Passive Scrolling into Tech Mastery
              </p>
            </div>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={onToggleSound}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              title={soundEnabled ? 'Mute SFX' : 'Enable SFX'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={onOpenRequiredFormatModal}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-semibold flex items-center gap-1"
            >
              <FileText className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Preset Selector Pill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 md:pb-0 scrollbar-none w-full md:w-auto justify-start">
          <span className="text-[11px] font-semibold uppercase text-slate-500 mr-1 hidden lg:inline-block">
            Scenarios:
          </span>
          {PRESET_SCENARIOS.map((p) => {
            const isActive = activePresetId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPreset(p.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                    : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {p.id === 'built-in-trap' && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                {p.name}
              </button>
            );
          })}
        </div>

        {/* Algorithm Mode Toggle & Controls */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Shallow vs Deep Mode Switch */}
          <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={onToggleAlgorithm}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                algorithmMode === 'deep-gemini'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              ReelMind AI (Deep)
            </button>
            <button
              onClick={onToggleAlgorithm}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                algorithmMode === 'shallow-keyword'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Keyword Matcher (Trap)
            </button>
          </div>

          {/* Custom Reel Button */}
          <button
            onClick={onOpenCustomReelModal}
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
            title="Add Custom Reel"
          >
            <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xl:inline">Test Reel</span>
          </button>

          {/* Session Mind Map View Button */}
          <button
            onClick={onOpenSessionView}
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
            title="Session Mind Map & Analytics"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden xl:inline">Mind Map</span>
          </button>

          {/* Required Format Export Modal */}
          <button
            onClick={onOpenRequiredFormatModal}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors"
            title="View Structured Required Format Output"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Output View</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title={soundEnabled ? 'Mute SFX' : 'Enable SFX'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
