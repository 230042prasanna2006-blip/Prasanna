import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  Bookmark,
  Share2,
  MessageCircle,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Info,
  AlertTriangle,
  RotateCcw,
  Volume2,
  FastForward,
  CheckCircle2,
} from 'lucide-react';
import { Reel, UserEngagement } from '../types';
import { ReelVisualCanvas } from './ReelVisualCanvas';
import { playLikeSound, playSwipeSound, playSuccessChime } from '../utils/audio';

interface ReelPlayerProps {
  reels: Reel[];
  currentIndex: number;
  onNavigate: (newIndex: number) => void;
  engagement: Record<string, UserEngagement>;
  onUpdateEngagement: (reelId: string, update: Partial<UserEngagement>) => void;
  onTriggerInstantAnalyze: () => void;
  isAnalyzing: boolean;
}

export const ReelPlayer: React.FC<ReelPlayerProps> = ({
  reels,
  currentIndex,
  onNavigate,
  engagement,
  onUpdateEngagement,
  onTriggerInstantAnalyze,
  isAnalyzing,
}) => {
  const currentReel = reels[currentIndex];
  const reelEngagement = engagement[currentReel?.id] || {
    watchPercent: 0,
    liked: false,
    saved: false,
    skipped: false,
    commentsCount: currentReel?.stats.comments || 0,
  };

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [showComments, setShowComments] = useState<boolean>(false);
  const [showHeartBurst, setShowHeartBurst] = useState<boolean>(false);
  const [commentInput, setCommentInput] = useState<string>('');
  const [userComments, setUserComments] = useState<string[]>([]);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const duration = currentReel?.durationSeconds || 15;
  const timerRef = useRef<any>(null);

  // Reset progress when current reel changes
  useEffect(() => {
    setProgress(0);
    setIsPlaying(true);
    setShowTranscript(false);
    setShowComments(false);
    setUserComments([]);
  }, [currentIndex, currentReel?.id]);

  // Playback timer & watch time simulation
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalMs = 100;
    const increment = (intervalMs / (duration * 1000)) * 100;

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          // Loop video & mark 100% watch time
          onUpdateEngagement(currentReel.id, { watchPercent: 100 });
          return 0;
        }
        // Incrementally update watch percentage
        if (Math.round(next) > reelEngagement.watchPercent) {
          onUpdateEngagement(currentReel.id, { watchPercent: Math.round(next) });
        }
        return next;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, duration, currentReel?.id]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'j') {
        if (currentIndex < reels.length - 1) {
          playSwipeSound();
          onNavigate(currentIndex + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        if (currentIndex > 0) {
          playSwipeSound();
          onNavigate(currentIndex - 1);
        }
      } else if (e.key === ' ' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'l' && !(e.target instanceof HTMLInputElement)) {
        handleToggleLike();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, reels.length]);

  const handleToggleLike = () => {
    const newLiked = !reelEngagement.liked;
    onUpdateEngagement(currentReel.id, { liked: newLiked });
    if (newLiked) {
      playLikeSound();
      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }
  };

  const handleToggleSave = () => {
    const newSaved = !reelEngagement.saved;
    onUpdateEngagement(currentReel.id, { saved: newSaved });
    if (newSaved) {
      playSuccessChime();
    }
  };

  const handleSkip = () => {
    onUpdateEngagement(currentReel.id, { skipped: true });
    playSwipeSound();
    if (currentIndex < reels.length - 1) {
      onNavigate(currentIndex + 1);
    } else {
      onNavigate(0);
    }
  };

  const handleShare = () => {
    setCopiedShare(true);
    playSuccessChime();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Check out this Reel: "${currentReel.title}" by ${currentReel.creator.handle}`
      );
    }
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setUserComments((prev) => [commentInput.trim(), ...prev]);
    onUpdateEngagement(currentReel.id, {
      commentsCount: reelEngagement.commentsCount + 1,
    });
    setCommentInput('');
    playLikeSound();
  };

  if (!currentReel) {
    return (
      <div className="flex items-center justify-center h-[580px] bg-slate-900 rounded-3xl text-slate-400">
        No reels available in this playlist
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-sm sm:max-w-md mx-auto aspect-[9/16] max-h-[660px] min-h-[540px] bg-slate-950 rounded-3xl border border-slate-800/80 shadow-2xl shadow-cyan-950/20 overflow-hidden flex flex-col justify-between">
      {/* Background Interactive Visual Canvas */}
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={() => setIsPlaying((p) => !p)}
      >
        <ReelVisualCanvas
          reel={currentReel}
          isPlaying={isPlaying}
          progress={progress}
        />
      </div>

      {/* Floating Animated Heart Burst on double-tap/like */}
      {showHeartBurst && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <Heart className="w-24 h-24 text-rose-500 fill-rose-500 animate-ping opacity-90 drop-shadow-[0_0_25px_rgba(244,63,94,0.8)]" />
        </div>
      )}

      {/* Top Header Bar: Reel Counter, Category Badge, Trap Warning indicator */}
      <div className="relative z-20 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 text-[11px] font-bold tracking-wide rounded-full bg-slate-900/80 backdrop-blur-md text-white border border-white/10">
            Reel {currentIndex + 1} / {reels.length}
          </span>
          <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 backdrop-blur-md">
            {currentReel.category}
          </span>
        </div>

        {currentReel.isTrapTarget && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold backdrop-blur-md animate-pulse"
            title="This reel is part of the Built-in Keyword Trap challenge!"
          >
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Trap Target</span>
          </div>
        )}
      </div>

      {/* Center Play/Pause Overlay Indicator when Paused */}
      {!isPlaying && (
        <button
          onClick={() => setIsPlaying(true)}
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white z-20 hover:scale-110 transition-transform shadow-xl"
        >
          <Play className="w-8 h-8 fill-white ml-1" />
        </button>
      )}

      {/* Right Floating Social Engagement Actions (Like, Comment, Save, Share, Skip) */}
      <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-3.5">
        {/* Like Button */}
        <button
          onClick={handleToggleLike}
          className="group flex flex-col items-center gap-1 focus:outline-none"
          title="Like"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              reelEngagement.liked
                ? 'bg-rose-500 text-white border-rose-400 scale-110 shadow-lg shadow-rose-500/40'
                : 'bg-black/50 text-white/90 border-white/10 hover:bg-black/70 hover:scale-105'
            }`}
          >
            <Heart
              className={`w-5 h-5 transition-transform ${
                reelEngagement.liked ? 'fill-white' : 'group-hover:scale-110'
              }`}
            />
          </div>
          <span className="text-[11px] font-bold text-white drop-shadow-md">
            {(
              (currentReel.stats.likes + (reelEngagement.liked ? 1 : 0)) /
              1000
            ).toFixed(1)}
            k
          </span>
        </button>

        {/* Comment Button */}
        <button
          onClick={() => setShowComments((c) => !c)}
          className="group flex flex-col items-center gap-1 focus:outline-none"
          title="Comments"
        >
          <div className="w-11 h-11 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/10 text-white/90 hover:bg-black/70 hover:scale-105 transition-all">
            <MessageCircle className="w-5 h-5 group-hover:scale-110" />
          </div>
          <span className="text-[11px] font-bold text-white drop-shadow-md">
            {reelEngagement.commentsCount}
          </span>
        </button>

        {/* Bookmark / Save Button */}
        <button
          onClick={handleToggleSave}
          className="group flex flex-col items-center gap-1 focus:outline-none"
          title="Save to Tech Watchlist"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              reelEngagement.saved
                ? 'bg-amber-500 text-slate-950 border-amber-400 scale-110 shadow-lg shadow-amber-500/40'
                : 'bg-black/50 text-white/90 border-white/10 hover:bg-black/70 hover:scale-105'
            }`}
          >
            <Bookmark
              className={`w-5 h-5 ${
                reelEngagement.saved ? 'fill-slate-950' : 'group-hover:scale-110'
              }`}
            />
          </div>
          <span className="text-[11px] font-bold text-white drop-shadow-md">
            {(
              (currentReel.stats.saves + (reelEngagement.saved ? 1 : 0)) /
              1000
            ).toFixed(1)}
            k
          </span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="group flex flex-col items-center gap-1 focus:outline-none"
          title="Share"
        >
          <div className="w-11 h-11 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/10 text-white/90 hover:bg-black/70 hover:scale-105 transition-all">
            {copiedShare ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Share2 className="w-5 h-5 group-hover:scale-110" />
            )}
          </div>
          <span className="text-[10px] font-bold text-white drop-shadow-md">
            {copiedShare ? 'Copied' : `${(currentReel.stats.shares / 1000).toFixed(0)}k`}
          </span>
        </button>

        {/* Skip / Next Quick Trigger */}
        <button
          onClick={handleSkip}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white/80 transition-all hover:scale-105"
          title="Skip to Next Reel"
        >
          <FastForward className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Content: Creator Info, Title, Transcript, Tags, Audio */}
      <div className="relative z-20 p-4 pt-10 pb-3 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col gap-2">
        {/* Creator Handle & Avatar */}
        <div className="flex items-center gap-2.5">
          <img
            src={currentReel.creator.avatar}
            alt={currentReel.creator.name}
            className="w-8 h-8 rounded-full border border-cyan-400/50 object-cover ring-2 ring-black/40"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white drop-shadow-md">
                {currentReel.creator.handle}
              </span>
              {currentReel.creator.badge && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/20 text-white font-medium">
                  {currentReel.creator.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400">
              {currentReel.creator.name}
            </span>
          </div>

          <button
            onClick={() => setShowTranscript((t) => !t)}
            className="ml-auto text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 bg-cyan-950/60 hover:bg-cyan-900/80 px-2.5 py-1 rounded-full border border-cyan-500/30 flex items-center gap-1 backdrop-blur-md"
          >
            <Info className="w-3 h-3" />
            <span>{showTranscript ? 'Hide Text' : 'Transcript'}</span>
          </button>
        </div>

        {/* Reel Title */}
        <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2 drop-shadow-md">
          {currentReel.title}
        </h3>

        {/* Expandable Transcript Drawer */}
        {showTranscript && (
          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-xs text-slate-300 max-h-28 overflow-y-auto scrollbar-thin">
            <div className="text-[10px] font-bold uppercase text-cyan-400 tracking-wider mb-1">
              Spoken Transcript:
            </div>
            <p className="italic">"{currentReel.transcript}"</p>
          </div>
        )}

        {/* Hashtags */}
        <div className="flex flex-wrap gap-1">
          {currentReel.tags.slice(0, 4).map((tag, i) => (
            <span
              key={i}
              className="text-[11px] font-medium text-cyan-300/90 hover:underline cursor-pointer"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Audio Track marquee */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 overflow-hidden">
          <Volume2 className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{currentReel.audioTrackName}</span>
        </div>

        {/* Progress Bar & Dwell Time Meter */}
        <div className="w-full mt-1">
          <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 font-mono">
            <span>
              {((progress / 100) * duration).toFixed(0)}s / {duration}s
            </span>
            <span className="text-cyan-400 font-semibold">
              Dwell Signal: {reelEngagement.watchPercent}%
            </span>
          </div>
        </div>

        {/* Reel Navigation Controls (Up / Down) */}
        <div className="flex items-center justify-between pt-1">
          <button
            disabled={currentIndex === 0}
            onClick={() => {
              playSwipeSound();
              onNavigate(currentIndex - 1);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed border border-white/10"
          >
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            onClick={onTriggerInstantAnalyze}
            disabled={isAnalyzing}
            className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-md shadow-cyan-500/20 disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Analyzing...' : 'Re-infer Latent Intent'}</span>
          </button>

          <button
            disabled={currentIndex === reels.length - 1}
            onClick={() => {
              playSwipeSound();
              onNavigate(currentIndex + 1);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed border border-white/10"
          >
            <span>Next</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Comments Panel Modal */}
      {showComments && (
        <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md p-4 flex flex-col justify-between rounded-3xl border border-slate-800">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-sm text-white">
                Comments ({reelEngagement.commentsCount})
              </span>
              <button
                onClick={() => setShowComments(false)}
                className="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 bg-slate-900 rounded"
              >
                ✕ Close
              </button>
            </div>

            <div className="mt-3 space-y-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
              {/* User posted comment */}
              {userComments.map((c, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-xs">
                  <div className="font-bold text-cyan-300 text-[11px]">You</div>
                  <p className="text-slate-200 mt-0.5">{c}</p>
                </div>
              ))}

              {/* Sample simulated community comments */}
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs">
                <div className="font-bold text-slate-300 text-[11px]">@tech_sophomore</div>
                <p className="text-slate-400 mt-0.5">
                  The JVM stack trace error is so relatable lol, happened to me right before project submission deadline!
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs">
                <div className="font-bold text-slate-300 text-[11px]">@cs_grad25</div>
                <p className="text-slate-400 mt-0.5">
                  Honestly understanding what the JVM JIT compiler is doing under the hood was a game changer for my backend interview.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddComment} className="flex gap-2 pt-3 border-t border-slate-800">
            <input
              type="text"
              placeholder="Add a comment on this reel..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
