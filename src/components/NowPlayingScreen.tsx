/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  MoreVertical,
  Heart,
  Shuffle,
  SkipBack,
  SkipForward,
  Repeat,
  Play,
  Pause,
  Music,
  Share2,
  Download,
  ListMusic,
  FileText,
  Volume2,
  VolumeX,
  Gauge,
  Timer,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Song, Download as DownloadTask } from '../types';

interface NowPlayingScreenProps {
  currentSong: Song;
  isPlaying: boolean;
  progressSec: number;
  durationSec: number;
  isFavorite: boolean;
  onTogglePlay: () => void;
  onToggleFavorite: () => void;
  onPrev: () => void;
  onNext: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  isRepeat: 'none' | 'all' | 'one';
  onToggleRepeat: () => void;
  playbackSpeed: number;
  onUpdateSpeed: (speed: number) => void;
  volume: number;
  onUpdateVolume: (vol: number) => void;
  onSeek: (seconds: number) => void;
  onClose: () => void;
  onTriggerDownload: (songId: string, quality: 'low' | 'medium' | 'high') => void;
  downloadStatus: DownloadTask | undefined;
  queue: Song[];
  onPlaySong: (songId: string) => void;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({
  currentSong,
  isPlaying,
  progressSec,
  durationSec,
  isFavorite,
  onTogglePlay,
  onToggleFavorite,
  onPrev,
  onNext,
  isShuffle,
  onToggleShuffle,
  isRepeat,
  onToggleRepeat,
  playbackSpeed,
  onUpdateSpeed,
  volume,
  onUpdateVolume,
  onSeek,
  onClose,
  onTriggerDownload,
  downloadStatus,
  queue,
  onPlaySong,
}) => {
  // Player overlays: 'lyrics' | 'queue' | 'controls' | 'none'
  const [activePanel, setActivePanel] = useState<'lyrics' | 'queue' | 'none'>('none');
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityModal, setShowQualityMenu] = useState(false);

