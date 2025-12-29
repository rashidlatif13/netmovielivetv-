
import React from 'react';
import { TabType } from '../types';

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hiddenTabs?: {
    live?: boolean;
    movies?: boolean;
    gaming?: boolean;
  };
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, hiddenTabs }) => {
  const navItems: { id: TabType; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'fa-home' },
    { id: 'live', label: 'Live TV', icon: 'fa-tv' },
    { id: 'movies', label: 'Movies', icon: 'fa-film' },
    { id: 'gaming', label: 'Gaming', icon: 'fa-gamepad' },
  ];

  const visibleItems = navItems.filter(item => {
    if (item.id === 'live' && hiddenTabs?.live) return false;
    if (item.id === 'movies' && hiddenTabs?.movies) return false;
    if (item.id === 'gaming' && hiddenTabs?.gaming) return false;
    return true;
  });

  return (
    <nav className="fixed bottom-0 left-0 w-full h-14 bg-black border-t border-zinc-900 flex justify-around items-center z-50">
      {visibleItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`flex flex-col items-center gap-0.5 transition-all flex-1 ${
            activeTab === item.id ? 'text-red-600' : 'text-zinc-600'
          }`}
        >
          <i className={`fas ${item.icon} text-lg`}></i>
          <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;
