/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { TRACKS, INITIAL_PLAYLISTS } from './data/musicData';
import { Song, Playlist, Download, PlaybackState, UserPreferences, SmartRule } from './types';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { HomeScreen } from './components/HomeScreen';
import { SearchScreen } from './components/SearchScreen';
import { LibraryScreen } from './components/LibraryScreen';
import { DownloadsScreen } from './components/DownloadsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { NowPlayingScreen } from './components/NowPlayingScreen';

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library' | 'downloads' | 'settings'>('home');
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);

  // Music Player Core State
  const [tracksList, setTracksList] = useState<Song[]>(TRACKS);
  const [currentSongId, setCurrentSongId] = useState<string | null>('midnight_synthwave');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState<'none' | 'all' | 'one'>('all');

  // User Music Storage & Playlists State
  const [favorites, setFavorites] = useState<string[]>(['midnight_synthwave', 'lofi_rain']);
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(['lofi_rain', 'midnight_synthwave']);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(['deep_focus_mix']);
  const [downloadQueue, setDownloadQueue] = useState<Download[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);

  // Play History with timestamps to support "recently played within Z days" rules
  const [playedHistory, setPlayedHistory] = useState<{ songId: string; playedAt: number }[]>(() => {
    const now = Date.now();
    return [
      { songId: 'midnight_synthwave', playedAt: now - 1 * 24 * 60 * 60 * 1000 }, // 1 day ago
      { songId: 'lofi_rain', playedAt: now - 3 * 24 * 60 * 60 * 1000 }, // 3 days ago
      { songId: 'neon_horizon', playedAt: now - 8 * 24 * 60 * 60 * 1000 }, // 8 days ago
    ];
  });

  // Music Download Source (specifically for android)
  const [downloadSource, setDownloadSource] = useState<string>('aura_android_cdn');

  // Equalizer & Audio Effects Simulation State
  const [bassBoost, setBassBoost] = useState(30);
  const [virtualizer, setVirtualizer] = useState(50);
  const [equalizerPreset, setEqualizerPreset] = useState('bass_boost');
  const [equalizerGains, setEqualizerGains] = useState<number[]>([8, 5, 2, 0, 0]);

  // Preferences State
  const [accentColor, setAccentColor] = useState<'violet' | 'emerald' | 'amber' | 'cyan'>('violet');
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>('dark');

  // Add/Import track dynamically
  const handleAddTrack = (newSong: Song) => {
    setTracksList((prev) => {
      if (prev.some(s => s.id === newSong.id)) return prev;
      return [...prev, newSong];
    });
  };

  // Get active song object
  const currentSong = tracksList.find(s => s.id === currentSongId) || tracksList[0] || TRACKS[0];

  // Duration parser helper: "MM:SS" -> seconds
  const parseDurationToSeconds = (durationStr: string) => {
    const parts = durationStr.split(':');
    if (parts.length !== 2) return 180;
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  };
  const durationSec = parseDurationToSeconds(currentSong.duration);

  // Queue helper based on current tracks list
  const getQueue = () => {
    if (isShuffle) {
      // Return randomized queue keeping current song at the front
      const otherTracks = tracksList.filter(t => t.id !== currentSongId);
      const shuffled = [...otherTracks].sort(() => Math.random() - 0.5);
      return [currentSong, ...shuffled];
    }
    return tracksList;
  };
  const currentQueue = getQueue();

  // 1. Theme initializer DOM effects on Mount
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark'); // Dark first by default
  }, []);

  // Background sync for Smart Playlists based on user rules
  useEffect(() => {
    let changed = false;
    const updatedPlaylists = playlists.map((p) => {
      if (!p.isSmart || !p.rules) return p;

      const matchedIds = tracksList.filter((song) => {
        return p.rules!.every((rule) => {
          if (rule.field === 'genre') {
            if (rule.operator === 'equals') {
              return song.genre.toLowerCase() === rule.value.toLowerCase();
            } else if (rule.operator === 'contains') {
              return song.genre.toLowerCase().includes(rule.value.toLowerCase());
            }
          } else if (rule.field === 'artist') {
            if (rule.operator === 'equals') {
              return song.artist.toLowerCase() === rule.value.toLowerCase();
            } else if (rule.operator === 'contains') {
              return song.artist.toLowerCase().includes(rule.value.toLowerCase());
            }
          } else if (rule.field === 'favorites') {
            const isFav = favorites.includes(song.id);
            return rule.value === 'true' ? isFav : !isFav;
          } else if (rule.field === 'recentlyPlayed') {
            const daysLimit = parseInt(rule.value) || 7;
            const limitMs = daysLimit * 24 * 60 * 60 * 1000;
            const historyItem = playedHistory.find(h => h.songId === song.id);
            if (!historyItem) return false;
            return (Date.now() - historyItem.playedAt) <= limitMs;
          }
          return true;
        });
      }).map(s => s.id);

      const isDifferent = p.songIds.length !== matchedIds.length ||
                          !p.songIds.every((id, idx) => id === matchedIds[idx]);

      if (isDifferent) {
        changed = true;
        return { ...p, songIds: matchedIds };
      }
      return p;
    });

    if (changed) {
      setPlaylists(updatedPlaylists);
    }
  }, [playlists, favorites, playedHistory, tracksList]);

  // 2. Real HTML5 Audio Core Synchronization
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.warn("Aura Playback blocked by gesture constraint: ", err);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSongId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = currentSong.audioUrl;
    audio.load();
    audio.playbackRate = playbackSpeed;
    audio.volume = volume;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.warn("Playback block:", err);
      });
    } else {
      setProgressSec(0);
    }
  }, [currentSongId]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Handle skip to next when a track finishes
  const handleTrackEnded = () => {
    if (isRepeat === 'one') {
      setProgressSec(0);
    } else {
      handleNextTrack();
    }
  };

  // 3. Network Download queue progression ticker simulator
  useEffect(() => {
    let dlInterval: NodeJS.Timeout | null = null;
    if (downloadQueue.length > 0) {
      dlInterval = setInterval(() => {
        setDownloadQueue((prevQueue) => {
          return prevQueue
            .map((dl) => {
              if (dl.status === 'paused') return dl;
              const step = Math.floor(Math.random() * 15) + 10; // increase progress randomly 10%-25%
              const nextProgress = Math.min(100, dl.progress + step);
              return { ...dl, progress: nextProgress };
            })
            .filter((dl) => {
              if (dl.progress >= 100) {
                // If download finishes, append to downloadedIds cache list
                setDownloadedIds((prev) => {
                  if (!prev.includes(dl.songId)) {
                    return [...prev, dl.songId];
                  }
                  return prev;
                });
                return false; // remove from active queue
              }
              return true;
            });
        });
      }, 1000);
    }
    return () => {
      if (dlInterval) clearInterval(dlInterval);
    };
  }, [downloadQueue]);

  // Player trigger handlers
  const handlePlaySong = (songId: string) => {
    setCurrentSongId(songId);
    setProgressSec(0);
    setIsPlaying(true);

    // Track recently played history deduplication
    setRecentlyPlayed((prev) => {
      const filtered = prev.filter(id => id !== songId);
      return [songId, ...filtered].slice(0, 8);
    });

    // Update play history with timestamps for smart playlists
    setPlayedHistory((prev) => {
      const filtered = prev.filter(h => h.songId !== songId);
      return [{ songId, playedAt: Date.now() }, ...filtered];
    });
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleToggleFavorite = (songId: string) => {
    setFavorites((prev) => {
      if (prev.includes(songId)) {
        return prev.filter(id => id !== songId);
      }
      return [...prev, songId];
    });
  };

  const handleNextTrack = () => {
    const currentIndex = currentQueue.findIndex(t => t.id === currentSongId);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + 1;
    if (nextIndex >= currentQueue.length) {
      if (isRepeat === 'all') {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        setProgressSec(0);
        return;
      }
    }

    const nextSong = currentQueue[nextIndex];
    handlePlaySong(nextSong.id);
  };

  const handlePrevTrack = () => {
    // If progress is more than 3 seconds, restart current track
    if (progressSec > 3) {
      setProgressSec(0);
      return;
    }

    const currentIndex = currentQueue.findIndex(t => t.id === currentSongId);
    if (currentIndex === -1) return;

    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      if (isRepeat === 'all') {
        prevIndex = currentQueue.length - 1;
      } else {
        setProgressSec(0);
        return;
      }
    }

    const prevSong = currentQueue[prevIndex];
    handlePlaySong(prevSong.id);
  };

  const handleSeek = (seconds: number) => {
    const nextSec = Math.max(0, Math.min(durationSec, Math.floor(seconds)));
    setProgressSec(nextSec);
    if (audioRef.current) {
      audioRef.current.currentTime = nextSec;
    }
  };

  // Toggle Shuffle
  const handleToggleShuffle = () => {
    setIsShuffle(!isShuffle);
  };

  // Toggle Repeat states cycle: none -> all -> one -> none
  const handleToggleRepeat = () => {
    setIsRepeat((prev) => {
      if (prev === 'none') return 'all';
      if (prev === 'all') return 'one';
      return 'none';
    });
  };

  // Trigger Download Action Flow
  const handleTriggerDownload = (songId: string, quality: 'low' | 'medium' | 'high') => {
    if (downloadedIds.includes(songId)) return; // already downloaded
    if (downloadQueue.some(dl => dl.songId === songId)) return; // already in progress

    const targetSong = tracksList.find(s => s.id === songId);
    if (!targetSong) return;

    let sizeStr = "5.5 MB";
    if (quality === 'low') sizeStr = targetSong.sizeLow || "2.4 MB";
    if (quality === 'medium') sizeStr = targetSong.sizeMed || "5.1 MB";
    if (quality === 'high') sizeStr = targetSong.sizeHigh || "8.8 MB";

    const newDlTask: Download = {
      songId,
      progress: 0,
      status: 'downloading',
      quality,
      size: sizeStr,
    };

    setDownloadQueue((prev) => [...prev, newDlTask]);
  };

  // Toggle pause of download task
  const handleTogglePauseDownload = (songId: string) => {
    setDownloadQueue((prev) =>
      prev.map((dl) => {
        if (dl.songId === songId) {
          return {
            ...dl,
            status: dl.status === 'paused' ? 'downloading' : 'paused',
          };
        }
        return dl;
      })
    );
  };

  // Cancel download task
  const handleCancelDownload = (songId: string) => {
    setDownloadQueue((prev) => prev.filter(dl => dl.songId !== songId));
  };

  // Remove download file
  const handleRemoveDownload = (songId: string) => {
    setDownloadedIds((prev) => prev.filter(id => id !== songId));
  };

  // Clear cache completely
  const handleClearCache = () => {
    setDownloadedIds([]);
    setDownloadQueue([]);
    alert("Sandbox audio caches flushed successfully!");
  };

  // Playlists operations handlers
  const handleCreatePlaylist = (
    name: string,
    description: string,
    isPublic: boolean,
    coverUrl?: string,
    isSmart?: boolean,
    rules?: SmartRule[]
  ) => {
    const newPlaylistId = 'playlist_' + Date.now();
    const newPlaylist: Playlist = {
      id: newPlaylistId,
      name,
      description,
      coverUrl: coverUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuCcU8qofWjCpPK-73m0KH97tM0JLcsXYw93xBv9rM4DCRH4okXewLAXVCPo7LyhFZ0b7HoBEY7Ja-8UyQTz1iVBOtL35H_rEJPLtlS9gq48Q5MEMWQAfOixYt_pjaTdYQisl1MrRfwnyB64qKI4iJ2CI4c26NYk67eHtjyG6z_pfLeGgHuYbYkajVaR4-y_R-MFS_0qNdMKngycpYTmzbZhEjom87hIAMRXEsgZrVD7OArH-8qq9Vy_",
      createdBy: "You",
      songIds: [],
      isPublic,
      isSmart,
      rules,
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
    alert(isSmart ? `Smart Playlist "${name}" created successfully.` : `Playlist "${name}" created successfully.`);
  };

  const handleAddSongToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id === playlistId && !p.songIds.includes(songId)) {
          return { ...p, songIds: [...p.songIds, songId] };
        }
        return p;
      })
    );
    alert("Added song to playlist.");
  };

  const handleRemoveSongFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id === playlistId) {
          return { ...p, songIds: p.songIds.filter(id => id !== songId) };
        }
        return p;
      })
    );
  };

  const handleDeletePlaylist = (playlistId: string) => {
    setPlaylists((prev) => prev.filter(p => p.id !== playlistId));
  };

  // Compile full preference bundle
  const preferences: UserPreferences = {
    theme,
    accentColor,
    audioQuality: 'high',
    cacheSizeLimit: '10 GB',
    autoDownloadArtwork: true,
    language: 'English',
    gaplessPlayback: true,
    volumeNormalize: true,
  };

  const handleUpdatePreferences = (updated: Partial<UserPreferences>) => {
    if (updated.theme) setTheme(updated.theme);
    if (updated.accentColor) setAccentColor(updated.accentColor as any);
  };

  const playbackState: PlaybackState = {
    currentSongId,
    isPlaying,
    progressSec,
    volume,
    isShuffle,
    isRepeat,
    speed: playbackSpeed,
    queue: currentQueue.map(s => s.id),
    activeIndex: currentQueue.findIndex(s => s.id === currentSongId),
    isMuted: false,
    crossfade: 2,
    equalizerPreset,
    equalizerGains,
    bassBoost,
    virtualizer,
  };

  const handleUpdatePlaybackState = (updated: Partial<PlaybackState>) => {
    if (updated.equalizerPreset) setEqualizerPreset(updated.equalizerPreset);
    if (updated.equalizerGains) setEqualizerGains(updated.equalizerGains);
    if (updated.bassBoost !== undefined) setBassBoost(updated.bassBoost);
    if (updated.virtualizer !== undefined) setVirtualizer(updated.virtualizer);
  };

  return (
    <div
      id="aura-app"
      className="bg-[#080808] text-gray-200 min-h-screen flex flex-col font-sans transition-all selection:bg-orange-400 selection:text-black overflow-x-hidden"
    >
      
      {/* Active Tab Screen Renderers */}
      <div className="flex-grow flex flex-col">
        {activeTab === 'home' && (
          <HomeScreen
            onPlaySong={handlePlaySong}
            onNavigateToTab={setActiveTab}
            favorites={favorites}
            recentlyPlayed={recentlyPlayed}
            tracksList={tracksList}
          />
        )}
        {activeTab === 'search' && (
          <SearchScreen
            onPlaySong={handlePlaySong}
            favorites={favorites}
            tracksList={tracksList}
            onAddTrack={handleAddTrack}
            onTriggerDownload={handleTriggerDownload}
            downloadedIds={downloadedIds}
            downloadQueue={downloadQueue}
          />
        )}
        {activeTab === 'library' && (
          <LibraryScreen
            onPlaySong={handlePlaySong}
            favorites={favorites}
            playlists={playlists}
            onCreatePlaylist={handleCreatePlaylist}
            onAddSongToPlaylist={handleAddSongToPlaylist}
            onRemoveSongFromPlaylist={handleRemoveSongFromPlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onToggleFavorite={handleToggleFavorite}
            downloadedIds={downloadedIds}
            onRemoveDownload={handleRemoveDownload}
            tracksList={tracksList}
            onAddTrack={handleAddTrack}
            playedHistory={playedHistory}
            onClearHistory={() => setPlayedHistory([])}
            onRemoveHistoryItem={(songId) => setPlayedHistory(prev => prev.filter(h => h.songId !== songId))}
          />
        )}
        {activeTab === 'downloads' && (
          <DownloadsScreen
            onPlaySong={handlePlaySong}
            downloadedIds={downloadedIds}
            downloadQueue={downloadQueue}
            onTogglePauseDownload={handleTogglePauseDownload}
            onRemoveDownload={handleRemoveDownload}
            onCancelDownload={handleCancelDownload}
            downloadSource={downloadSource}
            onUpdateDownloadSource={setDownloadSource}
            tracksList={tracksList}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            preferences={preferences}
            onUpdatePreferences={handleUpdatePreferences}
            playbackState={playbackState}
            onUpdatePlaybackState={handleUpdatePlaybackState}
            onClearCache={handleClearCache}
            downloadSource={downloadSource}
            onUpdateDownloadSource={setDownloadSource}
          />
        )}
      </div>

      {/* Floating mini-player controller (Shows when a song is loaded and full player is closed) */}
      {!isFullPlayerOpen && currentSongId && (
        <MiniPlayer
          currentSong={currentSong}
          isPlaying={isPlaying}
          progressSec={progressSec}
          durationSec={durationSec}
          isFavorite={favorites.includes(currentSong.id)}
          onTogglePlay={handleTogglePlay}
          onToggleFavorite={() => handleToggleFavorite(currentSong.id)}
          onOpenFullPlayer={() => setIsFullPlayerOpen(true)}
        />
      )}

      {/* Full screen Immersive "Now Playing" HUD view screen overlay */}
      {isFullPlayerOpen && currentSong && (
        <NowPlayingScreen
          currentSong={currentSong}
          isPlaying={isPlaying}
          progressSec={progressSec}
          durationSec={durationSec}
          isFavorite={favorites.includes(currentSong.id)}
          onTogglePlay={handleTogglePlay}
          onToggleFavorite={() => handleToggleFavorite(currentSong.id)}
          onPrev={handlePrevTrack}
          onNext={handleNextTrack}
          isShuffle={isShuffle}
          onToggleShuffle={handleToggleShuffle}
          isRepeat={isRepeat}
          onToggleRepeat={handleToggleRepeat}
          playbackSpeed={playbackSpeed}
          onUpdateSpeed={setPlaybackSpeed}
          volume={volume}
          onUpdateVolume={setVolume}
          onSeek={handleSeek}
          onClose={() => setIsFullPlayerOpen(false)}
          onTriggerDownload={handleTriggerDownload}
          downloadStatus={downloadQueue.find(dl => dl.songId === currentSong.id)}
          queue={currentQueue}
          onPlaySong={handlePlaySong}
        />
      )}

      {/* Hidden native HTML5 audio controller node */}
      <audio
        ref={audioRef}
        className="hidden"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setProgressSec(audioRef.current.currentTime);
          }
        }}
        onEnded={handleTrackEnded}
      />

      {/* Bottom Nav bar container */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        downloadQueueCount={downloadQueue.length}
      />

    </div>
  );
}
