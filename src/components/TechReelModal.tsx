import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Sparkles,
  BookOpen,
  CheckCircle,
  XCircle,
  HelpCircle,
  Compass,
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { RecommendationOutput, TechReelDeepDive } from '../types';
import { playLikeSound, playSuccessChime, playTrapWarningSound } from '../utils/audio';

interface TechReelModalProps {
  recommendation: RecommendationOutput | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TechReelModal: React.FC<TechReelModalProps> = ({
  recommendation,
  isOpen,
  onClose,
}) => {
  const [deepDiveData, setDeepDiveData] = useState<TechReelDeepDive | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'script' | 'diagram' | 'quiz' | 'roadmap'>('script');

  useEffect(() => {
    if (!isOpen || !recommendation) return;

    setSelectedAnswer(null);
    setHasAnswered(false);
    setActiveTab('script');

    // Fetch dynamic micro-lesson content from backend or prepare instant high-fidelity payload
    const fetchReelContent = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/generate-reel-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            techReelTitle: recommendation.recommendedTechReel,
            category: recommendation.category,
            difficulty: recommendation.difficulty,
            context: recommendation.whyThisRecommendation,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setDeepDiveData(data);
        } else {
          // Fallback structure if network latency occurs
          setDeepDiveData(getDefaultFallback(recommendation));
        }
      } catch (err) {
        setDeepDiveData(getDefaultFallback(recommendation));
      } finally {
        setIsLoading(false);
      }
    };

