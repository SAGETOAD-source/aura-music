/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Compass, Music, Flame, Sparkles } from 'lucide-react';
import { Song } from '../types';
import { TRACKS } from '../data/musicData';

interface HomeScreenProps {
  onPlaySong: (songId: string) => void;
  onNavigateToTab: (tab: 'home' | 'search' | 'library' | 'downloads') => void;
  favorites: string[];
  recentlyPlayed: string[];
  tracksList?: Song[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onPlaySong,
  onNavigateToTab,
  favorites,
  recentlyPlayed,
  tracksList = TRACKS,
}) => {
  // Get greetings based on local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const greeting = getGreeting();

  // Highlighted tracking songs
  const continueListeningIds = ['midnight_synthwave', 'lofi_rain', 'deep_focus_mix', 'velvet_night'];
  const trendingSongIds = ['neon_horizon', 'velvet_night', 'rush_hour', 'neon_nights'];

  const continueListeningSongs = tracksList.filter(s => continueListeningIds.includes(s.id));
  const trendingSongs = tracksList.filter(s => trendingSongIds.includes(s.id));
  const recentlyPlayedSongs = tracksList.filter(s => recentlyPlayed.includes(s.id)).slice(0, 5);

  return (
    <div className="flex-1 flex flex-col gap-6 animate-fade-in bg-[#080808]">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-[#080808]/80 border-b border-white/5 py-4 px-5 flex justify-between items-center transition-all duration-300">
        <div className="flex items-center gap-2">
          {/* Circular Visualizer Logo */}
          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/10 group shadow-[0_0_15px_rgba(251,146,60,0.4)]">
            <img
              alt="Aura Logo"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDONLH2-uU4XynxqB11VgbX38G5wxsJOtqeT_AYXXFY_ZeqXLYFXU3lUEE8vQajzZA4hoj-9a6Z7789OH_EcUIidUGjL1t7xFAMr8nAASvK_QOzeA6LsGORO_dZUU55tFWbwuOXX7WTbqZW2zlp0x8EA1Pfm5i7WuX8NyPqjI6Wbz3ZQNUkVqp4QpqpDlNlCqcqRA_IbZNXpAW4ksUbY7EsobGnHINkpD4VjBp8yXiXprYME8PCcXfw"
            />
          </div>
          <h1 className="font-headline text-2xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400">
            Aura
          </h1>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateToTab('search')}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:bg-white/5 hover:text-white active:scale-95 transition-all"
          >
            <Search className="w-5 h-5" />
          </button>
          {/* Moody Futuristic Avatar */}
          <button className="w-10 h-10 rounded-full overflow-hidden border border-white/10 hover:border-orange-400/50 active:scale-95 transition-all">
            <img
              className="w-full h-full object-cover"
              alt="Profile"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBXAf5qgNTUUiu33iIeKAh1qsxBGy5J7TGplTDuB4XABmwutwxZaFbfRxM3t4Tvn785Ez04XqN_d5YININQW4zSPbwBHl5wMXedBizrk06lRrbHPUDEdJyHWyG0UtcfgX-xNtHitNcGAR5ZCUi6F93qmGDRgZSp9x-imThhu7YDO6qHSJWsBU3Y0F_N6cb3JT8AFRqudd2-Kq-lzOOA4HMcPnpfZ4drdLxDtCPMcP1ddfbnDgR6BSzI"
            />
          </button>
        </div>
      </header>

      {/* Main Home Screen Scrollable Feed */}
      <div className="px-5 pb-28 flex flex-col gap-8 overflow-y-auto no-scrollbar">
        {/* Dynamic Welcoming Greeting */}
        <section className="mt-2">
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">
            {greeting}
          </h2>
          <p className="text-sm text-gray-400">
            Here is what's queued up for you today.
          </p>
        </section>

        {/* Continue Listening Bento-ish Grid */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-bold text-gray-200 tracking-tight">
              Continue Listening
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {continueListeningSongs.map((song) => (
              <button
                key={song.id}
                onClick={() => onPlaySong(song.id)}
                className="group bg-[#0F0F0F] border border-white/5 rounded-xl overflow-hidden flex items-center gap-3 pr-3 hover:bg-[#1A1A1A] active:scale-[0.98] transition-all text-left"
              >
                <div className="w-14 h-14 shrink-0 relative">
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Hover play button indicator */}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-black">
                      <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[9px] border-l-current translate-x-[1px]" />
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-w-0 pr-1">
                  <p className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors leading-tight">
                    {song.title}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate mt-[2px]">
                    {song.artist}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Trending Songs Carousel with Ambient Glow */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-bold text-gray-200 tracking-tight">
                Trending Songs
              </h3>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-400 bg-orange-400/10 px-2 py-1 rounded-full">
              Real-time
            </span>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2">
            {trendingSongs.map((song, i) => (
              <div
                key={song.id}
                onClick={() => onPlaySong(song.id)}
                className={`flex flex-col gap-2.5 w-[140px] md:w-[160px] shrink-0 snap-start group cursor-pointer ${
                  i === 0 ? 'relative' : ''
                }`}
              >
                {/* Visualizer Glow on first card */}
                {i === 0 && (
                  <div className="absolute inset-0 bg-orange-400/10 blur-xl rounded-2xl pointer-events-none -z-10" />
                )}

                <div className="w-full aspect-square rounded-2xl overflow-hidden relative shadow-lg border border-white/5">
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-all flex items-center justify-center">
                    <button className="w-11 h-11 rounded-full bg-orange-400 flex items-center justify-center text-black shadow-xl opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                      <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-current translate-x-[1px]" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-200 group-hover:text-orange-400 transition-colors truncate leading-tight">
                    {song.title}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate mt-[2px]">
                    {song.artist}
                  </p>
                </div>
              </div>
            ))}

            {/* Premium Shimmer Skeleton Card Placeholder */}
            <div className="flex flex-col gap-2.5 w-[140px] md:w-[160px] shrink-0 snap-start animate-pulse">
              <div className="w-full aspect-square rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center">
                <Music className="w-6 h-6 text-white/10" />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="h-3.5 bg-white/10 rounded w-4/5" />
                <div className="h-2.5 bg-white/5 rounded w-1/2" />
              </div>
            </div>
          </div>
        </section>

        {/* Recently Played / Smart Recommendations Section */}
        {recentlyPlayedSongs.length > 0 ? (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-bold text-gray-200 tracking-tight">
                Recently Played
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2">
              {recentlyPlayedSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => onPlaySong(song.id)}
                  className="flex flex-col gap-2 w-[110px] shrink-0 snap-start group cursor-pointer"
                >
                  <div className="w-full aspect-square rounded-xl overflow-hidden border border-white/5 relative shadow-md">
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors leading-tight">
                      {song.title}
                    </p>
                    <p className="text-[9px] text-gray-400 truncate mt-[1px]">
                      {song.artist}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="bg-[#0F0F0F] rounded-2xl p-5 border border-white/5 flex flex-col gap-3 shadow-inner">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-orange-400" />
              <h4 className="text-sm font-bold text-gray-200 uppercase tracking-wider">
                Discover Aura recommendations
              </h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Start playing songs to build your history! Aura will intelligently organize custom mixes, recommended genres, and offline caches based on your moods.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};
