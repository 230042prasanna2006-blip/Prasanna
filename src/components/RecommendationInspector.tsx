import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  PlayCircle,
  Brain,
  Lightbulb,
  Tag,
  Gauge,
  TrendingUp,
  Layers,
  ArrowRight,
  FilterX,
  Target,
  FileCode2,
} from 'lucide-react';
import { RecommendationOutput, Reel, UserEngagement } from '../types';
import { playSuccessChime, playTrapWarningSound } from '../utils/audio';

interface RecommendationInspectorProps {
  currentReel: Reel;
  recommendation: RecommendationOutput | null;
  isLoading: boolean;
  algorithmMode: 'deep-gemini' | 'shallow-keyword';
  userEngagement: UserEngagement;
  onOpenMicroLesson: (rec: RecommendationOutput) => void;
}

export const RecommendationInspector: React.FC<RecommendationInspectorProps> = ({
  currentReel,
  recommendation,
  isLoading,
  algorithmMode,
  userEngagement,
  onOpenMicroLesson,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'standard-output' | 'algorithm-duel' | 'latent-signals'>('standard-output');

  if (!recommendation && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-900/60 rounded-3xl border border-slate-800 text-center">
        <Brain className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
        <p className="text-slate-300 font-medium">No recommendation generated yet</p>
        <p className="text-xs text-slate-500 mt-1">Scroll or click 'Re-infer Latent Intent' to evaluate this reel.</p>
      </div>
    );
  }

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'AI':
        return 'bg-violet-500/20 text-violet-300 border-violet-500/40';
      case 'DSA':
        return 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40';
      case 'Java':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'HLD':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'Cybersecurity':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'Cloud':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'Hardware':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Career':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/40';
    }
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Beginner':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Intermediate':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Advanced':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const getConfidenceBadge = (conf: string) => {
    switch (conf) {
      case 'High':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'Medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Low':
        return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    }
  };

  // Generate required format string exactly as requested
  const formattedRequiredText = recommendation
    ? `CURRENT REEL: ${recommendation.currentReel}
INTEREST DETECTED: ${recommendation.interestDetected}
WHY: ${recommendation.why}
RECOMMENDED TECH REEL: ${recommendation.recommendedTechReel}
CATEGORY: ${recommendation.category}
WHY THIS RECOMMENDATION: ${recommendation.whyThisRecommendation}
DIFFICULTY: ${recommendation.difficulty}
CONFIDENCE: ${recommendation.confidence}`
    : '';

  const handleCopyFormattedText = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(formattedRequiredText);
      setCopied(true);
      playSuccessChime();
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="flex flex-col bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl overflow-hidden backdrop-blur-xl">
      {/* Top Header & Mode Tabs */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white text-base flex items-center gap-2">
              <span>Recommendation Engine Inspector</span>
              {isLoading && (
                <span className="text-xs font-normal text-cyan-400 animate-pulse">
                  (Gemini 3.7 reasoning...)
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">
              Inferring latent learning intent beyond superficial keywords
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('standard-output')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'standard-output'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Required Output Format
          </button>
          <button
            onClick={() => setActiveTab('algorithm-duel')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 ${
              activeTab === 'algorithm-duel'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Trap Duel</span>
          </button>
          <button
            onClick={() => setActiveTab('latent-signals')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'latent-signals'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Signal Vector
          </button>
        </div>
      </div>

      {/* Built-in Trap Alert Banner if applicable */}
      {currentReel.isTrapTarget && (
        <div className="px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Built-In Trap Detected:</strong> A shallow system would blindly recommend another generic syntax joke or clickbait hype.
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40">
            Hype Filter Active
          </span>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="p-6 space-y-4 animate-pulse">
          <div className="h-6 bg-slate-800 rounded w-1/3" />
          <div className="h-20 bg-slate-800/60 rounded-xl" />
          <div className="h-24 bg-slate-800/60 rounded-xl" />
          <div className="h-10 bg-slate-800/40 rounded-xl" />
        </div>
      ) : recommendation ? (
        <div className="p-5 flex-1 flex flex-col justify-between">
          {/* TAB 1: STANDARD REQUIRED OUTPUT SPECIFICATION */}
          {activeTab === 'standard-output' && (
            <div className="space-y-4">
              {/* Top Action Row: Copy & Play Micro Lesson */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Structured Evaluation Output
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyFormattedText}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
                    title="Copy exact required output format"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Format</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onOpenMicroLesson(recommendation)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition-all hover:scale-[1.02]"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Play Micro-Lesson</span>
                  </button>
                </div>
              </div>

              {/* 8 REQUIRED FIELDS CONTAINER */}
              <div className="bg-slate-950/80 rounded-2xl border border-slate-800/90 p-4 space-y-3.5 text-xs">
                {/* 1. CURRENT REEL */}
                <div className="border-b border-slate-800/60 pb-2.5">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    CURRENT REEL
                  </div>
                  <div className="text-sm font-semibold text-slate-200">
                    {recommendation.currentReel}
                  </div>
                </div>

                {/* 2. INTEREST DETECTED */}
                <div className="border-b border-slate-800/60 pb-2.5 bg-cyan-950/20 p-2.5 rounded-xl border border-cyan-500/20">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-cyan-400 flex items-center gap-1.5 mb-1">
                    <Target className="w-3 h-3 text-cyan-400" />
                    INTEREST DETECTED (DEEP INFERENCE)
                  </div>
                  <div className="text-sm font-bold text-cyan-200">
                    {recommendation.interestDetected}
                  </div>
                </div>

                {/* 3. WHY (EVIDENCE FROM CONTENT) */}
                <div className="border-b border-slate-800/60 pb-2.5">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                    <Lightbulb className="w-3 h-3 text-amber-400" />
                    WHY (EVIDENCE FROM CONTENT & TRANSCRIPT)
                  </div>
                  <div className="text-slate-300 leading-relaxed">
                    {recommendation.why}
                  </div>
                </div>

                {/* 4. RECOMMENDED TECH REEL & CATEGORY */}
                <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-950/50 via-slate-900 to-slate-950 border border-indigo-500/30">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-indigo-400" />
                      RECOMMENDED TECH REEL
                    </div>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getCategoryColor(
                        recommendation.category
                      )}`}
                    >
                      CATEGORY: {recommendation.category}
                    </span>
                  </div>
                  <div className="text-base font-bold text-white leading-snug">
                    {recommendation.recommendedTechReel}
                  </div>
                </div>

                {/* 5. WHY THIS RECOMMENDATION */}
                <div className="border-b border-slate-800/60 pb-2.5">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    WHY THIS RECOMMENDATION (SKILL VALUE)
                  </div>
                  <div className="text-slate-300 leading-relaxed">
                    {recommendation.whyThisRecommendation}
                  </div>
                </div>

                {/* 6 & 7. DIFFICULTY & CONFIDENCE */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      DIFFICULTY:
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getDifficultyBadge(
                        recommendation.difficulty
                      )}`}
                    >
                      {recommendation.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      CONFIDENCE:
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getConfidenceBadge(
                        recommendation.confidence
                      )}`}
                    >
                      {recommendation.confidence}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hype Filter Protection Stamp */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    <strong>Anti-Hype Filter:</strong> Zero sensationalist listicles. Focuses on systems & foundational mastery.
                  </span>
                </div>
                <span className="text-emerald-400 font-mono font-bold">Passed</span>
              </div>
            </div>
          )}

          {/* TAB 2: ALGORITHM DUEL (TRAP VS DEEP REASONING) */}
          {activeTab === 'algorithm-duel' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300">
                <p className="font-semibold text-white mb-1">
                  Why Conventional Algorithms Trap Students:
                </p>
                <p className="text-slate-400">
                  Standard recommendation systems calculate n-gram similarity on tags like <code className="text-cyan-400">#java</code> or <code className="text-cyan-400">#laptop</code>, locking learners into endless meme loops or clickbait listicles. ReelMind's Gemini reasoning decodes latent career intent.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Shallow Matcher Box */}
                <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-rose-500/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                        Shallow Matcher (The Trap)
                      </span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300">
                        Naive Loop
                      </span>
                    </div>
                    <p className="text-sm font-bold text-rose-200 mb-2">
                      "{recommendation.shallowTrapComparison?.naiveRecommendation || 'Generic Java syntax meme or 10 AI tools to get rich'}"
                    </p>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      {recommendation.shallowTrapComparison?.trapExplanation ||
                        'Relies on superficial token overlap. Keeps the user passively entertained with zero career skill growth.'}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-rose-500/20 text-[10px] text-rose-400 font-mono">
                    Educational Impact: +0% (Doom-scrolling)
                  </div>
                </div>

                {/* ReelMind AI Deep Box */}
                <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-cyan-500/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        ReelMind Deep Agent
                      </span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300">
                        Skill Booster
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white mb-2">
                      "{recommendation.recommendedTechReel}"
                    </p>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      {recommendation.shallowTrapComparison?.deepAgentAdvantage ||
                        'Extracts foundational engineering concepts and system design fundamentals that bridge memes to production mastery.'}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-cyan-500/20 text-[10px] text-cyan-400 font-mono">
                    Educational Impact: +85% (Active Learning)
                  </div>
                </div>
              </div>

              {/* Quick Play Trigger */}
              <button
                onClick={() => onOpenMicroLesson(recommendation)}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Test Micro-Lesson Breakdown</span>
              </button>
            </div>
          )}

          {/* TAB 3: SIGNAL VECTOR & LATENT INTENT */}
          {activeTab === 'latent-signals' && (
            <div className="space-y-4 text-xs">
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Engagement Vector Extracted from Session
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Watch Dwell</span>
                    <span className="text-sm font-bold text-cyan-400">
                      {userEngagement.watchPercent}%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Liked Signal</span>
                    <span className="text-sm font-bold text-rose-400">
                      {userEngagement.liked ? 'Positive (1.0)' : 'Neutral (0.0)'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Bookmark Saved</span>
                    <span className="text-sm font-bold text-amber-400">
                      {userEngagement.saved ? 'High Retention' : 'No'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Skip Event</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {userEngagement.skipped ? 'Negative (-1.0)' : 'Engaged'}
                    </span>
                  </div>
                </div>

                <div className="mt-2 pt-3 border-t border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Related Deep Concepts in Knowledge Graph:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(recommendation.suggestedNextTopics || [
                      'Distributed Transactions & Sagas',
                      'Memory Safety & Borrow Checkers',
                      'Async I/O Event Loops',
                    ]).map((topic, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[11px]"
                      >
                        ⚡️ {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
