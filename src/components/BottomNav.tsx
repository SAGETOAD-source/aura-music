/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Search, Library, Download } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'search' | 'library' | 'downloads' | 'settings';
  onChangeTab: (tab: 'home' | 'search' | 'library' | 'downloads' | 'settings') => void;
  downloadQueueCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, downloadQueueCount = 0 }) => {
  const tabs = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'search' as const, label: 'Search', icon: Search },
    { id: 'library' as const, label: 'Library', icon: Library },
    { id: 'downloads' as const, label: 'Downloads', icon: Download },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 pt-2 pb-safe backdrop-blur-xl bg-[#0F0F0F]/85 border-t border-white/5 shadow-2xl h-[76px]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            id={`nav-btn-${tab.id}`}
            className={`flex flex-col items-center justify-center p-2 rounded-xl min-w-[64px] transition-all duration-300 relative ${
              isActive
                ? 'text-orange-400 font-semibold scale-105'
                : 'text-gray-400 hover:text-white hover:bg-white/5 active:scale-95'
            }`}
          >
            {/* Active Indicator Top Light Bar */}
            {isActive && (
              <div className="absolute -top-2 w-8 h-[2px] bg-orange-400 rounded-full shadow-[0_0_12px_rgba(251,146,60,0.8)]" />
            )}
            <div className="relative mb-1 flex items-center justify-center">
              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
              {tab.id === 'downloads' && downloadQueueCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-orange-500 text-black text-[8px] font-black rounded-full h-3.5 min-w-3.5 px-1 flex items-center justify-center animate-pulse border border-[#0F0F0F]">
                  {downloadQueueCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-wide uppercase font-medium">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