  // Sleep Timer states
  const [sleepTimerSec, setSleepTimerSec] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Manage sleep timer countdown
  useEffect(() => {
    if (sleepTimerSec !== null && sleepTimerSec > 0) {
      timerRef.current = setTimeout(() => {
        setSleepTimerSec(sleepTimerSec - 1);
      }, 1000);
    } else if (sleepTimerSec === 0) {
      // Pause playback when timer hits 0
      if (isPlaying) {
        onTogglePlay();
      }
      setSleepTimerSec(null);
      alert("Sleep timer ended. Playback paused.");
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [sleepTimerSec, isPlaying]);

  const handleSetSleepTimer = (minutes: number) => {
    setSleepTimerSec(minutes * 60);
    alert(`Sleep timer set for ${minutes} minutes.`);
  };

  // Convert seconds to readable "MM:SS"
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Waveform heights helper (statically random for realism)
  const waveformBars = [
    12, 24, 32, 16, 40, 20, 28, 12, 36, 16, 24, 8, 20, 32, 16, 28, 12, 24, 36, 20,
    16, 32, 12, 20, 12, 24, 32, 16, 40, 20, 28, 12, 36, 16, 24, 8, 20, 32, 16, 28,
  ];

  // Helper for scrolling lyrics
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLyricIdx = currentSong.lyrics?.findIndex((l, idx) => {
    const nextL = currentSong.lyrics?.[idx + 1];
    const match = l.match(/\[(\d+):(\d+)\]/);
    if (!match) return false;
    const itemSec = parseInt(match[1]) * 60 + parseInt(match[2]);

    if (nextL) {
      const nextMatch = nextL.match(/\[(\d+):(\d+)\]/);
      if (nextMatch) {
        const nextSec = parseInt(nextMatch[1]) * 60 + parseInt(nextMatch[2]);
        return progressSec >= itemSec && progressSec < nextSec;
      }
    }
    return progressSec >= itemSec;
  }) ?? -1;

  // AI Vocalist overlay engine
  const [isAiVocalistEnabled, setIsAiVocalistEnabled] = useState(false);
  const [lastSpokenIdx, setLastSpokenIdx] = useState(-1);

  // Reset spoken lyric index and cancel speech when song changes
  useEffect(() => {
    setLastSpokenIdx(-1);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [currentSong.id]);

  // Cancel speech synthesis when pausing or closing the player
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sync vocal overlays with the active lyric index ticker
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (!isPlaying) {
      window.speechSynthesis.cancel();
      return;
    }

    if (isAiVocalistEnabled && activeLyricIdx !== -1 && activeLyricIdx !== lastSpokenIdx) {
      const line = currentSong.lyrics?.[activeLyricIdx];
      if (line) {
        const cleanedText = line.replace(/\[\d+:\d+\]\s*/, '');
        // Do not read pure structural descriptions like "(acoustic prelude)"
        if (cleanedText.trim().startsWith('(') && cleanedText.trim().endsWith(')')) {
          setLastSpokenIdx(activeLyricIdx);
          return;
        }

        window.speechSynthesis.cancel(); // Cancel current line to keep things responsive
        const utterance = new SpeechSynthesisUtterance(cleanedText);
        
        // Match standard voices
        const voices = window.speechSynthesis.getVoices();
        
        // Auto detect language features (Bollywood songs use Hindi phonetic or native strings)
        const isHindi = /[अ-ह]/.test(cleanedText) || 
                        currentSong.genre.toLowerCase().includes('bollywood') || 
                        currentSong.id.includes('saiyaara') || 
                        currentSong.id.includes('kesariya') || 
                        currentSong.artist.toLowerCase().includes('arijit') || 
                        currentSong.artist.toLowerCase().includes('mohit');
        
        let targetVoice = null;
        if (isHindi) {
          // Look for hi-IN voice
          targetVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.includes('hi-IN'));
        }
        if (!targetVoice) {
          // Fallback to standard high quality English voices
          targetVoice = voices.find(v => v.lang.startsWith('en') && v.lang.includes('Google')) || 
                        voices.find(v => v.lang.startsWith('en'));
        }
        
        if (targetVoice) {
          utterance.voice = targetVoice;
        }

        utterance.rate = playbackSpeed * 0.95; // Sync speed
        utterance.pitch = isHindi ? 1.15 : 1.05; // Soft melodic melody pitch!
        utterance.volume = volume; // Sync with music player volume bar
        
        window.speechSynthesis.speak(utterance);
        setLastSpokenIdx(activeLyricIdx);
      }
    }
  }, [activeLyricIdx, isPlaying, isAiVocalistEnabled, currentSong, playbackSpeed, volume, lastSpokenIdx]);

  // Autoscroll lyrics container to keep active lyric centered
  useEffect(() => {
    if (activeLyricIdx !== -1 && lyricsContainerRef.current) {
      const container = lyricsContainerRef.current;
      const activeElement = container.children[activeLyricIdx] as HTMLElement;
      if (activeElement) {
        container.scrollTo({
          top: activeElement.offsetTop - container.clientHeight / 2 + activeElement.clientHeight / 2,
          behavior: 'smooth',
        });
      }
    }
  }, [activeLyricIdx]);

  // Dynamic backdrops based on song genre
  const getDynamicBackdrop = () => {
    if (currentSong.genre === 'Electronic') {
      return 'from-orange-500/15 via-transparent to-[#080808]';
    }
    return 'from-orange-500/15 via-transparent to-[#080808]';
  };

