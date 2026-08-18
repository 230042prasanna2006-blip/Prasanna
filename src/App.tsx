/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { ReelPlayer } from './components/ReelPlayer';
import { RecommendationInspector } from './components/RecommendationInspector';
import { TechReelModal } from './components/TechReelModal';
import { SessionMindMap } from './components/SessionMindMap';
import { RequiredFormatModal } from './components/RequiredFormatModal';
import { CustomReelModal } from './components/CustomReelModal';
import { SAMPLE_REELS, PRESET_SCENARIOS, FALLBACK_RECOMMENDATIONS } from './data/sampleReels';
import { Reel, RecommendationOutput, UserEngagement, SessionAnalysis } from './types';
import { toggleSoundEffects, isSoundEnabled, playSuccessChime } from './utils/audio';

export default function App() {
  const [activePresetId, setActivePresetId] = useState<string>('built-in-trap');
  const [reels, setReels] = useState<Reel[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [algorithmMode, setAlgorithmMode] = useState<'deep-gemini' | 'shallow-keyword'>('deep-gemini');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Engagement tracking per reel ID
  const [engagement, setEngagement] = useState<Record<string, UserEngagement>>({});

  // Generated recommendations per reel ID
  const [recommendations, setRecommendations] = useState<Record<string, RecommendationOutput>>(FALLBACK_RECOMMENDATIONS);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Macro Session Analysis state
  const [sessionAnalysis, setSessionAnalysis] = useState<SessionAnalysis | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(false);

  // Modals
  const [activeMicroLessonRec, setActiveMicroLessonRec] = useState<RecommendationOutput | null>(null);
  const [isMicroLessonOpen, setIsMicroLessonOpen] = useState<boolean>(false);
  const [isSessionViewOpen, setIsSessionViewOpen] = useState<boolean>(false);
  const [isRequiredFormatModalOpen, setIsRequiredFormatModalOpen] = useState<boolean>(false);
  const [isCustomReelModalOpen, setIsCustomReelModalOpen] = useState<boolean>(false);

  // Load Preset scenario reels on mount or change
  useEffect(() => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === activePresetId);
    if (preset) {
      const selected = SAMPLE_REELS.filter((r) => preset.reelIds.includes(r.id));
      setReels(selected.length > 0 ? selected : SAMPLE_REELS);
      setCurrentIndex(0);
    } else {
      setReels(SAMPLE_REELS);
      setCurrentIndex(0);
    }
  }, [activePresetId]);

  const currentReel = reels[currentIndex] || SAMPLE_REELS[0];
  const currentRec = recommendations[currentReel?.id] || FALLBACK_RECOMMENDATIONS[currentReel?.id] || null;
  const currentEngagement = engagement[currentReel?.id] || {
    watchPercent: 85,
    liked: currentReel?.isTrapTarget ? true : false,
    saved: currentReel?.isTrapTarget ? true : false,
    skipped: false,
    commentsCount: currentReel?.stats?.comments || 0,
  };

  // Engagement state updater
  const handleUpdateEngagement = (reelId: string, update: Partial<UserEngagement>) => {
    setEngagement((prev) => ({
      ...prev,
      [reelId]: {
        ...(prev[reelId] || {
          watchPercent: 0,
          liked: false,
          saved: false,
          skipped: false,
          commentsCount: 0,
        }),
        ...update,
      },
    }));
  };

  // Fetch / Generate dynamic Gemini Recommendation for current reel
  const triggerAnalyzeCurrentReel = useCallback(async () => {
    if (!currentReel) return;
    setIsAnalyzing(true);

    try {
      // Gather user history context
      const historyReels = reels.slice(0, currentIndex);
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentReel,
          userHistory: historyReels,
          userEngagement: currentEngagement,
        }),
      });

      if (res.ok) {
        const data: RecommendationOutput = await res.json();
        setRecommendations((prev) => ({
          ...prev,
          [currentReel.id]: data,
        }));
        playSuccessChime();
      }
    } catch (err) {
      console.warn('Using cached fallback recommendation for instant stability:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentReel, currentIndex, reels, currentEngagement]);

  // Batch Session Synthesizer
  const triggerBatchSessionAnalysis = useCallback(async () => {
    setIsLoadingSession(true);
    try {
      const watchedData = reels.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        transcript: r.transcript,
        tags: r.tags,
        engagement: engagement[r.id] || { watchPercent: 90, liked: true, saved: false, skipped: false },
      }));

      const res = await fetch('/api/analyze-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ watchedReels: watchedData }),
      });

      if (res.ok) {
        const data: SessionAnalysis = await res.json();
        setSessionAnalysis(data);
        playSuccessChime();
      }
    } catch (err) {
      console.error('Session analysis error:', err);
    } finally {
      setIsLoadingSession(false);
    }
  }, [reels, engagement]);

  // Trigger batch analysis on first load
  useEffect(() => {
    triggerBatchSessionAnalysis();
  }, [activePresetId]);

  const handleToggleSound = () => {
    const newState = toggleSoundEffects();
    setSoundEnabled(newState);
  };

  const handleToggleAlgorithm = () => {
    setAlgorithmMode((prev) => (prev === 'deep-gemini' ? 'shallow-keyword' : 'deep-gemini'));
  };

  const handleOpenMicroLesson = (rec: RecommendationOutput) => {
    setActiveMicroLessonRec(rec);
    setIsMicroLessonOpen(true);
  };

  const handleAddCustomReel = (newReel: Reel) => {
    setReels((prev) => [newReel, ...prev]);
    setCurrentIndex(0);
    // Trigger analysis for new reel
    setTimeout(() => {
      triggerAnalyzeCurrentReel();
    }, 200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black font-sans">
      {/* Top Navbar Header */}
      <Navbar
        activePresetId={activePresetId}
        onSelectPreset={(p) => setActivePresetId(p)}
        algorithmMode={algorithmMode}
        onToggleAlgorithm={handleToggleAlgorithm}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenSessionView={() => setIsSessionViewOpen(true)}
        onOpenRequiredFormatModal={() => setIsRequiredFormatModalOpen(true)}
        onOpenCustomReelModal={() => setIsCustomReelModalOpen(true)}
      />

      {/* Main Content Layout: Reel Player (Left/Center) + Recommendation Inspector (Right) */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6 items-start justify-center">
        {/* Left Column: Interactive Reel Feed Player */}
        <section className="w-full lg:w-[420px] shrink-0 flex flex-col items-center">
          <ReelPlayer
            reels={reels}
            currentIndex={currentIndex}
            onNavigate={(newIdx) => setCurrentIndex(newIdx)}
            engagement={engagement}
            onUpdateEngagement={handleUpdateEngagement}
            onTriggerInstantAnalyze={triggerAnalyzeCurrentReel}
            isAnalyzing={isAnalyzing}
          />
        </section>

        {/* Right Column: AI Recommendation Engine Inspector */}
        <section className="w-full lg:flex-1">
          <RecommendationInspector
            currentReel={currentReel}
            recommendation={currentRec}
            isLoading={isAnalyzing}
            algorithmMode={algorithmMode}
            userEngagement={currentEngagement}
            onOpenMicroLesson={handleOpenMicroLesson}
          />
        </section>
      </main>

      {/* Interactive Micro-Lesson Modal */}
      <TechReelModal
        recommendation={activeMicroLessonRec}
        isOpen={isMicroLessonOpen}
        onClose={() => setIsMicroLessonOpen(false)}
      />

      {/* Session Mind Map Modal */}
      <SessionMindMap
        isOpen={isSessionViewOpen}
        onClose={() => setIsSessionViewOpen(false)}
        reels={reels}
        recommendations={recommendations}
        sessionAnalysis={sessionAnalysis}
        isLoadingSession={isLoadingSession}
        onTriggerBatchAnalysis={triggerBatchSessionAnalysis}
      />

      {/* Required Output Specification Modal */}
      <RequiredFormatModal
        isOpen={isRequiredFormatModalOpen}
        onClose={() => setIsRequiredFormatModalOpen(false)}
        reels={reels}
        recommendations={recommendations}
      />

      {/* Custom Test Reel Modal */}
      <CustomReelModal
        isOpen={isCustomReelModalOpen}
        onClose={() => setIsCustomReelModalOpen(false)}
        onAddCustomReel={handleAddCustomReel}
      />
    </div>
  );
}
