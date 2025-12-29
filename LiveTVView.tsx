
import React, { useState, useMemo, useEffect } from 'react';
import { Channel, Banner, UnlockedContent } from '../types';

interface LiveTVViewProps {
  onChannelSelect: (channel: Channel, list: Channel[]) => void;
  searchQuery: string;
  allChannels: Channel[];
  type: 'TV' | 'Movie' | 'Game';
  hiddenCountries: string[];
  unlockedContent: UnlockedContent;
}

const LiveTVView: React.FC<LiveTVViewProps> = ({ 
  onChannelSelect, 
  searchQuery, 
  allChannels, 
  type, 
  hiddenCountries,
  unlockedContent
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [bannerIndex, setBannerIndex] = useState(0);

  const countries = ['All', ...['Pakistan', 'India', 'USA', 'UK'].filter(c => !hiddenCountries.includes(c))];
  const movieCategories = ['All', 'Bollywood', 'Hollywood', 'Punjabi'];
  const gameCategories = ['All', 'Action', 'Famous Games', 'Sports'];

  const filterOptions = type === 'TV' ? countries : type === 'Movie' ? movieCategories : gameCategories;

  const banners: Banner[] = useMemo(() => [
    { id: 'b1', title: 'World Cup 2024', subtitle: 'Watch Live Streaming Now', imageUrl: 'https://picsum.photos/seed/wc/800/400' },
    { id: 'b2', title: 'Premium Cinema', subtitle: 'Latest Hollywood Blockbusters', imageUrl: 'https://picsum.photos/seed/mov/800/400' },
    { id: 'b3', title: 'Pro Gaming', subtitle: 'Join the Ultimate Action', imageUrl: 'https://picsum.photos/seed/gam/800/400' },
  ], []);

  useEffect(() => {
    const timer = setInterval(() => setBannerIndex(prev => (prev + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const filteredChannels = useMemo(() => {
    let list = allChannels;
    if (activeFilter !== 'All') {
      if (type === 'TV') list = list.filter(c => c.country === activeFilter);
      else list = list.filter(c => c.category === activeFilter);
    }
    if (searchQuery) {
      list = list.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return list;
  }, [allChannels, activeFilter, searchQuery, type]);

  // Rename Rows to rows and use explicit record typing to ensure stability across build environments
  const rows = useMemo<Record<string, Channel[]>>(() => {
    const groups: Record<string, Channel[]> = {};
    filteredChannels.forEach(c => {
      if (!groups[c.category]) groups[c.category] = [];
      groups[c.category].push(c);
    });
    return groups;
  }, [filteredChannels]);

  return (
    <div className="animate-in fade-in duration-500 pb-10">
      <div className="sticky top-0 bg-[#050505]/95 backdrop-blur-md z-40 py-3 px-4 border-b border-zinc-900/40 flex gap-2.5 overflow-x-auto no-scrollbar">
        {filterOptions.map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${activeFilter === cat ? 'bg-red-600 border-red-600 text-white shadow-lg' : 'bg-zinc-900 border-zinc-800 text-zinc-600'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4">
        <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden shadow-2xl group border border-white/5">
          <img src={banners[bannerIndex].imageUrl} alt="Banner" className="w-full h-full object-cover brightness-[0.4]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
          <div className="absolute bottom-4 left-6">
            <h2 className="text-xl font-black italic text-white uppercase drop-shadow-lg tracking-tight">{banners[bannerIndex].title}</h2>
          </div>
        </div>
      </div>

      <div className="py-6 space-y-8">
        {/* Fix for mapping over 'unknown' type by using Object.keys and accessing the typed rows object */}
        {Object.keys(rows).map((cat) => {
          const list = rows[cat];
          return (
            <section key={cat} className="animate-in slide-in-from-right duration-500">
              <div className="px-4 mb-3 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">{cat} {type}s</h3>
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
                {list.map(item => {
                  const isPremium = item.isPremium;
                  const isUnlocked = unlockedContent[item.id] && unlockedContent[item.id] > Date.now();
                  return (
                    <div 
                      key={item.id} 
                      onClick={() => onChannelSelect(item, list)}
                      className="shrink-0 w-28 xs:w-32 aspect-[2/3] bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-red-600/40 transition-all group relative active:scale-95 shadow-xl"
                    >
                      <img src={item.imageUrl} className="w-full h-full object-cover brightness-[0.7]" alt={item.name} />
                      
                      {/* Status Icons */}
                      {isPremium && (
                        <div className="absolute top-2 right-2">
                           {isUnlocked ? (
                             <div className="w-6 h-6 rounded-full bg-green-600 flex items-center justify-center border border-white/20 shadow-[0_0_10px_rgba(22,163,74,0.5)]">
                               <i className="fas fa-check text-[10px] text-white"></i>
                             </div>
                           ) : (
                             <div className="w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border border-white/10 shadow-lg">
                               <i className="fas fa-lock text-[10px] text-red-600"></i>
                             </div>
                           )}
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity"></div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5">
                        <p className="text-[9px] font-black text-white uppercase truncate drop-shadow-lg">{item.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                           {isPremium && <span className="text-[6px] font-black text-red-600 uppercase tracking-widest">4K PRO</span>}
                           <span className="text-[6px] font-black text-zinc-500 uppercase tracking-widest">{item.category}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default LiveTVView;