  const handleShareClick = () => {
    navigator.clipboard.writeText(`https://aura.music/track/${currentSong.id}`);
    alert("Streaming share link copied to clipboard!");
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col bg-[#080808] overflow-y-auto no-scrollbar pb-safe transition-all duration-300 animate-slide-up`}>
      
      {/* Background Mesh Gradients */}
      <div className={`absolute inset-0 bg-gradient-to-b ${getDynamicBackdrop()} z-0 pointer-events-none transition-all duration-700`} />

      {/* Top App Bar Navigation */}
      <header className="relative z-10 w-full flex justify-between items-center py-4 px-5 bg-transparent">
        <button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all active:scale-95"
        >
          <ChevronDown className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center select-none text-center">
          <span className="text-[9px] font-mono tracking-widest text-orange-400 uppercase font-bold">
            NOW PLAYING FROM LIBRARY
          </span>
          <h2 className="text-xs font-extrabold text-white mt-1 drop-shadow-md">
            {currentSong.album}
          </h2>
        </div>

        {/* More Actions Trigger Menu */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all active:scale-95"
          >
            <Gauge className="w-4.5 h-4.5" />
          </button>
          
          {/* Quick playback speed overlay menu */}
          {showSpeedMenu && (
            <div className="absolute right-0 mt-2 bg-[#0F0F0F] border border-white/10 rounded-xl p-1.5 shadow-2xl z-30 flex flex-col gap-1 w-28">
              {[0.5, 1.0, 1.25, 1.5, 2.0].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    onUpdateSpeed(s);
                    setShowSpeedMenu(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-left text-xs font-semibold ${
                    playbackSpeed === s ? 'bg-orange-400 text-black' : 'text-white hover:bg-white/5'
                  }`}
                >
                  {s}x Speed
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Container Core Grid */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-[440px] mx-auto w-full px-5 pb-6">
        
        {/* Conditional Overlay Panels */}
        {activePanel === 'lyrics' ? (
          /* High-fidelity Synced Scrolling Lyrics Overlay Panel */
          <div className="w-full h-[280px] md:h-[320px] bg-[#0F0F0F]/90 backdrop-blur-xl border border-white/5 rounded-3xl p-5 mb-8 flex flex-col gap-4 animate-scale-up">
            <div className="flex justify-between items-center text-[10px] font-mono text-orange-400 uppercase font-bold border-b border-white/5 pb-2">
              <span>Synchronized Lyrics</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="toggle-ai-vocalist"
                  onClick={() => {
                    setIsAiVocalistEnabled(!isAiVocalistEnabled);
                    if (!isAiVocalistEnabled) {
                      alert("🤖 Aura AI Vocalist Enabled! The AI will now vocalize/sing the lyrics in real-time sync with the track progress.");
                    }
                  }}
                  className={`px-2 py-1 rounded-md border text-[9px] transition-all flex items-center gap-1.5 cursor-pointer ${
                    isAiVocalistEnabled
                      ? 'bg-orange-400/20 border-orange-400/50 text-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.2)]'
                      : 'border-white/10 text-gray-500 hover:text-white hover:border-white/20'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isAiVocalistEnabled ? 'bg-orange-400 animate-ping' : 'bg-gray-500'}`} />
                  <span>AI VOCALIST: {isAiVocalistEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button type="button" onClick={() => setActivePanel('none')} className="hover:text-white ml-1">Close</button>
              </div>
            </div>
            <div
              ref={lyricsContainerRef}
              className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-4 text-center select-none"
            >
              {currentSong.lyrics ? (
                currentSong.lyrics.map((line, idx) => {
                  const cleanedText = line.replace(/\[\d+:\d+\]\s*/, '');
                  const isActive = idx === activeLyricIdx;
                  return (
                    <p
                      key={idx}
                      className={`text-sm font-semibold transition-all duration-300 ${
                        isActive
                           ? 'text-orange-400 scale-105 font-bold drop-shadow-[0_0_8px_rgba(251,146,60,0.4)]'
                           : 'text-gray-400/40 text-xs'
                      }`}
                    >
                      {cleanedText}
                    </p>
                  );
                })
              ) : (
                <p className="text-xs text-gray-400/50 py-16">No lyrics compiled for this track.</p>
              )}
            </div>
          </div>
        ) : activePanel === 'queue' ? (
          /* Dynamic Smart Queue Panel with drag reorder representations */
          <div className="w-full h-[280px] md:h-[320px] bg-[#0F0F0F]/90 backdrop-blur-xl border border-white/5 rounded-3xl p-5 mb-8 flex flex-col gap-3 animate-scale-up">
            <div className="flex justify-between items-center text-[10px] font-mono text-orange-400 uppercase font-bold border-b border-white/5 pb-2">
              <span>Upcoming Queue</span>
              <button onClick={() => setActivePanel('none')} className="hover:text-white">Close</button>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2.5">
              {queue.map((track) => (
                <div
                  key={track.id}
                  onClick={() => onPlaySong(track.id)}
                  className={`flex items-center gap-3 p-1.5 rounded-lg transition-colors cursor-pointer ${
                    track.id === currentSong.id
                      ? 'bg-orange-400/10 border border-orange-400/20 text-orange-400'
                      : 'hover:bg-white/5 border border-transparent text-gray-400'
                  }`}
                >
                  <img src={track.coverUrl} alt={track.title} className="w-8 h-8 rounded object-cover border border-white/5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate leading-tight">{track.title}</p>
                    <p className="text-[10px] text-white/50 truncate mt-[2px]">{track.artist}</p>
                  </div>
                  {track.id === currentSong.id && (
                    <span className="text-[9px] font-mono uppercase font-bold tracking-widest animate-pulse px-1.5 py-0.5 rounded bg-orange-400/20">
                      PLAYING
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Default state: Large Artwork Box with Ambient Glow */
          <div className="w-full aspect-square rounded-[36px] overflow-hidden mb-8 relative group shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/10 transform transition-transform duration-500 hover:scale-[1.01] bg-[#0F0F0F]">
            {/* Visualizer reflection backdrops */}
            <div className="absolute inset-0 bg-orange-400/5 z-10 pointer-events-none group-hover:bg-orange-400/10 transition-all" />
            <img
              src={currentSong.coverUrl}
              alt={currentSong.title}
              className="w-full h-full object-cover z-0"
            />
            {/* Shadow gradients overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10 pointer-events-none" />
          </div>
        )}

        {/* Track Title and Heart Favorite Selection */}
        <div className="w-full flex justify-between items-end mb-6">
          <div className="flex flex-col max-w-[80%] select-none">
            <h1 className="text-xl md:text-2xl font-black text-white truncate drop-shadow-md tracking-tight">
              {currentSong.title}
            </h1>
            <p className="text-sm font-semibold text-orange-400/80 truncate mt-1 leading-none">
              {currentSong.artist}
            </p>
          </div>
          {/* Circular favorite toggle */}
          <button
            onClick={onToggleFavorite}
            className={`w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/5 transition-all active:scale-90 ${
              isFavorite ? 'text-orange-400' : 'text-gray-400/60 hover:text-white'
            }`}
          >
            <Heart className="w-6 h-6" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Interactive Waveform Seek bar controller */}
        <div className="w-full flex flex-col mb-6 cursor-pointer">
          <div
            className="relative h-12 w-full flex items-center group/seek"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              onSeek(percent * durationSec);
            }}
          >
            {/* Background passive waveforms */}
            <div className="absolute inset-0 flex items-center justify-between gap-[2.5px] opacity-25 select-none pointer-events-none">
              {waveformBars.map((height, idx) => (
                <div
                  key={idx}
                  className="w-1.5 rounded-full bg-[#e5e1e4]"
                  style={{ height: `${height * 0.9}px` }}
                />
              ))}
            </div>

            {/* Active completed progress overlay waveforms */}
            <div
              className="absolute inset-y-0 left-0 flex items-center justify-between gap-[2.5px] overflow-hidden select-none pointer-events-none transition-all duration-300 ease-out"
              style={{ width: `${durationSec > 0 ? (progressSec / durationSec) * 100 : 0}%` }}
            >
              <div className="flex items-center justify-between gap-[2.5px] w-[400px]">
                {waveformBars.map((height, idx) => (
                  <div
                    key={idx}
                    className="w-1.5 rounded-full bg-orange-400"
                    style={{ height: `${height * 0.9}px` }}
                  />
                ))}
              </div>
            </div>

            {/* Drag scrubber indicator handle line */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-[2px] h-10 bg-white rounded-full opacity-0 group-hover/seek:opacity-100 transition-opacity pointer-events-none shadow-[0_0_8px_rgba(255,255,255,0.8)]"
              style={{ left: `${durationSec > 0 ? (progressSec / durationSec) * 100 : 0}%` }}
            />
          </div>

          {/* Time text markers */}
          <div className="flex justify-between w-full mt-2 font-mono text-[10px] text-gray-400/60">
            <span>{formatTime(progressSec)}</span>
            <span>-{formatTime(Math.max(0, durationSec - progressSec))}</span>
          </div>
        </div>

        {/* Live Volume Seek Slider Controller */}
        <div className="w-full flex items-center gap-3.5 mb-6 px-1 text-gray-400/70">
          <VolumeX className="w-4 h-4 shrink-0 text-gray-400/40 cursor-pointer" onClick={() => onUpdateVolume(0)} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onUpdateVolume(parseFloat(e.target.value))}
            className="accent-orange-400 w-full h-[3px] bg-white/10 rounded-full"
          />
          <Volume2 className="w-4 h-4 shrink-0 text-orange-400" />
        </div>

        {/* Playback Controls (Shuffle, Previous, Play/Pause Play, Next, Repeat) */}
        <div className="w-full flex justify-between items-center mb-8 px-1">
          {/* Shuffle Toggle */}
          <button
            onClick={onToggleShuffle}
            className={`w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-90 transition-all ${
              isShuffle ? 'text-orange-400' : 'text-gray-400/65 hover:text-white'
            }`}
          >
            <Shuffle className="w-4.5 h-4.5" />
          </button>

          <div className="flex items-center gap-4">
            {/* Previous */}
            <button
              onClick={onPrev}
              className="w-14 h-14 flex items-center justify-center rounded-full hover:bg-white/5 text-white active:scale-90 transition-all"
            >
              <SkipBack className="w-7 h-7 fill-current" />
            </button>

            {/* Play FAB Controller */}
            <button
              onClick={onTogglePlay}
              className="w-20 h-20 rounded-full bg-orange-400 text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_35px_rgba(251,146,60,0.4)]"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current translate-x-[2px]" />
              )}
            </button>

            {/* Next */}
            <button
              onClick={onNext}
              className="w-14 h-14 flex items-center justify-center rounded-full hover:bg-white/5 text-white active:scale-90 transition-all"
            >
              <SkipForward className="w-7 h-7 fill-current" />
            </button>
          </div>

          {/* Repeat cycle selector */}
          <button
            onClick={onToggleRepeat}
            className={`w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-90 transition-all relative ${
              isRepeat !== 'none' ? 'text-orange-400' : 'text-gray-400/65 hover:text-white'
            }`}
          >
            <Repeat className="w-4.5 h-4.5" />
            {isRepeat === 'one' && (
              <span className="absolute bottom-1 right-1 text-[8px] font-bold bg-orange-400 text-black px-1 rounded-full scale-90">
                1
              </span>
            )}
          </button>
        </div>

        {/* Secondary Actions Glassmorphic Bottom Shelf */}
        <div className="w-full backdrop-blur-xl bg-[#0F0F0F] border border-white/5 rounded-3xl p-1.5 flex justify-around items-center shadow-lg">
          {/* Synced Lyrics toggle */}
          <button
            onClick={() => setActivePanel(activePanel === 'lyrics' ? 'none' : 'lyrics')}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl w-16 transition-colors ${
              activePanel === 'lyrics' ? 'text-orange-400 bg-white/5' : 'text-gray-400/70 hover:text-white'
            }`}
          >
            <FileText className="w-4.5 h-4.5" />
            <span className="text-[8px] uppercase tracking-wider font-semibold">Lyrics</span>
          </button>

          {/* Download save trigger button */}
          <button
            onClick={() => setShowQualityMenu(true)}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl w-16 transition-colors ${
              downloadStatus?.status === 'completed'
                ? 'text-orange-400'
                : downloadStatus?.status === 'downloading'
                ? 'text-orange-400 animate-pulse'
                : 'text-gray-400/70 hover:text-white'
            }`}
          >
            {downloadStatus?.status === 'completed' ? (
              <CheckCircle className="w-4.5 h-4.5" />
            ) : (
              <Download className="w-4.5 h-4.5" />
            )}
            <span className="text-[8px] uppercase tracking-wider font-semibold">
              {downloadStatus?.status === 'completed' ? 'Saved' : 'Save'}
            </span>
          </button>

          {/* Clipboard Share link copier */}
          <button
            onClick={handleShareClick}
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl w-16 text-gray-400/70 hover:text-white transition-colors"
          >
            <Share2 className="w-4.5 h-4.5" />
            <span className="text-[8px] uppercase tracking-wider font-semibold">Share</span>
          </button>

          {/* Queue toggle */}
          <button
            onClick={() => setActivePanel(activePanel === 'queue' ? 'none' : 'queue')}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl w-16 transition-colors ${
              activePanel === 'queue' ? 'text-orange-400 bg-white/5' : 'text-gray-400/70 hover:text-white'
            }`}
          >
            <ListMusic className="w-4.5 h-4.5" />
            <span className="text-[8px] uppercase tracking-wider font-semibold">Queue</span>
          </button>

          {/* Sleep Timer Option (Premium Drawer) */}
          <button
            onClick={() => {
              if (sleepTimerSec !== null) {
                if (window.confirm("Cancel active sleep timer?")) {
                  setSleepTimerSec(null);
                }
              } else {
                const mins = window.prompt("Set sleep timer minutes (e.g. 5, 15, 30, 45, 60):", "15");
                if (mins) {
                  const num = parseInt(mins);
                  if (!isNaN(num) && num > 0) {
                    handleSetSleepTimer(num);
                  }
                }
              }
            }}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl w-16 transition-colors ${
              sleepTimerSec !== null ? 'text-amber-400 bg-white/5 animate-pulse' : 'text-gray-400/70 hover:text-white'
            }`}
          >
            <Timer className="w-4.5 h-4.5" />
            <span className="text-[8px] uppercase tracking-wider font-semibold">
              {sleepTimerSec !== null ? formatTime(sleepTimerSec) : 'Timer'}
            </span>
          </button>
        </div>
      </main>

      {/* 2. CHOOSE DOWNLOAD QUALITY MODAL */}
      {showQualityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowQualityMenu(false)} className="absolute inset-0 bg-black/75 backdrop-blur-md" />
          <div className="bg-[#0F0F0F] border border-white/10 w-full max-w-sm rounded-2xl p-5 z-10 relative flex flex-col gap-4 animate-scale-up">
            <h3 className="text-sm font-extrabold text-white">Choose Cache Quality</h3>
            <p className="text-xs text-gray-400/70">Choose stream bitrate allocation for offline cached MP3s.</p>

            <div className="flex flex-col gap-2">
              {[
                { id: 'low' as const, label: 'Low Quality', size: currentSong.sizeLow || "2.4 MB", desc: '96 kbps balanced' },
                { id: 'medium' as const, label: 'Medium Quality', size: currentSong.sizeMed || "5.1 MB", desc: '160 kbps standard' },
                { id: 'high' as const, label: 'High Quality (Lossless)', size: currentSong.sizeHigh || "8.8 MB", desc: '320 kbps high fidelity' }
              ].map((q) => (
                <button
                  key={q.id}
                  onClick={() => {
                    onTriggerDownload(currentSong.id, q.id);
                    setShowQualityMenu(false);
                    alert(`Queued "${currentSong.title}" for download in ${q.label}!`);
                  }}
                  className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all text-xs text-left"
                >
                  <div>
                    <p className="font-bold text-white">{q.label}</p>
                    <p className="text-[10px] text-gray-400/50 mt-0.5">{q.desc}</p>
                  </div>
                  <span className="font-mono text-[10px] text-orange-400 font-bold bg-orange-400/10 px-2 py-0.5 rounded-full">
                    {q.size}
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowQualityMenu(false)}
              className="mt-2 py-2 text-center text-xs font-bold text-orange-400 hover:bg-orange-400/10 rounded-full transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
