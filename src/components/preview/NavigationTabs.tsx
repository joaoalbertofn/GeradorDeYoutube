'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';

export const NavigationTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Início');
  const tabs = ['Início', 'Vídeos', 'Shorts', 'Playlists', 'Comunidade'];

  return (
    <div className="flex items-center justify-between border-b border-[#272727] px-4 md:px-6 bg-[#0f0f0f] sticky top-0 z-10 overflow-x-auto no-scrollbar">
      <div className="flex items-center space-x-6">
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`py-3 text-xs md:text-sm font-semibold transition-colors relative whitespace-nowrap ${
                isActive ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span>{tab}</span>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      <div className="hidden md:flex items-center space-x-3 text-neutral-400">
        <button type="button" className="p-1.5 hover:text-white transition-colors">
          <Search className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
