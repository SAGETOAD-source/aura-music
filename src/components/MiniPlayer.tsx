/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Pause, Heart } from 'lucide-react';
import { Song } from '../types';

interface MiniPlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  progressSec: number;
  durationSec: number;
  isFavorite: boolean;
  onTogglePlay: () => void;
  onToggleFavorite: () => void;
  onOpenFullPlayer: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  currentSong,
  isPlaying,
  progressSec,
  durationSec,
  isFavorite,
  onTogglePlay,
  onToggleFavorite,
  onOpenFullPlayer,
}) => {
  if (!currentSong) return null;

  const progressPercent = durationSec > 0 ? (progressSec / durationSec) * 100 : 0;

  return (
    <div className="fixed bottom-[88px] left-0 right-0 px-5 z-40 max-w-7xl mx-auto w-full pointer-events-none flex justify-center animate-fade-in">
      <div
        id="mini-player-container"
        className="backdrop-blur-xl bg-[#0F0F0F]/80 border border-white/5 w-full md:max-w-[420px] rounded-2xl flex items-center p-2 gap-3 pointer-events-auto transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] shadow-[0_20px_50px_rgba(0,0,0,0.5)] cursor-pointer"
        onClick={onOpenFullPlayer}
      >
        {/* Top Edge Progress Bar */}
        <div className="absolute top-0 left-0 h-[2px] bg-white/10 w-full rounded-t-2xl overflow-hidden">
          <div
            className="h-full bg-orange-400 rounded-r-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Album Artwork */}
        <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/5 shadow-md">
          <img
            src={currentSong.coverUrl}
            alt={currentSong.title}
            className={`w-full h-full object-cover ${isPlaying ? 'animate-[spin_20s_linear_infinite]' : ''}`}
          />
        </div>

        {/* Track Title & Artist */}
        <div className="flex-grow min-w-0 flex flex-col justify-center select-none">
          <p className="text-sm font-semibold text-white truncate leading-tight group-hover:text-orange-400 transition-colors">
            {currentSong.title}
          </p>
          <p className="text-[11px] text-gray-400 truncate mt-[2px]">
            {currentSong.artist}
          </p>
        </div>

        {/* Player Controls */}
        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()} // Prevent opening full player when clicking controls
        >
          {/* Favorite Trigger */}
          <button
            onClick={onToggleFavorite}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors active:scale-90 ${
              isFavorite ? 'text-orange-400' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Heart className="w-[18px] h-[18px]" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>

          {/* Play/Pause Trigger */}
          <button
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-orange-400 active:scale-95 transition-all shadow-lg"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 stroke-[3px]" fill="currentColor" />
            ) : (
              <Play className="w-4 h-4 fill-currentColor translate-x-[1px]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
