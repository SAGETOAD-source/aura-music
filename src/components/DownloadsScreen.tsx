/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  DownloadCloud,
  CheckCircle,
  Play,
  Trash2,
  Pause,
  ArrowRight,
  Database,
  ArrowUpDown,
  Clock,
  Sparkles,
  Info
} from 'lucide-react';
import { Song, Download } from '../types';
import { TRACKS } from '../data/musicData';

interface DownloadsScreenProps {
  onPlaySong: (songId: string) => void;
  downloadedIds: string[];
  downloadQueue: Download[];
  onTogglePauseDownload: (songId: string) => void;
  onRemoveDownload: (songId: string) => void;
  onCancelDownload: (songId: string) => void;
  downloadSource: string;
  onUpdateDownloadSource: (source: string) => void;
  tracksList?: Song[];
}

export const DownloadsScreen: React.FC<DownloadsScreenProps> = ({
  onPlaySong,
  downloadedIds,
  downloadQueue,
  onTogglePauseDownload,
  onRemoveDownload,
  onCancelDownload,
  downloadSource,
  onUpdateDownloadSource,
  tracksList = TRACKS,
}) => {
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'size'>('title');

  // Gather completed downloads
  const downloadedSongs = tracksList.filter(s => downloadedIds.includes(s.id));

  // Sorting logic
  const sortedDownloadedSongs = [...downloadedSongs].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
    if (sortBy === 'size') {
      const sizeA = parseFloat(a.sizeHigh || '0');
      const sizeB = parseFloat(b.sizeHigh || '0');
      return sizeB - sizeA; // Larger first
    }
    return 0;
  });

  return (
    <div className="flex-grow flex flex-col gap-6 animate-fade-in px-5 pb-28">
      {/* Header bar */}
      <header className="sticky top-0 z-20 -mx-5 px-5 py-4 backdrop-blur-xl bg-[#080808]/80 border-b border-white/5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <DownloadCloud className="w-5 h-5 text-orange-400" />
          <h2 className="text-xl font-extrabold text-white tracking-tight">Downloads</h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Sorting picker */}
          <button
            onClick={() => {
              const options: ('title' | 'artist' | 'size')[] = ['title', 'artist', 'size'];
              const nextIdx = (options.indexOf(sortBy) + 1) % options.length;
              setSortBy(options[nextIdx]);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/5 text-gray-400"
            title={`Sorting by: ${sortBy}`}
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Storage Indicator */}
      <section className="bg-gradient-to-br from-[#0F0F0F] to-[#080808] p-5 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-orange-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Storage Space</h3>
            <p className="text-[10px] text-gray-400/50 mt-0.5">Custom sandboxed caching allocation</p>
          </div>
        </div>

        <div className="flex justify-between items-end text-xs font-mono">
          <span className="text-gray-400/70">Used Caches</span>
          <span className="text-orange-400 font-bold">2.4 GB / 10 GB</span>
        </div>

        <div className="h-2 w-full bg-[#1A1A1A] rounded-full overflow-hidden flex">
          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 w-1/4 rounded-full" />
        </div>

        <p className="text-[10px] text-gray-400/60 leading-relaxed">
          Storage used by downloads is automatically managed. Clear caches inside <b>Settings</b> if you need space.
        </p>
      </section>

      {/* Android-Only Download Source Selection */}
      <section className="bg-gradient-to-br from-[#0F0F0F] to-[#080808] p-5 rounded-2xl border border-white/5 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <DownloadCloud className="w-5 h-5 text-orange-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Android Music Download Source</h3>
            <p className="text-[10px] text-gray-400/50 mt-0.5">Select high fidelity server repository</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 mt-1">
          {[
            { id: 'aura_android_cdn', name: 'Aura High-Res CDN', desc: 'Fast, secure Android optimization server', path: 'https://cdn.aura-android.net/highres' },
            { id: 'android_media_store', name: 'Android Media Sync', desc: 'Sync directly with local /sdcard/Music folder', path: '/storage/emulated/0/Music' },
            { id: 'google_drive_cloud', name: 'Google Drive Sync', desc: 'Import from cloud cloud-synchronized folders', path: 'gdrive://AuraMusicVault' },
            { id: 'internet_archive', name: 'Internet Archive Mirror', desc: 'Public domain high fidelity archival source', path: 'https://archive.org/pub/aura' }
          ].map((source) => {
            const isSelected = downloadSource === source.id;
            return (
              <button
                key={source.id}
                type="button"
                onClick={() => onUpdateDownloadSource(source.id)}
                className={`flex flex-col items-start text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-orange-400/5 border-orange-400 text-white'
                    : 'bg-transparent border-white/5 hover:bg-white/5 text-gray-400'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold">{source.name}</span>
                  {isSelected && (
                    <span className="text-[9px] bg-orange-400 text-black px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider scale-[0.9]">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-gray-400/60 mt-0.5">{source.desc}</p>
                <p className="text-[9px] font-mono text-orange-400/80 mt-1.5 bg-black/40 px-2 py-0.5 rounded-md break-all w-full">
                  Source: {source.path}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. ACTIVE DOWNLOADS QUEUE SECTION */}
      {downloadQueue.length > 0 && (
        <section className="flex flex-col gap-3.5">
          <div className="flex justify-between items-center text-xs uppercase tracking-widest font-mono text-gray-400/65 font-bold">
            <span>Active Downloads ({downloadQueue.length})</span>
            <span className="text-xs text-orange-400 animate-pulse">Downloading</span>
          </div>

          <div className="flex flex-col gap-3">
            {downloadQueue.map((dl) => {
              const song = tracksList.find(s => s.id === dl.songId);
              if (!song) return null;

              return (
                <div
                  key={dl.songId}
                  className="bg-[#0F0F0F] rounded-2xl p-4 flex flex-col gap-3 border border-white/5 shadow-md relative"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/5">
                      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-bold text-white truncate leading-tight">
                        {song.title}
                      </p>
                      <p className="text-[10px] text-gray-400/60 truncate mt-[2px]">
                        {song.artist} • {dl.quality.toUpperCase()} Quality
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onTogglePauseDownload(dl.songId)}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-gray-400 active:scale-90 transition-all"
                      >
                        {dl.status === 'paused' ? (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                      <button
                        onClick={() => onCancelDownload(dl.songId)}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-gray-400/50 hover:text-red-400 active:scale-90 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="flex flex-col gap-1.5 mt-1">
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ease-out ${
                          dl.status === 'paused' ? 'bg-gray-700' : 'bg-orange-400'
                        }`}
                        style={{ width: `${dl.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-gray-400/50">
                      <span>{dl.status.toUpperCase()}</span>
                      <span>{dl.progress}% • {dl.size}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. COMPLETED DOWNLOADS LIST */}
      <section className="flex flex-col gap-3">
        <div className="flex justify-between items-center text-xs uppercase tracking-widest font-mono text-gray-400/65 font-bold mb-1">
          <span>Offline Storage ({sortedDownloadedSongs.length})</span>
          <span className="text-[10px] text-orange-400 font-bold">Sort: {sortBy}</span>
        </div>

        <div className="flex flex-col gap-2">
          {sortedDownloadedSongs.length > 0 ? (
            sortedDownloadedSongs.map((song) => (
              <div
                key={song.id}
                onClick={() => onPlaySong(song.id)}
                className="flex items-center gap-3.5 p-2 rounded-xl bg-[#0F0F0F] hover:bg-[#1A1A1A] border border-white/5 transition-colors group cursor-pointer"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/5 shadow-md">
                  <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 pr-2">
                  <p className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors leading-tight">
                    {song.title}
                  </p>
                  <p className="text-[10px] text-gray-400/60 truncate mt-[2px]">
                    {song.artist} • {song.sizeHigh || "8.5 MB"}
                  </p>
                </div>
                <div className="w-8 h-8 flex items-center justify-center text-orange-400 shrink-0">
                  <CheckCircle className="w-4 h-4 fill-current" />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveDownload(song.id);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400/40 hover:text-red-400 hover:bg-white/5 transition-all shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-[#0F0F0F] border border-dashed border-white/5 rounded-2xl p-5">
              <DownloadCloud className="w-10 h-10 mx-auto text-orange-400/20 mb-3" />
              <p className="text-sm font-bold text-white mb-1">No downloaded tracks</p>
              <p className="text-xs text-gray-400/50 max-w-[220px] mx-auto">
                Downloaded songs will automatically show up here so you can listen offline.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
