/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sliders,
  Palette,
  Volume2,
  Trash2,
  Database,
  ShieldCheck,
  Globe,
  Settings,
  Info,
  Sun,
  Moon,
  Smartphone
} from 'lucide-react';
import { UserPreferences, PlaybackState } from '../types';

interface SettingsScreenProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
  playbackState: PlaybackState;
  onUpdatePlaybackState: (state: Partial<PlaybackState>) => void;
  onClearCache: () => void;
  downloadSource: string;
  onUpdateDownloadSource: (source: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferences,
  onUpdatePreferences,
  playbackState,
  onUpdatePlaybackState,
  onClearCache,
  downloadSource,
  onUpdateDownloadSource,
}) => {
  // Theme changes helper
  const handleThemeChange = (theme: 'dark' | 'light' | 'system') => {
    onUpdatePreferences({ theme });
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System choice
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  const accentColors = [
    { name: 'Amber Glow', value: 'amber', hex: '#fb923c' },
    { name: 'Sunset Red', value: 'orange', hex: '#f97316' },
    { name: 'Muted Gray', value: 'gray', hex: '#9ca3af' },
    { name: 'Fidelity White', value: 'white', hex: '#ffffff' }
  ];

  const equalizerPresets = [
    { id: 'flat', label: 'Flat', gains: [0, 0, 0, 0, 0] },
    { id: 'bass_boost', label: 'Bass Boost', gains: [8, 5, 2, 0, 0] },
    { id: 'vocals', label: 'Vocal Enhancer', gains: [-2, 1, 6, 4, 1] },
    { id: 'electronic', label: 'Electronic Wave', gains: [4, 2, -1, 3, 5] },
    { id: 'classical', label: 'Classical Concert', gains: [2, 1, 0, 1, 4] }
  ];

  const handleEqualizerChange = (presetId: string, gains: number[]) => {
    onUpdatePlaybackState({
      equalizerPreset: presetId,
      equalizerGains: gains
    });
  };

  const handleSliderGainChange = (bandIdx: number, val: number) => {
    const newGains = [...playbackState.equalizerGains];
    newGains[bandIdx] = val;
    onUpdatePlaybackState({
      equalizerPreset: 'custom',
      equalizerGains: newGains
    });
  };

  return (
    <div className="flex-grow flex flex-col gap-6 animate-fade-in px-5 pb-28">
      {/* Header bar */}
      <header className="sticky top-0 z-20 -mx-5 px-5 py-4 backdrop-blur-xl bg-[#080808]/80 border-b border-white/5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-400" />
          <h2 className="text-xl font-extrabold text-white tracking-tight">Settings</h2>
        </div>
      </header>

      <div className="flex flex-col gap-6">
        
        {/* 1. Theme Selection */}
        <section className="flex flex-col gap-3">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Moon className="w-4 h-4 text-orange-400" /> Theme Style
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'dark' as const, label: 'Dark', icon: Moon },
              { id: 'light' as const, label: 'Light', icon: Sun },
              { id: 'system' as const, label: 'System', icon: Smartphone }
            ].map((t) => {
              const Icon = t.icon;
              const isSelected = preferences.theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleThemeChange(t.id)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border transition-all text-xs font-semibold ${
                    isSelected
                      ? 'bg-orange-400 border-orange-400 text-black shadow-md scale-[1.02]'
                      : 'bg-[#0F0F0F] border-white/5 text-gray-400 hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Accent Color Selection */}
        <section className="flex flex-col gap-3">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-orange-400" /> Accent Theme Color
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {accentColors.map((color) => {
              const isSelected = preferences.accentColor === color.value;
              return (
                <button
                  key={color.value}
                  onClick={() => onUpdatePreferences({ accentColor: color.value })}
                  className={`flex flex-col items-center p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-[#1A1A1A] border-orange-400 scale-[1.02]'
                      : 'bg-[#0F0F0F] border-white/5 hover:bg-[#1A1A1A]'
                  }`}
                >
                  <div
                    className="w-5 h-5 rounded-full mb-1"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="text-[10px] font-semibold text-gray-400">{color.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Audio Streaming Quality */}
        <section className="flex flex-col gap-3 bg-[#0F0F0F] p-4 rounded-2xl border border-white/5">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-orange-400" /> Audio Quality Streams
          </h3>
          <div className="flex flex-col gap-2 mt-1">
            {[
              { id: 'low' as const, label: 'Low (Adaptive)', desc: '96 kbps, mobile data saver' },
              { id: 'medium' as const, label: 'Medium', desc: '160 kbps, standard balanced' },
              { id: 'high' as const, label: 'High (HQ)', desc: '320 kbps, premium high fidelity' },
              { id: 'ultra' as const, label: 'Ultra (FLAC)', desc: 'Hi-Res Lossless 24-bit streams' }
            ].map((q) => {
              const isSelected = preferences.audioQuality === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => onUpdatePreferences({ audioQuality: q.id })}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all border ${
                    isSelected
                      ? 'bg-orange-400/5 border-orange-400/20 text-orange-400'
                      : 'bg-transparent border-transparent hover:bg-white/5 text-gray-400'
                  }`}
                >
                  <div className="text-left">
                    <p className="text-xs font-bold">{q.label}</p>
                    <p className="text-[10px] text-gray-400/50 mt-0.5">{q.desc}</p>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-orange-400' : 'border-gray-400/30'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-orange-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Interactive 5-Band Equalizer (Room/Audio features simulation) */}
        <section className="flex flex-col gap-3 bg-[#0F0F0F] p-4 rounded-2xl border border-white/5">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-orange-400" /> Graphic Equalizer Preset
          </h3>

          {/* Quick presets choices */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {equalizerPresets.map((p) => {
              const isSelected = playbackState.equalizerPreset === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleEqualizerChange(p.id, p.gains)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-orange-400 text-black shadow-md'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* 5-Band graphic sliders */}
          <div className="flex justify-between items-center h-32 px-4 py-2 mt-2 bg-[#080808]/40 rounded-xl">
            {['60Hz', '230Hz', '910Hz', '4kHz', '14kHz'].map((freq, idx) => {
              const gain = playbackState.equalizerGains[idx] || 0;
              return (
                <div key={freq} className="flex flex-col items-center gap-2 h-full justify-between">
                  <span className="text-[8px] font-mono text-gray-400/40">{gain > 0 ? `+${gain}` : gain}</span>
                  {/* Slider Container */}
                  <div className="relative w-2 flex-1 flex items-center justify-center">
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={gain}
                      onChange={(e) => handleSliderGainChange(idx, parseInt(e.target.value))}
                      className="accent-orange-400 h-full h-24 select-none"
                      style={{ writingMode: 'bt-lr', WebkitAppearance: 'slider-vertical' }}
                    />
                  </div>
                  <span className="text-[9px] font-semibold text-gray-400/60">{freq}</span>
                </div>
              );
            })}
          </div>

          {/* Bass Boost and Virtualizer effects */}
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-gray-400/60">BASS BOOST</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={playbackState.bassBoost}
                  onChange={(e) => onUpdatePlaybackState({ bassBoost: parseInt(e.target.value) })}
                  className="accent-orange-400 w-full"
                />
                <span className="font-mono text-[10px] w-6 text-right text-white">{playbackState.bassBoost}%</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-gray-400/60">VIRTUALIZER</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={playbackState.virtualizer}
                  onChange={(e) => onUpdatePlaybackState({ virtualizer: parseInt(e.target.value) })}
                  className="accent-orange-400 w-full"
                />
                <span className="font-mono text-[10px] w-6 text-right text-white">{playbackState.virtualizer}%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Android-Only Download Source Settings */}
        <section className="flex flex-col gap-3 bg-[#0F0F0F] p-4 rounded-2xl border border-white/5">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-orange-400" /> Android Download Source
          </h3>
          <p className="text-[10px] text-gray-400/50 -mt-1 leading-relaxed">
            Select the source used to retrieve and synchronize high fidelity offline audio.
          </p>

          <div className="flex flex-col gap-2 mt-1">
            {[
              { id: 'aura_android_cdn', label: 'Aura High-Res CDN', path: 'https://cdn.aura-android.net/highres' },
              { id: 'android_media_store', label: 'Android Media Sync', path: '/storage/emulated/0/Music' },
              { id: 'google_drive_cloud', label: 'Google Drive Cloud Sync', path: 'gdrive://AuraMusicVault' },
              { id: 'internet_archive', label: 'Internet Archive Mirror', path: 'https://archive.org/pub/aura' }
            ].map((source) => {
              const isSelected = downloadSource === source.id;
              return (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => onUpdateDownloadSource(source.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                    isSelected
                      ? 'bg-orange-400/5 border-orange-400 text-white'
                      : 'bg-transparent border-transparent hover:bg-white/5 text-gray-400'
                  }`}
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="text-xs font-bold leading-none">{source.label}</span>
                    <span className="text-[9px] font-mono text-gray-500 truncate mt-1 bg-black/40 px-1.5 py-0.5 rounded">
                      {source.path}
                    </span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-orange-400' : 'border-gray-400/30'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-orange-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Storage & Clear Cache */}
        <section className="flex flex-col gap-3 bg-[#0F0F0F] p-4 rounded-2xl border border-white/5">
          <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400/60 font-bold mb-1 flex items-center gap-1.5">
            <Database className="w-4 h-4 text-red-400" /> Caching & Local Storage
          </h3>
          <div className="flex justify-between items-center py-2">
            <div>
              <p className="text-xs font-bold text-white">Aura Cache Capacity</p>
              <p className="text-[10px] text-gray-400/50 mt-0.5">Clearing downloads resets offline libraries</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to delete all offline downloaded tracks? This cannot be undone.")) {
                  onClearCache();
                }
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cache</span>
            </button>
          </div>
        </section>

        {/* 6. About, Privacy, & Version */}
        <section className="flex flex-col gap-2 bg-[#0F0F0F] p-4 rounded-2xl border border-white/5 text-gray-400/70 leading-relaxed text-xs">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2 mb-2">
            <ShieldCheck className="w-4.5 h-4.5 text-orange-400" />
            <span className="font-bold text-white uppercase tracking-wider text-[10px]">Aura Core Info</span>
          </div>
          <p>
            <b>Aura Music</b> is built with optimized offline-first presentation adapters, robust ExoPlayer Media3 audio triggers, and local-first SQLite persistence simulation.
          </p>
          <div className="flex justify-between text-[10px] font-mono text-gray-400/50 mt-3 pt-2 border-t border-white/5">
            <span>Version: 1.4.2 (Production)</span>
            <span>Made with precision</span>
          </div>
        </section>

      </div>
    </div>
  );
};
