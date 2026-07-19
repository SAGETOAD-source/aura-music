/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;       // e.g. "3:45"
  durationSec: number;    // e.g. 225
  coverUrl: string;
  audioUrl: string;
  lyrics?: string[];
  genre: string;
  bitrate?: string;       // e.g. "320 kbps"
  sizeLow?: string;       // e.g. "2.4 MB"
  sizeMed?: string;       // e.g. "5.1 MB"
  sizeHigh?: string;      // e.g. "8.8 MB"
  isLocal?: boolean;      // Loaded from local Android device storage
  source?: string;        // YouTube, Aura CDN, or local filesystem
}

export interface SmartRule {
  id: string;
  field: 'genre' | 'artist' | 'recentlyPlayed' | 'favorites';
  operator: 'equals' | 'contains' | 'withinDays' | 'isTrue';
  value: string;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  coverUrl: string;
  songIds: string[];
  isPinned?: boolean;
  createdBy?: string;
  isSmart?: boolean;
  rules?: SmartRule[];
}

export interface Download {
  songId: string;
  progress: number;       // 0 to 100
  status: 'queued' | 'downloading' | 'completed' | 'paused' | 'failed';
  size: string;
  quality: 'low' | 'medium' | 'high';
}

export interface PlaybackState {
  currentSongId: string | null;
  isPlaying: boolean;
  progressSec: number;
  volume: number;
  isShuffle: boolean;
  isRepeat: 'none' | 'all' | 'one';
  speed: number;
  queue: string[];
  activeIndex: number;
  isMuted: boolean;
  crossfade: number;      // in seconds (0 to 10)
  bassBoost: number;      // 0 to 100
  virtualizer: number;    // 0 to 100
  equalizerPreset: string; // "flat" | "bass_boost" | "vocals" | "electronic" | "classical" | "custom"
  equalizerGains: number[]; // 5 frequency bands
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  accentColor: string;    // CSS or Tailwind color name
  audioQuality: 'low' | 'medium' | 'high' | 'ultra';
  cacheSizeLimit: string; // e.g. "2 GB" | "5 GB" | "10 GB" | "Unlimited"
  autoDownloadArtwork: boolean;
  language: string;
  gaplessPlayback: boolean;
  volumeNormalize: boolean;
}
