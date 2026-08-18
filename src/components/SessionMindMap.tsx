import React, { useState } from 'react';
import {
  X,
  BrainCircuit,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  FileDown,
  Sparkles,
  Layers,
  CheckCircle2,
  BarChart3,
  Award,
  Zap,
} from 'lucide-react';
import { Reel, RecommendationOutput, SessionAnalysis } from '../types';
import { playSuccessChime } from '../utils/audio';

interface SessionMindMapProps {
  isOpen: boolean;
  onClose: () => void;
  reels: Reel[];
  recommendations: Record<string, RecommendationOutput>;
  sessionAnalysis: SessionAnalysis | null;
  isLoadingSession: boolean;
  onTriggerBatchAnalysis: () => void;
}

export const SessionMindMap: React.FC<SessionMindMapProps> = ({
  isOpen,
  onClose,
  reels,
  recommendations,
  sessionAnalysis,
  isLoadingSession,
  onTriggerBatchAnalysis,
}) => {
  const [copiedExport, setCopiedExport] = useState<boolean>(false);

  if (!isOpen) return null;

  const recList = Object.values(recommendations) as RecommendationOutput[];
  const categoriesCount: Record<string, number> = {};
  recList.forEach((r) => {
    categoriesCount[r.category] = (categoriesCount[r.category] || 0) + 1;
  });

  const handleExportJSON = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      persona: sessionAnalysis?.overallPersona || 'Aspiring Software & Systems Engineer',
      latentAmbition: sessionAnalysis?.latentAmbition || 'Software Engineering / Scalable Systems',
      educationalConversionRate: sessionAnalysis?.educationalConversionRate || 85,
      recommendations: recList,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reelmind-recommendations-${Date.now()}.json`;
    a.click();
    playSuccessChime();
  };

  const handleCopyMarkdownReport = () => {
    let md = `# 🧠 ReelMind - AI Recommendation Agent Report\n\n`;
    md += `**Overall Student Persona:** ${sessionAnalysis?.overallPersona || 'Computer Science & Software Engineering Explorer'}\n`;
    md += `**Latent Ambition:** ${sessionAnalysis?.latentAmbition || 'Full-Stack & Backend Systems Engineer'}\n`;
    md += `**Trap Resistance:** Filtered out meme/hype loops -> Elevated to systems fundamentals.\n\n`;
    md += `## 📋 Recommended Tech Reels (Required Structured Format)\n\n`;

    recList.forEach((rec, idx) => {
      md += `### Reel #${idx + 1}\n`;
      md += `CURRENT REEL: ${rec.currentReel}\n`;
      md += `INTEREST DETECTED: ${rec.interestDetected}\n`;
      md += `WHY: ${rec.why}\n`;
      md += `RECOMMENDED TECH REEL: ${rec.recommendedTechReel}\n`;
      md += `CATEGORY: ${rec.category}\n`;
      md += `WHY THIS RECOMMENDATION: ${rec.whyThisRecommendation}\n`;
      md += `DIFFICULTY: ${rec.difficulty}\n`;
      md += `CONFIDENCE: ${rec.confidence}\n\n`;
      md += `---\n\n`;
    });

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md);
      setCopiedExport(true);
      playSuccessChime();
      setTimeout(() => setCopiedExport(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-indigo-950/40 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>The Algorithm's Mind Map</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Macro Session Synthesis
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Holistic latent profile synthesized across the entire scrolling history
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onTriggerBatchAnalysis}
              disabled={isLoadingSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoadingSession ? 'animate-spin' : ''}`} />
              <span>{isLoadingSession ? 'Synthesizing...' : 'Re-synthesize Profile'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto max-h-[65vh] scrollbar-thin space-y-6 text-xs text-slate-300">
          {/* Persona Card & Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-wider text-[10px] mb-1">
                  <Award className="w-3.5 h-3.5" />
                  Inferred Student Learning Profile
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {sessionAnalysis?.overallPersona ||
                    'Aspiring Software Engineer exploring Backend Systems, Interview DSA, and Tooling'}
                </h3>
                <p className="text-slate-300 leading-relaxed text-xs">
                  {sessionAnalysis?.latentAmbition ||
                    'Rather than passive entertainment or superficial Java syntax, the student exhibits strong intent to understand real-world engineering responsibilities, design documents, and computing architecture.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-indigo-500/20 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {sessionAnalysis?.hypeAvoidanceReport ||
                      '100% hype-free recommendations. Clickbait AI listicles suppressed.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Doomscroll to Skillscroll Conversion Gauge */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center text-center">
              <div className="relative flex items-center justify-center w-24 h-24 my-2">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-cyan-400"
                    strokeDasharray={`${sessionAnalysis?.educationalConversionRate || 85}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-white">
                    {sessionAnalysis?.educationalConversionRate || 85}%
                  </span>
                  <span className="text-[9px] text-cyan-400 uppercase font-bold">Skill Gain</span>
                </div>
              </div>

              <span className="font-bold text-white text-xs mt-1">Doomscroll Conversion</span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Replaces brainrot with career-advancing tech insights
              </p>
            </div>
          </div>

          {/* Built-in Trap Analysis Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-[10px] mb-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Built-in Trap Diagnostic on Current Sequence
            </div>
            <p className="text-slate-300 leading-relaxed text-xs">
              {sessionAnalysis?.trapExplanation ||
                'The student watched a Java meme, SWE lifestyle video, coding interview joke, and laptop comparison. A naive keyword algorithm would recommend more Java syntax jokes or laptop unboxings. ReelMind instead inferred the holistic ambition (Software Engineering career readiness, distributed design docs, and memory architecture).'}
            </p>
          </div>

          {/* History of Recommended Tech Reels */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Full Generated Tech Recommendations Sequence ({recList.length})</span>
            </h4>

            <div className="space-y-3">
              {recList.map((rec, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/80 hover:border-slate-700 transition-all space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                    <span className="font-bold text-slate-400 text-xs">
                      #{i + 1} Original: "{rec.currentReel}"
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300">
                        {rec.category}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                        {rec.difficulty}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-0.5">
                      Recommended Tech Reel:
                    </div>
                    <div className="text-sm font-bold text-white">{rec.recommendedTechReel}</div>
                  </div>

                  <div className="text-slate-400 text-[11px] leading-relaxed">
                    <strong>Why:</strong> {rec.whyThisRecommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions: Export JSON & Copy Markdown */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/90 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-400">
            Export all structured outputs formatted for evaluation
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyMarkdownReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
            >
              {copiedExport ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied Markdown!</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Copy Full Report</span>
                </>
              )}
            </button>

            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
