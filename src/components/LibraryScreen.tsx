/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Heart,
  Music,
  FolderOpen,
  ArrowLeft,
  Settings,
  MoreVertical,
  Download,
  Trash2,
  CheckCircle,
  Plus,
  Compass,
  ArrowRight,
  Disc,
  Users,
  Grid,
  Edit2,
  FolderPlus,
  Play,
  Share2,
  ListMusic,
  Maximize2,
  X,
  FileImage,
  Globe,
  Shield,
  HardDrive,
  Folder,
  History,
  Calendar,
  Search
} from 'lucide-react';
import { Song, Playlist, SmartRule } from '../types';
import { TRACKS } from '../data/musicData';
import { useAndroidPermissions } from '../hooks/useAndroidPermissions';

interface LibraryScreenProps {
  onPlaySong: (songId: string) => void;
  favorites: string[];
  playlists: Playlist[];
  onCreatePlaylist: (
    name: string,
    description: string,
    isPublic: boolean,
    coverUrl?: string,
    isSmart?: boolean,
    rules?: SmartRule[]
  ) => void;
  onAddSongToPlaylist: (playlistId: string, songId: string) => void;
  onRemoveSongFromPlaylist: (playlistId: string, songId: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onToggleFavorite: (songId: string) => void;
  downloadedIds: string[];
  onRemoveDownload: (songId: string) => void;
  tracksList?: Song[];
  onAddTrack?: (song: Song) => void;
  playedHistory?: { songId: string; playedAt: number }[];
  onClearHistory?: () => void;
  onRemoveHistoryItem?: (songId: string) => void;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({
  onPlaySong,
  favorites,
  playlists,
  onCreatePlaylist,
  onAddSongToPlaylist,
  onRemoveSongFromPlaylist,
  onDeletePlaylist,
  onToggleFavorite,
  downloadedIds,
  onRemoveDownload,
  tracksList = TRACKS,
  onAddTrack,
  playedHistory = [],
  onClearHistory,
  onRemoveHistoryItem,
}) => {
  // Screen subviews
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showCategory, setShowCategory] = useState<'all' | 'favorites' | 'playlists' | 'artists' | 'albums' | 'history'>('all');

  // Android Local Sync States from our permission hook
  const {
    hasPermission: hasAndroidPermission,
    isLoading: isPermissionLoading,
    permissionType,
    requestPermission,
    checkPermission
  } = useAndroidPermissions();

  const [showAndroidPermissionDialog, setShowAndroidPermissionDialog] = useState(false);
  const [isLocalFilePickerOpen, setIsLocalFilePickerOpen] = useState(false);
  const [localAutoSyncEnabled, setLocalAutoSyncEnabled] = useState<boolean>(() => {
    return localStorage.getItem('aura_android_autosync') !== 'false';
  });

  // New playlist form states
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [newPlaylistPublic, setNewPlaylistPublic] = useState(true);
  const [isSmartPlaylist, setIsSmartPlaylist] = useState(false);
  const [smartRules, setSmartRules] = useState<SmartRule[]>([
    { id: '1', field: 'genre', operator: 'equals', value: 'Electronic' }
  ]);

  const handleAddRule = () => {
    setSmartRules([
      ...smartRules,
      { id: 'rule_' + Date.now() + Math.random(), field: 'genre', operator: 'equals', value: '' }
    ]);
  };

  const handleRemoveRule = (id: string) => {
    if (smartRules.length <= 1) {
      alert("A smart playlist must have at least one filtering rule.");
      return;
    }
    setSmartRules(smartRules.filter(r => r.id !== id));
  };

  const handleUpdateRule = (id: string, updated: Partial<SmartRule>) => {
    setSmartRules(smartRules.map(r => {
      if (r.id === id) {
        const nextRule = { ...r, ...updated };
        if (updated.field) {
          if (updated.field === 'favorites') {
            nextRule.operator = 'isTrue';
            nextRule.value = 'true';
          } else if (updated.field === 'recentlyPlayed') {
            nextRule.operator = 'withinDays';
            nextRule.value = '7';
          } else {
            nextRule.operator = 'equals';
            nextRule.value = '';
          }
        }
        return nextRule;
      }
      return r;
    }));
  };

  // Selected playlist object
  const activePlaylist = playlists.find(p => p.id === selectedPlaylistId);

  // Filtered tracks for category view or detail view
  const favoriteSongs = tracksList.filter(s => favorites.includes(s.id));
  const downloadedSongs = tracksList.filter(s => downloadedIds.includes(s.id));

  // History search and filter lists
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const filteredHistory = playedHistory.filter(item => {
    if (!historySearchQuery.trim()) return true;
    const song = tracksList.find(s => s.id === item.songId);
    if (!song) return false;
    return (
      song.title.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(historySearchQuery.toLowerCase())
    );
  });

  // Handle creating a playlist
  const handleCreatePlaylistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    // Use default cover for new playlists
    const defaultCovers = [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB6atJsf3RbikYilvV9GO2FLieOIt-1xeoQQvg_EEn2n8zdOh1IxM_OA_RYsMFRtPNKntehzCO3SDCIV8QlRT_HYDqPx3qzlxfVebL_jdFXag8BBS9DibqruZ99wDL4dYm_rEnd2tGqI4ElseqWlZvXJZDs6mr5R5Rn2EXBZ_yroqWooEXPkzoyIW-MhuXDIUV2jY1OOPKPyu5XG3OtloZ4cXDtkgPSJCbbazfsxhPlyPW4_Mr0fUqk",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCcU8qofWjCpPK-73m0KH97tM0JLcsXYw93xBv9rM4DCRH4okXewLAXVCPo7LyhFZ0b7HoBEY7Ja-8UyQTz1iVBOtL35H_rEJPLtlS9gq48Q5MEMWQAfOixYt_pjaTdYQisl1MrRfwnyB64qKI4iJ2CI4c26NYk67eHtjyG6z_pfLeGgHuYbYkajVaR4-y_R-MFS_0qNdMKngycpYTmzbZhEjom87hIAMRXEsgZrVD7OArH-8qq9Vy_"
    ];
    const randomCover = defaultCovers[Math.floor(Math.random() * defaultCovers.length)];

    onCreatePlaylist(
      newPlaylistName,
      newPlaylistDesc,
      newPlaylistPublic,
      randomCover,
      isSmartPlaylist,
      isSmartPlaylist ? smartRules : undefined
    );
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setIsSmartPlaylist(false);
    setSmartRules([{ id: '1', field: 'genre', operator: 'equals', value: 'Electronic' }]);
    setIsCreateModalOpen(false);
  };