    fetchReelContent();
  }, [isOpen, recommendation?.recommendedTechReel]);

  if (!isOpen || !recommendation) return null;

  const handleSelectQuizOption = (index: number) => {
    if (hasAnswered) return;
    setSelectedAnswer(index);
    setHasAnswered(true);

    if (deepDiveData && index === deepDiveData.quickQuiz.correctIndex) {
      playSuccessChime();
    } else {
      playTrapWarningSound();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-cyan-500/30 rounded-3xl shadow-2xl shadow-cyan-950/40 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {recommendation.category} • {recommendation.difficulty}
                </span>
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Skill Booster
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-snug mt-1">
                {recommendation.recommendedTechReel}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-around border-b border-slate-800 bg-slate-950/40 p-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('script')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'script'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>45s Reel Script</span>
          </button>

          <button
            onClick={() => setActiveTab('diagram')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'diagram'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Visual Concept / Code</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'quiz'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Comprehension Quiz</span>
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'roadmap'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Next Steps</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[58vh] scrollbar-thin text-xs text-slate-300 space-y-4">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Sparkles className="w-8 h-8 text-cyan-400 animate-spin" />
              <p className="font-semibold text-white">Synthesizing Interactive Tech Reel...</p>
              <p className="text-slate-500 text-[11px]">Generating narration, code diagrams, and quiz</p>
            </div>
          ) : deepDiveData ? (
            <>
              {/* TAB 1: 45s SCRIPT */}
              {activeTab === 'script' && (
                <div className="space-y-3">
                  <div className="p-3 bg-cyan-950/30 rounded-2xl border border-cyan-500/30 text-[11px] text-cyan-200">
                    <strong>Educational Hook:</strong> This 45-second micro-lesson replaces passive doom-scrolling with high-density mental models used by staff engineers.
                  </div>

                  <div className="space-y-2.5">
                    {deepDiveData.reelScript.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition-colors"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-1.5">
                          <span className="font-bold text-cyan-400">{step.timestamp}</span>
                          <span className="text-slate-400">Visual: {step.visualHook}</span>
                        </div>
                        <p className="text-slate-200 font-medium text-xs leading-relaxed">
                          "{step.narration}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: VISUAL DIAGRAM / CODE */}
              {activeTab === 'diagram' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Interactive Architecture / Implementation
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {deepDiveData.visualSnippetType}
                    </span>
                  </div>

                  <div className="relative p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto whitespace-pre leading-relaxed shadow-inner">
                    {deepDiveData.visualSnippetContent}
                  </div>
                </div>
              )}

              {/* TAB 3: QUIZ */}
              {activeTab === 'quiz' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-2">
                      Micro-Check: Test Your Concept Retention
                    </div>
                    <p className="text-sm font-semibold text-white mb-4">
                      {deepDiveData.quickQuiz.question}
                    </p>

                    <div className="space-y-2">
                      {deepDiveData.quickQuiz.options.map((option, idx) => {
                        const isCorrect = idx === deepDiveData.quickQuiz.correctIndex;
                        const isSelected = selectedAnswer === idx;

                        let style = 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800';
                        if (hasAnswered) {
                          if (isCorrect) {
                            style = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                          } else if (isSelected) {
                            style = 'bg-rose-950/60 border-rose-500 text-rose-200';
                          } else {
                            style = 'bg-slate-900/50 text-slate-500 border-slate-800/40 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={hasAnswered}
                            onClick={() => handleSelectQuizOption(idx)}
                            className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${style}`}
                          >
                            <span>{option}</span>
                            {hasAnswered && isCorrect && (
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                            {hasAnswered && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <div className="mt-4 p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-300">
                        <span className="font-bold text-white block mb-1">Explanation:</span>
                        <p>{deepDiveData.quickQuiz.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: ROADMAP */}
              {activeTab === 'roadmap' && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Mastery Learning Path (3 Key Milestones)
                  </div>

                  <div className="space-y-2.5">
                    {deepDiveData.deepDiveRoadmap.map((item, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3"
                      >
                        <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">{item}</p>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            Recommended practical project & deep study topic
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Empowered by ReelMind AI Reasoning Agent</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

// Fallback generator if offline / testing
function getDefaultFallback(rec: RecommendationOutput): TechReelDeepDive {
  return {
    reelScript: [
      {
        timestamp: '0:00 - 0:10',
        visualHook: 'High-contrast code breakdown of memory or architecture failure',
        narration: `Most coders memorize syntax, but when systems scale to millions of users, this concept makes or breaks production.`,
      },
      {
        timestamp: '0:10 - 0:30',
        visualHook: 'Step-by-step schematic showing data flow and concurrency locks',
        narration: `${rec.microLesson?.coreConcept || 'Understanding the underlying mechanics allows you to write resilient, high-throughput software without guessing.'}`,
      },
      {
        timestamp: '0:30 - 0:45',
        visualHook: 'Production metrics comparing naive approach vs optimized architecture',
        narration: `That is why ${rec.recommendedTechReel} is asked in top-tier technical interviews. Save this reel to master the mental model!`,
      },
    ],
    visualSnippetType: 'architecture',
    visualSnippetContent: `// Core Architectural Pattern
interface ScalableProcessor<T> {
  process(payload: T): Promise<Result>;
  validateIdempotency(nonce: string): boolean;
}

// In production, failure states are handled explicitly:
class ResilientPipeline {
  async execute() {
    // 1. Check Distributed Lock / Cache
    // 2. Execute Atomic State Mutation
    // 3. Publish Event Stream to Kafka
  }
}`,
    quickQuiz: {
      question: `Why is ${rec.recommendedTechReel} critical in high-scale engineering?`,
      options: [
        'It prevents data inconsistency and optimizes memory/latency at scale',
        'It makes code syntax 5 characters shorter',
        'It is only used for superficial whiteboard interviews',
        'It automatically fixes any runtime compiler crash',
      ],
      correctIndex: 0,
      explanation:
        'Foundational systems and algorithmic patterns guarantee consistency, fault-tolerance, and efficient memory usage under heavy real-world traffic.',
    },
    deepDiveRoadmap: [
      'Understand the low-level data structures and memory layouts',
      'Implement an end-to-end toy project showcasing this pattern',
      'Benchmark performance tradeoffs under high concurrent loads',
    ],
  };
}
