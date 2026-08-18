import React, { useState } from 'react';
import { X, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { Reel } from '../types';
import { playSuccessChime } from '../utils/audio';

interface CustomReelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomReel: (newReel: Reel) => void;
}

export const CustomReelModal: React.FC<CustomReelModalProps> = ({
  isOpen,
  onClose,
  onAddCustomReel,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming Memes');
  const [creatorHandle, setCreatorHandle] = useState('@student_dev');
  const [transcript, setTranscript] = useState('');
  const [tagsInput, setTagsInput] = useState('#coding, #studentlife, #software');
  const [pattern, setPattern] = useState<'code' | 'city' | 'interview' | 'hardware' | 'gaming' | 'cloud' | 'security' | 'food'>('code');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !transcript.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const customReel: Reel = {
      id: `custom-reel-${Date.now()}`,
      title: title.trim(),
      category: category,
      creator: {
        name: 'Custom Creator',
        handle: creatorHandle.startsWith('@') ? creatorHandle : `@${creatorHandle}`,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        badge: 'Custom Test',
      },
      durationSeconds: 18,
      stats: {
        likes: 12400,
        comments: 210,
        shares: 890,
        saves: 450,
      },
      theme: {
        gradient: 'from-cyan-600/30 via-indigo-600/20 to-slate-950',
        accentColor: '#06b6d4',
        ambientBg: '#083344',
        pattern: pattern,
      },
      tags: tags.length > 0 ? tags : ['#custom', '#test'],
      transcript: transcript.trim(),
      description: `Custom test reel: ${title.trim()}`,
      isTrapTarget: false,
      visualHook: 'Custom animation visualization',
      audioTrackName: 'Custom Sound Wave - Studio Mix',
    };

    onAddCustomReel(customReel);
    playSuccessChime();
    onClose();
  };

  const handleLoadSampleTrap = () => {
    setTitle('POV: You spent 6 hours fixing a C++ pointer error and it was a typo 😭');
    setCategory('Programming Memes');
    setCreatorHandle('@segfault_survivor');
    setTranscript(
      'POV: You spent your entire Friday night tracing a segmentation fault in C++ GDB debugger and realized you passed NULL into a malloc struct. Meanwhile your friend in Python wrote the whole app in 20 minutes.'
    );
    setTagsInput('#cplusplus, #pointers, #segfault, #memoryleak, #codinglife');
    setPattern('code');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-cyan-950/40 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Create Custom Test Reel</h2>
              <p className="text-xs text-slate-400">
                Input any reel to test how ReelMind AI decodes latent interests
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">Quick fill example:</span>
            <button
              type="button"
              onClick={handleLoadSampleTrap}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 underline font-medium"
            >
              Fill C++ Pointer Trap
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Reel Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My junior dev review mistake..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Programming Memes">Programming Memes</option>
                <option value="Career & Lifestyle">Career & Lifestyle</option>
                <option value="Coding Interview Humour">Coding Interview Humour</option>
                <option value="Gadgets & Hardware">Gadgets & Hardware</option>
                <option value="Gaming & Graphics Tech">Gaming & Graphics Tech</option>
                <option value="AI & System Design">AI & System Design</option>
                <option value="Cybersecurity & Systems">Cybersecurity & Systems</option>
                <option value="Entertainment & Student Life">Entertainment & Student Life</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Creator Handle
              </label>
              <input
                type="text"
                value={creatorHandle}
                onChange={(e) => setCreatorHandle(e.target.value)}
                placeholder="@handle"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Spoken Transcript / Dialogue
            </label>
            <textarea
              rows={3}
              required
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="What is said or shown in the short video..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Hashtags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="#cpp, #memory, #coding"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Visual Background Theme
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['code', 'city', 'interview', 'hardware', 'gaming', 'cloud', 'security', 'food'] as const).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPattern(p)}
                  className={`p-2 rounded-xl text-center text-[10px] font-semibold capitalize border transition-all ${
                    pattern === p
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-cyan-500/20 transition-all"
            >
              Add Reel & Analyze
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