  // Switch to category View
  const selectCategory = (cat: 'favorites' | 'playlists' | 'artists' | 'albums') => {
    if (cat === 'favorites') {
      setShowCategory('favorites');
    } else if (cat === 'playlists') {
      setShowCategory('playlists');
    } else {
      setShowCategory(cat);
    }
  };

  return (
    <div className="flex-grow flex flex-col gap-6 animate-fade-in relative min-h-full">
      
      {/* 1. PLAYLIST DETAIL SCREEN VIEW (MATCHES IMAGE 8) */}
      {selectedPlaylistId && activePlaylist && (
        <div className="flex-1 flex flex-col animate-fade-in z-10 px-5 pb-24">
          <header className="py-4 flex justify-between items-center -mx-5 px-5 top-0 sticky bg-[#080808]/90 backdrop-blur-xl z-20 border-b border-white/5">
            <button
              onClick={() => setSelectedPlaylistId(null)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-widest font-mono text-orange-400 font-bold">
              Playlist Details
            </span>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to delete this playlist?")) {
                  onDeletePlaylist(activePlaylist.id);
                  setSelectedPlaylistId(null);
                }
              }}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-red-500/10 text-red-400"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          </header>

          {/* Immersive Blurred Banner Cover Background */}
          <div className="absolute top-0 left-0 w-full h-[320px] -z-10 overflow-hidden pointer-events-none">
            <div
              className="absolute -inset-[30%] bg-cover bg-center blur-[50px] opacity-35 saturate-150 scale-105"
              style={{ backgroundImage: `url(${activePlaylist.coverUrl})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#080808]/60 to-[#080808]" />
          </div>

          {/* Playlist Info */}
          <div className="flex flex-col items-center text-center mt-6 mb-6">
            <div className="w-52 h-52 rounded-[20px] overflow-hidden shadow-2xl mb-5 ring-1 ring-white/10 relative group">
              <img
                src={activePlaylist.coverUrl}
                alt={activePlaylist.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-1.5 tracking-tight">
              {activePlaylist.name}
            </h2>
            {activePlaylist.isSmart && (
              <span className="text-[9px] bg-orange-400/10 border border-orange-400/20 text-orange-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-widest mb-3.5 flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-orange-400 animate-pulse" />
                Smart Auto-Updating
              </span>
            )}
            <p className="text-xs text-gray-400 max-w-[280px] mb-2 leading-relaxed">
              {activePlaylist.description || "No description provided."}
            </p>
            {activePlaylist.isSmart && activePlaylist.rules && (
              <div className="w-full max-w-xs bg-white/5 border border-white/5 rounded-2xl p-3.5 text-left mt-1 mb-3 flex flex-col gap-1.5">
                <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Smart Filters:</span>
                <div className="flex flex-col gap-1.5">
                  {activePlaylist.rules.map((rule, idx) => (
                    <div key={idx} className="text-[10px] text-gray-300 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-orange-400" />
                      <span className="capitalize">{rule.field === 'recentlyPlayed' ? 'recently played' : rule.field}:</span>
                      <span className="font-mono text-orange-300 bg-black/40 px-1.5 py-0.5 rounded border border-white/5">
                        {rule.operator === 'equals' ? 'equals' : rule.operator === 'withinDays' ? 'within' : rule.operator} "{rule.value}"
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[10px] font-mono uppercase tracking-widest text-orange-400 font-bold">
              {activePlaylist.createdBy || "You"} • {activePlaylist.songIds.length} tracks
            </p>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-between py-3 border-b border-white/5 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-400">Playlist Actions:</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => {
                  if (activePlaylist.songIds.length > 0) {
                    onPlaySong(activePlaylist.songIds[0]);
                  }
                }}
                className="w-12 h-12 rounded-full bg-orange-400 text-black flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <Play className="w-5 h-5 fill-current translate-x-[1px]" />
              </button>
            </div>
          </div>

          {/* Tracks List */}
          <div className="flex flex-col gap-2">
            {activePlaylist.songIds.length > 0 ? (
              tracksList.filter(s => activePlaylist.songIds.includes(s.id)).map((song, idx) => (
                <div
                  key={song.id}
                  onClick={() => onPlaySong(song.id)}
                  className="flex items-center h-[60px] bg-[#0F0F0F] border border-white/5 hover:bg-[#1A1A1A] rounded-xl px-2 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center flex-1 gap-3 overflow-hidden">
                    {/* Index or Thumbnail */}
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5">
                      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col overflow-hidden pr-2">
                      <span className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors">
                        {song.title}
                      </span>
                      <span className="text-[10px] text-gray-400 truncate mt-[2px]">
                        {song.artist}
                      </span>
                    </div>
                  </div>
                  {/* Action items */}
                  <div className="flex items-center gap-1.5 shrink-0 pl-3">
                    {!activePlaylist.isSmart && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSongFromPlaylist(activePlaylist.id, song.id);
                        }}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-[#cfc2d6]/50 hover:text-red-400 active:scale-90 transition-all"
                        title="Remove from Playlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white/[0.01] border border-dashed border-white/5 rounded-2xl p-5">
                <Music className="w-8 h-8 mx-auto text-[#988d9f]/40 mb-3" />
                <p className="text-xs font-bold text-[#e5e1e4] mb-1">Playlist is empty</p>
                <p className="text-[10px] text-[#cfc2d6]/50 max-w-[200px] mx-auto mb-4">
                  Add tracks to this playlist by exploring the Search tab.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. FAVORITES ONLY CATEGORY VIEW */}
      {showCategory === 'favorites' && (
        <div className="flex-1 flex flex-col animate-fade-in z-10 px-5 pb-24">
          <header className="py-4 flex justify-between items-center -mx-5 px-5 top-0 sticky bg-[#080808]/90 backdrop-blur-xl z-20 border-b border-white/5">
            <button
              onClick={() => setShowCategory('all')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-widest font-mono text-orange-400 font-bold">
              My Favorites
            </span>
            <div className="w-10" />
          </header>

          <div className="flex items-center gap-3.5 bg-gradient-to-r from-orange-500/10 to-[#0F0F0F] p-5 rounded-2xl border border-white/5 mt-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-orange-400 text-black flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Liked Songs</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{favoriteSongs.length} Tracks synchronized</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {favoriteSongs.length > 0 ? (
              favoriteSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => onPlaySong(song.id)}
                  className="flex items-center h-[56px] bg-[#0F0F0F] border border-white/5 hover:bg-[#1A1A1A] rounded-xl px-2 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center flex-1 gap-3 overflow-hidden">
                    <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex flex-col overflow-hidden pr-2">
                      <span className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400">
                        {song.title}
                      </span>
                      <span className="text-[10px] text-gray-400 truncate mt-[2px]">
                        {song.artist}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(song.id);
                    }}
                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 text-orange-400"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Heart className="w-8 h-8 mx-auto text-[#988d9f]/40 mb-3" />
                <p className="text-xs font-bold text-[#e5e1e4] mb-1">No favorites yet</p>
                <p className="text-[10px] text-[#cfc2d6]/50 max-w-[200px] mx-auto">
                  Click the heart icon on any song inside the Now Playing drawer.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. PLAYLISTS ONLY CATEGORY VIEW */}
      {showCategory === 'playlists' && (
        <div className="flex-1 flex flex-col animate-fade-in z-10 px-5 pb-24">
          <header className="py-4 flex justify-between items-center -mx-5 px-5 top-0 sticky bg-[#080808]/90 backdrop-blur-xl z-20 border-b border-white/5">
            <button
              onClick={() => setShowCategory('all')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-widest font-mono text-orange-400 font-bold">
              My Playlists
            </span>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <Plus className="w-5 h-5" />
            </button>
          </header>

          {/* Create action card */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full relative overflow-hidden rounded-xl p-5 group active:scale-[0.98] transition-all duration-300 mt-4 mb-6 border border-white/5"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/15 to-[#0F0F0F] opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-black">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-white tracking-wide">
                Create New Playlist
              </span>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-4">
            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => {
                  setSelectedPlaylistId(playlist.id);
                }}
                className="bg-[#0F0F0F] border border-white/5 rounded-2xl p-3 flex flex-col gap-3 group cursor-pointer hover:bg-[#1A1A1A] transition-colors relative"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden relative shadow-md">
                  <img src={playlist.coverUrl} alt={playlist.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400">
                    {playlist.name}
                  </h4>
                  <div className="text-[10px] text-gray-400 mt-1.5 flex items-center justify-between">
                    <span>{playlist.songIds.length} Tracks</span>
                    {playlist.isSmart && (
                      <span className="text-[8px] bg-orange-400/20 text-orange-300 border border-orange-400/30 px-1.5 py-[1px] rounded font-mono font-bold uppercase tracking-wider scale-[0.85] origin-right">
                        Smart
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. OTHER SIMPLE CATEGORY VIEWS (ARTISTS / ALBUMS) */}
      {(showCategory === 'artists' || showCategory === 'albums') && (
        <div className="flex-1 flex flex-col animate-fade-in z-10 px-5 pb-24">
          <header className="py-4 flex justify-between items-center -mx-5 px-5 top-0 sticky bg-[#080808]/90 backdrop-blur-xl z-20 border-b border-white/5">
            <button
              onClick={() => setShowCategory('all')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-widest font-mono text-orange-400 font-bold">
              {showCategory === 'artists' ? 'My Artists' : 'My Albums'}
            </span>
            <div className="w-10" />
          </header>

          <div className="flex flex-col items-center justify-center text-center py-20 bg-[#0F0F0F] border border-white/5 rounded-2xl p-5 mt-4">
            {showCategory === 'artists' ? (
              <Users className="w-10 h-10 text-orange-400/30 mb-4" />
            ) : (
              <Disc className="w-10 h-10 text-orange-400/30 mb-4" />
            )}
            <p className="text-sm font-bold text-white mb-1">
              Offline Cache Only
            </p>
            <p className="text-xs text-gray-400 max-w-[220px]">
              Offline Artists and Saved Albums are automatically indexed while download quality streams are finalized.
            </p>
          </div>
        </div>
      )}

      {/* 4b. WATCH / LISTEN HISTORY CATEGORY VIEW */}
      {showCategory === 'history' && (
        <div className="flex-1 flex flex-col animate-fade-in z-10 px-5 pb-24">
          <header className="py-4 flex justify-between items-center -mx-5 px-5 top-0 sticky bg-[#080808]/90 backdrop-blur-xl z-20 border-b border-white/5">
            <button
              onClick={() => setShowCategory('all')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-widest font-mono text-orange-400 font-bold">
              Watch History
            </span>
            {playedHistory.length > 0 ? (
              <button
                onClick={() => {
                  if (window.confirm("Clear entire playback history? This cannot be undone.")) {
                    onClearHistory?.();
                  }
                }}
                className="text-[10px] uppercase tracking-wider font-bold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-full transition-all active:scale-95"
              >
                Clear All
              </button>
            ) : (
              <div className="w-10" />
            )}
          </header>

          {/* Search Bar for History */}
          {playedHistory.length > 0 && (
            <div className="relative mt-4 mb-5">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search history..."
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                className="w-full bg-[#0F0F0F] text-white placeholder-gray-500 text-xs py-3 pl-10 pr-4 rounded-xl border border-white/5 focus:outline-none focus:border-orange-400/50 transition-colors font-sans"
              />
              {historySearchQuery && (
                <button
                  onClick={() => setHistorySearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Render played tracks */}
          <div className="flex flex-col gap-2.5 mt-2">
            {filteredHistory.length > 0 ? (
              filteredHistory.map((item, idx) => {
                const song = tracksList.find(s => s.id === item.songId);
                if (!song) return null;

                // Format timestamp beautifully (YouTube/Modern style)
                const formatTime = (ts: number) => {
                  const diff = Date.now() - ts;
                  const secs = Math.floor(diff / 1000);
                  if (secs < 60) return 'Just now';
                  const mins = Math.floor(secs / 60);
                  if (mins < 60) return `${mins}m ago`;
                  const hrs = Math.floor(mins / 60);
                  if (hrs < 24) return `${hrs}h ago`;
                  const days = Math.floor(hrs / 24);
                  if (days === 1) return 'Yesterday';
                  return `${days} days ago`;
                };

                return (
                  <div
                    key={`${item.songId}_${item.playedAt}_${idx}`}
                    onClick={() => onPlaySong(item.songId)}
                    className="flex items-center h-[65px] bg-[#0F0F0F] border border-white/5 hover:bg-[#1A1A1A] rounded-xl px-2.5 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center flex-1 gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5 relative">
                        <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col overflow-hidden pr-2">
                        <span className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors">
                          {song.title}
                        </span>
                        <span className="text-[10px] text-gray-400 truncate mt-[2px] flex items-center gap-1.5">
                          <span>{song.artist}</span>
                          <span className="inline-block w-1 h-1 rounded-full bg-gray-600" />
                          <span className="text-orange-400/80 font-mono text-[9px] font-medium flex items-center gap-0.5">
                            <Calendar className="w-2.5 h-2.5" />
                            {formatTime(item.playedAt)}
                          </span>
                        </span>
                      </div>
                    </div>
                    
                    {/* Trash Button to delete single watch item */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveHistoryItem?.(item.songId);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-[#cfc2d6]/50 hover:text-red-400 active:scale-90 transition-all shrink-0 ml-1.5"
                      title="Remove from history"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-16 bg-[#0F0F0F]/30 border border-dashed border-white/5 rounded-2xl p-6">
                <History className="w-9 h-9 mx-auto text-gray-600 mb-3" />
                <p className="text-xs font-bold text-gray-200 mb-1">
                  {playedHistory.length === 0 ? 'Your watch history is clear' : 'No matching tracks found'}
                </p>
                <p className="text-[10px] text-gray-400 max-w-[200px] mx-auto leading-relaxed">
                  {playedHistory.length === 0 
                    ? 'Songs you listen to will be recorded in your history, similar to YouTube.'
                    : 'Try checking your spelling or search terms.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. MAIN LIBRARY ALL SCREEN (DEFAULT STATE) */}
      {showCategory === 'all' && !selectedPlaylistId && (
        <div className="flex-1 flex flex-col gap-6 px-5 pb-28">
          {/* Header App Bar */}
          <header className="sticky top-0 z-20 -mx-5 px-5 py-4 backdrop-blur-xl bg-[#080808]/80 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 rounded-full overflow-hidden border border-white/10 flex items-center justify-center">
                <img
                  className="w-full h-full object-cover"
                  alt="Profile"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBX4dnYLOUazbbB-boyvhIz9R_PS99SjhejBqVmlmKdvV29axKNVDXwiYDNEVTuK_jsDgn46e764Pu8Nx1kPZC_pdOHzTR3Uf-66bTvjRsByoHIwPmaILJIZTOboPtNo2p9jDI6BwqCKg3NNd_w63nss6GxpYrT6dT03nN_4G5ZaMCn34snU95ZJ0llGXFjWRgwhQc47b4Djh34bDYObs57-MMnEOEX3iHKZvr8jaOhvvMaCIo6Kc_g"
                />
              </button>
            </div>
            <h1 className="font-headline text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 tracking-tighter">
              Aura
            </h1>
            <div className="w-10 h-10" /> {/* Spacer */}
          </header>

          <section>
            <h2 className="text-2xl font-extrabold text-white mb-1 tracking-tight">Your Library</h2>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-mono font-bold">Explore Your Collection</p>
          </section>

          {/* Categories Bento Grid (Tap goes to detail lists) */}
          <section className="grid grid-cols-2 gap-4">
            {/* Favorites Category */}
            <button
              onClick={() => selectCategory('favorites')}
              className="relative overflow-hidden rounded-2xl p-4 flex flex-col justify-between aspect-[4/3] group active:scale-[0.98] transition-all text-left border border-white/5"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-purple-500/5 to-[#0F0F0F]/40 backdrop-blur-xl rounded-2xl z-0" />
              <Heart className="w-5 h-5 text-pink-400 z-10 mb-auto fill-current" />
              <div className="z-10">
                <h3 className="text-sm font-extrabold text-white mb-0.5">Favorites</h3>
                <p className="text-[10px] text-gray-400 font-mono">{favorites.length} Tracks</p>
              </div>
            </button>

            {/* Playlists Category */}
            <button
              onClick={() => selectCategory('playlists')}
              className="relative overflow-hidden rounded-2xl p-4 flex flex-col justify-between aspect-[4/3] group active:scale-[0.98] transition-all text-left border border-white/5"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-[#0F0F0F]/40 backdrop-blur-xl rounded-2xl z-0" />
              <ListMusic className="w-5 h-5 text-orange-400 z-10 mb-auto" />
              <div className="z-10">
                <h3 className="text-sm font-extrabold text-white mb-0.5">Playlists</h3>
                <p className="text-[10px] text-gray-400 font-mono">{playlists.length} Mixes</p>
              </div>
            </button>

            {/* Artists */}
            <button
              onClick={() => selectCategory('artists')}
              className="relative overflow-hidden rounded-2xl p-4 flex flex-col justify-between aspect-[4/3] group active:scale-[0.98] transition-all text-left border border-white/5 bg-[#0F0F0F] hover:bg-[#1A1A1A]"
            >
              <Users className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors mb-auto" />
              <div>
                <h3 className="text-sm font-extrabold text-white mb-0.5">Artists</h3>
                <p className="text-[10px] text-gray-400 font-mono">58 Following</p>
              </div>
            </button>

            {/* Albums */}
            <button
              onClick={() => selectCategory('albums')}
              className="relative overflow-hidden rounded-2xl p-4 flex flex-col justify-between aspect-[4/3] group active:scale-[0.98] transition-all text-left border border-white/5 bg-[#0F0F0F] hover:bg-[#1A1A1A]"
            >
              <Disc className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors mb-auto" />
              <div>
                <h3 className="text-sm font-extrabold text-white mb-0.5">Albums</h3>
                <p className="text-[10px] text-gray-400 font-mono">104 Saved</p>
              </div>
            </button>
          </section>

          {/* Watch & Listen History Wide Banner Card */}
          <section className="flex flex-col gap-3">
            <button
              onClick={() => setShowCategory('history')}
              className="relative overflow-hidden rounded-2xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all text-left border border-white/5 bg-gradient-to-br from-orange-500/10 via-[#0F0F0F] to-[#0F0F0F] hover:via-[#1A1A1A] hover:to-[#1A1A1A]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-400/10 flex items-center justify-center text-orange-400 shrink-0">
                  <History className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Watch & Listen History</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    View, search, or clear your previously listened tracks.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0 pl-3">
                <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-400/10 px-2.5 py-0.5 rounded-full">
                  {playedHistory.length} Songs
                </span>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          </section>

          {/* Pinned Playlists View */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-widest font-mono text-gray-400 font-bold mb-1">Pinned</h3>
            {playlists.filter(p => p.id === 'late_night_vibes').map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => setSelectedPlaylistId(playlist.id)}
                className="bg-[#0F0F0F] rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden group cursor-pointer transition-all border border-white/5 hover:bg-[#1A1A1A]"
              >
                {/* 2x2 grid artwork */}
                <div className="w-16 h-16 rounded-lg overflow-hidden grid grid-cols-2 grid-rows-2 gap-[2px] shrink-0 bg-[#1A1A1A]">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAEvUml3ayvHEYFmefSG0Ts-4BJwZrV5qQoPpfwj3pEt8WtLIRjSBSNw1tV_FycokTFUCcU9Pudh6bprgoFICxysd9Cqan9S1oRY1ClV6iwFldSCqtCcVlujpL9Or7TXyKx5TK0o-rOYldpIpx6PE4cPVVtQnFcAeP08vhrfchLp6cOEtlJmnFLnDNmhWyI0hMpOPX_KWdCKbQlaM8Vz80xN7hLoTR-EVbDn2O-svwUiepiX_s8fB8C" className="w-full h-full object-cover" />
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBB0vpvLEHizJZcFxyKCmJG0PIc-UnnVixgqHg57Oo6CR2jO4Y5LJW7h8_z_4ZbOa3WC9xAndGn2blwMHMygo7zu-QKuD_2sLnc5Xlx2gYSv4_43z1wVq7wT4_Kg4-eSqYmRIdS0YPEDTURNn_ceI93z-1O6L_zyl35m_glN3ofcR5c5BQOZr8sM5T6CB3YyS2gBXXaXhWpcVwlVE44vGl1w3mu5WBJ1wmJv4I--N9iJh5opSNnobLx" className="w-full h-full object-cover" />
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUICCHdkbNgfV_4HAAjGefPMJsTMODq2oDPHaRVgbjhMnEEmXErql0V4icC7RU0Tlb3oJQ_o5hbqnySHNjvfp148BSeu7A8dS2li0AgqXNYiHTjo7ZI_kmEES6i7Xw00HGc3W8opBnu4IwGRqALxIPJhIu-8C4ixlx1-DYsJ3GQ378yTYcvGTSWBA3Woqn_iXT3sDtu_vIxUMDt8b41IyrlpFAvh6Vhmldt2IYBmrd_0KYiNLWehVa" className="w-full h-full object-cover" />
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_kjbaIY_TEjL1oi1dv93yPb3W9MQ5Qmn10X3GJnXPPGRVHmdDngbvWREhW7PTRljZVJvagjjOlH3laDp5V_m7_GHtVvKwKX1V_uEynNwfn-Ck6165NSKej-z8lwXKLxCq6qUIAAdaqivfzuUeke7eHDhaJGAGpelg470gi_PU5cRvmU5ZPpS0dNhtL1E6pKMuayrE0Xwwse4vNcqGoExk6Ns1fJy5CssJu1xRaIbCDHBNM9Z6_zE7" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-orange-400 truncate group-hover:text-white transition-all">
                    {playlist.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 mt-1 font-mono">{playlist.songIds.length} Tracks Pinned</p>
                </div>
              </div>
            ))}
          </section>

          {/* Android Local Storage Synchronization (Requested Android Integration) */}
          <section className="flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5 tracking-tight text-white">
                Android Device Storage Sync
                <Shield className={`w-4 h-4 ${hasAndroidPermission ? 'text-green-400' : 'text-orange-400'}`} />
              </h3>
            </div>

            <div className="bg-gradient-to-br from-[#0F0F0F] to-[#080808] border border-white/5 rounded-2xl p-4 flex flex-col gap-4">
              {!hasAndroidPermission ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-orange-400/10 flex items-center justify-center text-orange-400 shrink-0">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Permissions Required</h4>
                      <p className="text-[10px] text-gray-400/75 leading-relaxed mt-0.5">
                        Allow Aura to scan your Android storage partition to play local `.mp3` tracks.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowAndroidPermissionDialog(true)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-black text-xs font-bold py-2.5 rounded-xl transition-all active:scale-[0.98]"
                  >
                    Grant Media Permissions
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                      </span>
                      <span className="text-[10px] font-mono text-green-400 font-bold uppercase tracking-wider">
                        Connected to Android MediaStore
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-gray-500">/sdcard/Music</span>
                  </div>

                  {/* Sync Settings */}
                  <div className="flex items-center justify-between bg-black/35 p-2 rounded-xl border border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-white">Auto-Scan Directory</span>
                      <span className="text-[8px] text-gray-500 font-mono">Polls device every 15m</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !localAutoSyncEnabled;
                        setLocalAutoSyncEnabled(next);
                        localStorage.setItem('aura_android_autosync', String(next));
                      }}
                      className={`w-7 h-4 rounded-full p-[1px] transition-colors duration-200 outline-none ${
                        localAutoSyncEnabled ? 'bg-green-500' : 'bg-gray-700'
                      }`}
                    >
                      <div
                        className={`bg-white w-3 h-3 rounded-full shadow transform duration-200 ${
                          localAutoSyncEnabled ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      onClick={() => setIsLocalFilePickerOpen(true)}
                      className="bg-white/5 hover:bg-white/10 text-white text-[11px] font-bold py-2 rounded-xl border border-white/5 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Folder className="w-3.5 h-3.5 text-orange-400" />
                      Import Track
                    </button>
                    <button
                      onClick={() => {
                        alert("Scanning '/storage/emulated/0/Music' partition... Found 2 local audio recordings. Sync successful!");
                        if (onAddTrack) {
                          // Import Summer vibe
                          onAddTrack({
                            id: 'local_rec_1',
                            title: 'Summer Backyard Jam session.mp3',
                            artist: 'Mic Record - 08/25',
                            album: 'Device Audio Records',
                            duration: '2:15',
                            durationSec: 135,
                            coverUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDpTd_RGDIB3B_siDnuS7n2gCjfDieC_v-uLl-3I2xjMny_wKItwqkSY7N1ff6gdzHSZm_zkGeNeyEpwkhekl3k8DjCE9xl4S96C2nedyUAX45TjorjyMheiOjDbO_NRmZjyTi-YOwojtgvAf8SQPCvT42jac5Ni8fN5FNv1T4gNY1FsH3sGH4QY5KzXEgrCuf7nyC0WfL5GDOi8YXIZClbjD2l3wn4JXDtLPtADygYItNvsnXj7Nbi',
                            audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
                            genre: 'Local Storage',
                            isLocal: true,
                            sizeHigh: '4.5 MB',
                            source: '/storage/emulated/0/Music'
                          });
                          onAddTrack({
                            id: 'local_rec_2',
                            title: 'Punjab Live Bootleg Concert.mp3',
                            artist: 'SDCard Imports',
                            album: 'Live Music Archives',
                            duration: '4:52',
                            durationSec: 292,
                            coverUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzJs6g7qkUDlE519vw1Fiy5nDJPj4Sl08Myfy3YLC94hMrdL9Rht1REko3-Bk6GaIBJ_BvvW7ScHOPqHkXHoKt3gFqWygLDeI9l2UuL-T3TpkBxmyGDni_zt1e4H1_dhePok_Sa1vVGni8AL7Q1QP3h4PsoJAOuShwjkYVuOfNQ_q6Gc3U-VAGrOpURre3d6f638FaNBoRdUReM6ZaW8En1fp8rpgGnsX_DgdFWdzAbTjlOeX8ZjxW',
                            audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
                            genre: 'Local Storage',
                            isLocal: true,
                            sizeHigh: '11.8 MB',
                            source: '/storage/emulated/0/Music'
                          });
                        }
                      }}
                      className="bg-white/5 hover:bg-white/10 text-white text-[11px] font-bold py-2 rounded-xl border border-white/5 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <HardDrive className="w-3.5 h-3.5 text-orange-400" />
                      Scan Directory
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Downloaded Storage Panel Indicator */}
          <section className="flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5 tracking-tight text-white">
                Downloaded
                <CheckCircle className="w-4 h-4 text-orange-400 fill-current" />
              </h3>
            </div>

            {/* Storage indicator box */}
            <div className="backdrop-blur-xl bg-[#0F0F0F] border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-gray-400">Storage Allocated</span>
                <span className="text-white font-bold">2.4 GB / 10 GB</span>
              </div>
              <div className="h-2 w-full bg-[#1A1A1A] rounded-full overflow-hidden flex">
                <div className="h-full bg-orange-400 w-1/4 rounded-full shadow-[0_0_8px_rgba(251,146,60,0.5)]" />
              </div>
              <p className="text-[9px] text-gray-500">
                Aura is securely caching downloaded tracks in sandboxed storage.
              </p>
            </div>

            {/* Downloaded Tracks list */}
            <div className="flex flex-col gap-2">
              {downloadedSongs.length > 0 ? (
                downloadedSongs.slice(0, 3).map((song) => (
                  <div
                    key={song.id}
                    onClick={() => onPlaySong(song.id)}
                    className="flex items-center gap-3.5 p-2 rounded-xl bg-[#0F0F0F] border border-white/5 hover:bg-[#1A1A1A] transition-colors group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5 shadow-md">
                      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400 transition-colors">
                        {song.title}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate mt-[2px]">
                        {song.artist}
                      </p>
                    </div>
                    <div className="w-8 h-8 flex items-center justify-center text-orange-400 shrink-0">
                      <CheckCircle className="w-4.5 h-4.5 fill-current" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveDownload(song.id);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-white/5 transition-all shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-gray-500">
                  No downloaded tracks yet. Choose tracks and hit download!
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 6. CREATE PLAYLIST MODAL DIALOG (MATCHES IMAGE 9) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Modal Backdrop */}
          <div
            onClick={() => setIsCreateModalOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-md transition-opacity"
          />

          {/* Modal Container (Scrollable to prevent overflow with many rules) */}
          <div className="bg-[#0F0F0F] border border-white/10 w-full max-w-sm rounded-2xl z-10 relative flex flex-col shadow-2xl overflow-y-auto max-h-[85vh] animate-scale-up">
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-white/5 bg-[#1A1A1A]">
              <h2 className="text-sm font-extrabold text-white">Create New Playlist</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-white transition-colors focus:outline-none rounded-full p-1.5 hover:bg-white/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Content */}
            <form onSubmit={handleCreatePlaylistSubmit} className="p-5 flex flex-col gap-5">
              {/* Image Picker placeholder */}
              <div className="flex justify-center mb-1">
                <div className="relative w-24 h-24 rounded-xl bg-[#1A1A1A] border-2 border-dashed border-white/5 flex flex-col items-center justify-center gap-1 hover:border-orange-400 cursor-pointer transition-colors group">
                  <FileImage className="w-6 h-6 text-gray-400 group-hover:text-orange-400 transition-colors" />
                  <span className="text-[10px] text-gray-400 font-medium group-hover:text-orange-400">Add Photo</span>
                </div>
              </div>

              {/* Playlist Name Input */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="p-name" className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">
                  Playlist Name
                </label>
                <input
                  id="p-name"
                  type="text"
                  required
                  placeholder="Enter playlist title..."
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-gray-200 placeholder-gray-500 border border-white/5 rounded-xl py-2 px-3 focus:outline-none focus:border-orange-400 text-xs font-semibold"
                />
              </div>

              {/* Description Input */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="p-desc" className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">
                  Description
                </label>
                <textarea
                  id="p-desc"
                  rows={2}
                  placeholder="Optional details..."
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-gray-200 placeholder-gray-500 border border-white/5 rounded-xl py-2 px-3 focus:outline-none focus:border-orange-400 text-xs resize-none"
                />
              </div>

              {/* Public Toggle (Simulated toggle switch matching mockup) */}
              <div className="flex items-center justify-between bg-[#0F0F0F] p-3 rounded-xl border border-white/5">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4.5 h-4.5 text-gray-400" />
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-white">Public Playlist</span>
                    <span className="text-[9px] text-gray-500">Visible to everyone</span>
                  </div>
                </div>
                {/* Switch widget */}
                <button
                  type="button"
                  onClick={() => setNewPlaylistPublic(!newPlaylistPublic)}
                  className={`w-9 h-5 rounded-full p-[2px] transition-colors duration-200 outline-none ${
                    newPlaylistPublic ? 'bg-orange-400' : 'bg-gray-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow transform duration-200 ${
                      newPlaylistPublic ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Smart Playlist Toggle */}
              <div className="flex items-center justify-between bg-[#0F0F0F] p-3 rounded-xl border border-white/5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-orange-400">⚡</span>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-white">Smart Playlist (Android)</span>
                    <span className="text-[9px] text-gray-500">Auto-update with background criteria rules</span>
                  </div>
                </div>
                {/* Switch widget */}
                <button
                  type="button"
                  onClick={() => setIsSmartPlaylist(!isSmartPlaylist)}
                  className={`w-9 h-5 rounded-full p-[2px] transition-colors duration-200 outline-none ${
                    isSmartPlaylist ? 'bg-orange-400' : 'bg-gray-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow transform duration-200 ${
                      isSmartPlaylist ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Dynamic Rules Builder Panel */}
              {isSmartPlaylist && (
                <div className="bg-[#0A0A0A] p-3 rounded-xl border border-white/5 flex flex-col gap-3">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">Configure Rules</span>
                    <button
                      type="button"
                      onClick={handleAddRule}
                      className="text-[9px] font-bold text-orange-400 hover:text-white flex items-center gap-1 bg-white/5 px-2 py-1 rounded"
                    >
                      <Plus className="w-3 h-3" /> Add Rule
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {smartRules.map((rule) => (
                      <div key={rule.id} className="flex flex-col gap-2 bg-[#141414] p-2.5 rounded-lg border border-white/5 relative">
                        <button
                          type="button"
                          onClick={() => handleRemoveRule(rule.id)}
                          className="absolute right-1.5 top-1.5 w-5 h-5 rounded-full hover:bg-white/5 text-gray-500 hover:text-red-400 flex items-center justify-center transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>

                        {/* Select field */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[8px] text-gray-500 font-mono font-bold uppercase">Field</span>
                          <select
                            value={rule.field}
                            onChange={(e) => handleUpdateRule(rule.id, { field: e.target.value as any })}
                            className="bg-[#0F0F0F] text-gray-200 border border-white/5 rounded px-2 py-1 text-[11px] focus:outline-none focus:border-orange-400"
                          >
                            <option value="genre">Genre</option>
                            <option value="artist">Artist</option>
                            <option value="recentlyPlayed">Recently Played</option>
                            <option value="favorites">Favorites</option>
                          </select>
                        </div>

                        {/* Select operator */}
                        {rule.field !== 'favorites' && rule.field !== 'recentlyPlayed' && (
                          <div className="flex flex-col gap-1">
                            <span className="text-[8px] text-gray-500 font-mono font-bold uppercase">Condition</span>
                            <select
                              value={rule.operator}
                              onChange={(e) => handleUpdateRule(rule.id, { operator: e.target.value as any })}
                              className="bg-[#0F0F0F] text-gray-200 border border-white/5 rounded px-2 py-1 text-[11px] focus:outline-none focus:border-orange-400"
                            >
                              <option value="equals">Equals</option>
                              <option value="contains">Contains</option>
                            </select>
                          </div>
                        )}

                        {/* Select value */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[8px] text-gray-500 font-mono font-bold uppercase">Value Target</span>
                          {rule.field === 'favorites' ? (
                            <select
                              value={rule.value}
                              onChange={(e) => handleUpdateRule(rule.id, { value: e.target.value })}
                              className="bg-[#0F0F0F] text-gray-200 border border-white/5 rounded px-2 py-1 text-[11px] focus:outline-none"
                            >
                              <option value="true">Is Favorited</option>
                              <option value="false">Is Not Favorited</option>
                            </select>
                          ) : rule.field === 'recentlyPlayed' ? (
                            <div className="flex items-center gap-1.5 bg-[#0F0F0F] border border-white/5 rounded px-2 py-1">
                              <input
                                type="number"
                                min="1"
                                max="365"
                                value={rule.value}
                                onChange={(e) => handleUpdateRule(rule.id, { value: e.target.value })}
                                className="w-12 bg-transparent text-gray-200 focus:outline-none text-[11px]"
                              />
                              <span className="text-[10px] text-gray-400">days limit</span>
                            </div>
                          ) : (
                            <input
                              type="text"
                              required
                              placeholder={rule.field === 'genre' ? 'e.g., Electronic, Lofi' : 'e.g., Queen, Aura'}
                              value={rule.value}
                              onChange={(e) => handleUpdateRule(rule.id, { value: e.target.value })}
                              className="bg-[#0F0F0F] text-gray-200 border border-white/5 rounded px-2 py-1 text-[11px] focus:outline-none focus:border-orange-400 font-semibold"
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit / Actions Footer */}
              <div className="flex justify-end gap-3 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-orange-400 hover:bg-orange-400/10 rounded-full transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-orange-400 text-black rounded-full hover:bg-orange-500 active:scale-95 transition-all shadow-[0_0_15px_rgba(251,146,60,0.3)]"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. ANDROID SYSTEM PERMISSION REQUEST DIALOG */}
      {showAndroidPermissionDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1C1B1F] text-[#E6E1E5] w-full max-w-[320px] rounded-[28px] p-6 flex flex-col gap-4 shadow-2xl border border-white/10 animate-scale-up">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#4F378B]/10 flex items-center justify-center text-[#D0BCFF]">
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
              <h3 className="text-base font-bold text-white tracking-normal leading-snug">
                Allow Aura to access audio files?
              </h3>
              <p className="text-xs text-[#CAC4D0] leading-relaxed">
                Aura requires the modern Android storage accessibility permission ({permissionType}) to scan, list, cache, and play your device's local `.mp3` and `.flac` files offline.
              </p>
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <button
                onClick={() => {
                  setShowAndroidPermissionDialog(false);
                  localStorage.setItem('aura_android_storage_permission', 'false');
                  localStorage.setItem('aura_android_permission_status', 'denied');
                }}
                className="px-4 py-2 text-xs font-bold text-[#E6E1E5] hover:bg-white/5 rounded-full transition-colors"
              >
                Don't Allow
              </button>
              <button
                onClick={async () => {
                  const success = await requestPermission();
                  setShowAndroidPermissionDialog(false);
                  if (success) {
                    alert(`Permission ${permissionType} granted successfully! Aura can now index and play your device's local audio collection.`);
                  }
                }}
                disabled={isPermissionLoading}
                className="px-5 py-2 text-xs font-bold bg-[#E8DEF8] text-[#381E72] rounded-full hover:bg-[#D0BCFF] active:scale-95 transition-all shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                {isPermissionLoading ? 'Granting...' : 'Allow'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. SIMULATED ANDROID LOCAL FILE PICKER MODAL */}
      {isLocalFilePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121212] border border-white/10 w-full max-w-sm rounded-2xl z-10 relative flex flex-col shadow-2xl overflow-y-auto max-h-[80vh] animate-scale-up">
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-white/5 bg-[#1A1A1A]">
              <div className="flex items-center gap-2">
                <Folder className="w-4.5 h-4.5 text-orange-400" />
                <h2 className="text-sm font-extrabold text-white">Select Local Audio File</h2>
              </div>
              <button
                onClick={() => setIsLocalFilePickerOpen(false)}
                className="text-gray-400 hover:text-white transition-colors focus:outline-none rounded-full p-1.5 hover:bg-white/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* List of mock files */}
            <div className="p-4 flex flex-col gap-2">
              <div className="px-2 py-1 text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold border-b border-white/5 mb-1.5">
                Directory: /storage/emulated/0/Music
              </div>

              {[
                { name: 'chill_acoustic_guitar_loop.mp3', artist: 'Local Recorder', size: '4.2 MB', duration: '3:15' },
                { name: 'whatsapp_voice_note_042.mp3', artist: 'Voice Recorder', size: '1.8 MB', duration: '1:45' },
                { name: 'diljit_dosanjh_concert_live.mp3', artist: 'Live Bootleg', size: '14.5 MB', duration: '5:42' },
                { name: 'retro_synthesizer_riff_raw.mp3', artist: 'Local Synth Output', size: '6.8 MB', duration: '4:12' },
                { name: 'beat_making_idea_2026.mp3', artist: 'FL Studio Mobile', size: '5.2 MB', duration: '2:50' },
              ].map((file, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const MP3_STREAMS = [
                      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
                      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
                    ];
                    if (onAddTrack) {
                      onAddTrack({
                        id: `local_picker_${Date.now()}_${idx}`,
                        title: file.name,
                        artist: file.artist,
                        album: 'SDCard Device Import',
                        duration: file.duration,
                        durationSec: 180, // approximation
                        coverUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDONLH2-uU4XynxqB11VgbX38G5wxsJOtqeT_AYXXFY_ZeqXLYFXU3lUEE8vQajzZA4hoj-9a6Z7789OH_EcUIidUGjL1t7xFAMr8nAASvK_QOzeA6LsGORO_dZUU55tFWbwuOXX7WTbqZW2zlp0x8EA1Pfm5i7WuX8NyPqjI6Wbz3ZQNUkVqp4QpqpDlNlCqcqRA_IbZNXpAW4ksUbY7EsobGnHINkpD4VjBp8yXiXprYME8PCcXfw',
                        audioUrl: MP3_STREAMS[idx % MP3_STREAMS.length],
                        genre: 'Local Storage',
                        isLocal: true,
                        sizeHigh: file.size,
                        source: '/storage/emulated/0/Music'
                      });
                      onPlaySong(`local_picker_${Date.now()}_${idx}`);
                    }
                    setIsLocalFilePickerOpen(false);
                    alert(`Successfully imported "${file.name}" to Library!`);
                  }}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-orange-400/10 text-left transition-colors border border-white/5 group"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Music className="w-4 h-4 text-gray-400 group-hover:text-orange-400 shrink-0" />
                    <div className="flex flex-col overflow-hidden pr-2">
                      <span className="text-xs font-bold text-gray-200 truncate group-hover:text-orange-400">
                        {file.name}
                      </span>
                      <span className="text-[10px] text-gray-400 mt-0.5 truncate">
                        {file.artist} • {file.size}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-gray-400 shrink-0">
                    {file.duration}
                  </span>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 bg-white/5 border-t border-white/5 flex justify-end">
              <button
                onClick={() => setIsLocalFilePickerOpen(false)}
                className="px-4 py-2 text-xs font-bold bg-[#1A1A1A] text-gray-200 rounded-full hover:bg-white/5 border border-white/5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
