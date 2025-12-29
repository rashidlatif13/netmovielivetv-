
import React, { useState, useEffect, useMemo } from 'react';
import { TabType, Channel, PrivacySettings, UnlockedContent } from './types';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import LiveTVView from './components/LiveTVView';
import AdOverlay from './components/AdOverlay';
import VideoPlayer from './components/VideoPlayer';
import SettingsModal from './components/SettingsModal';

const INITIAL_CHANNELS: Channel[] = [
  { id: 'pk-s1', name: 'PTV Sports HD', category: 'Sports', country: 'Pakistan', imageUrl: 'https://picsum.photos/seed/ptvs/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPremium: true },
  { id: 'pk-s2', name: 'A Sports HD', category: 'Sports', country: 'Pakistan', imageUrl: 'https://picsum.photos/seed/asports/300/450', videoUrl: 'https://www.w3schools.com/html/movie.mp4' },
  { id: 'pk-n1', name: 'Geo News', category: 'News', country: 'Pakistan', imageUrl: 'https://picsum.photos/seed/geon/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
  { id: 'in-s1', name: 'Star Sports 1', category: 'Sports', country: 'India', imageUrl: 'https://picsum.photos/seed/ss1/300/450', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPremium: true },
  { id: 'us-n1', name: 'CNN International', category: 'News', country: 'USA', imageUrl: 'https://picsum.photos/seed/cnn/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
];

const INITIAL_MOVIES: Channel[] = [
  { id: 'm1', name: 'Sultan', category: 'Bollywood', country: 'India', imageUrl: 'https://picsum.photos/seed/sult/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPremium: true },
  { id: 'm2', name: 'The Dark Knight', category: 'Hollywood', country: 'USA', imageUrl: 'https://picsum.photos/seed/tdk/300/450', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPremium: true },
  { id: 'm3', name: 'Carry on Jatta', category: 'Punjabi', country: 'Pakistan', imageUrl: 'https://picsum.photos/seed/coj/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
];

const INITIAL_GAMES: Channel[] = [
  { id: 'g1', name: 'Cyberpunk 2077', category: 'Action', country: 'Global', imageUrl: 'https://picsum.photos/seed/cp/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
  { id: 'g2', name: 'FIFA 24', category: 'Famous Games', country: 'Global', imageUrl: 'https://picsum.photos/seed/f24/300/450', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPremium: true },
  { id: 'g3', name: 'GTA VI', category: 'Famous Games', country: 'Global', imageUrl: 'https://picsum.photos/seed/gtavi/300/450', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [tokens, setTokens] = useState(() => Number(localStorage.getItem('netmovie_tokens')) || 10);
  const [showAd, setShowAd] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<Channel[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showUpdateToast, setShowUpdateToast] = useState(false);
  const [confirmUnlock, setConfirmUnlock] = useState<Channel | null>(null);
  const [unlockSuccessMsg, setUnlockSuccessMsg] = useState(false);

  const [unlockedContent, setUnlockedContent] = useState<UnlockedContent>(() => {
    const saved = localStorage.getItem('netmovie_unlocked');
    return saved ? JSON.parse(saved) : {};
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>(() => {
    const saved = localStorage.getItem('netmovie_privacy');
    const defaultSettings: PrivacySettings = { 
      pin: null, hideLive: false, hideMovies: false, hideGaming: false, hideNewMovies: false, hiddenCountries: [], hiddenChannelIds: [] 
    };
    if (!saved) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(saved) };
  });

  useEffect(() => {
    localStorage.setItem('netmovie_privacy', JSON.stringify(privacy));
    localStorage.setItem('netmovie_tokens', tokens.toString());
    localStorage.setItem('netmovie_unlocked', JSON.stringify(unlockedContent));
  }, [privacy, tokens, unlockedContent]);

  const isContentUnlocked = (id: string) => {
    const expiry = unlockedContent[id];
    if (!expiry) return false;
    if (Date.now() > expiry) {
      const newUnlocked = { ...unlockedContent };
      delete newUnlocked[id];
      setUnlockedContent(newUnlocked);
      return false;
    }
    return true;
  };

  const handleContentClick = (content: Channel, list: Channel[]) => {
    if (content.isPremium && !isContentUnlocked(content.id)) {
      setConfirmUnlock(content);
      return;
    }
    setCurrentPlaylist(list);
    setCurrentIndex(list.findIndex(c => c.id === content.id));
    setShowAd(true);
  };

  const handleConfirmUnlock = () => {
    if (confirmUnlock && tokens >= 10) {
      const id = confirmUnlock.id;
      setTokens(prev => prev - 10);
      setUnlockedContent(prev => ({
        ...prev,
        [id]: Date.now() + 24 * 60 * 60 * 1000
      }));
      setConfirmUnlock(null);
      setUnlockSuccessMsg(true);
      setTimeout(() => setUnlockSuccessMsg(false), 3000);
    }
  };

  const handleChannelChange = (index: number) => {
    if (index < 0) index = currentPlaylist.length - 1;
    if (index >= currentPlaylist.length) index = 0;
    
    const nextChannel = currentPlaylist[index];
    if (nextChannel.isPremium && !isContentUnlocked(nextChannel.id)) {
      setShowPlayer(false);
      setConfirmUnlock(nextChannel);
    } else {
      setCurrentIndex(index);
    }
  };

  const filteredLiveChannels = useMemo(() => {
    return INITIAL_CHANNELS.filter(c => !privacy.hiddenCountries.includes(c.country) && !privacy.hiddenChannelIds.includes(c.id));
  }, [privacy.hiddenCountries, privacy.hiddenChannelIds]);

  const filteredMovies = useMemo(() => {
    let list = INITIAL_MOVIES;
    if (privacy.hideNewMovies) list = list.filter(m => !m.isPremium);
    return list.filter(c => !privacy.hiddenCountries.includes(c.country) && !privacy.hiddenChannelIds.includes(c.id));
  }, [privacy.hiddenCountries, privacy.hiddenChannelIds, privacy.hideNewMovies]);

  const filteredGames = useMemo(() => {
    return INITIAL_GAMES.filter(c => !privacy.hiddenChannelIds.includes(c.id));
  }, [privacy.hiddenChannelIds]);

  const currentChannelsToDisplay = useMemo(() => {
    if (activeTab === 'live') return filteredLiveChannels;
    if (activeTab === 'movies') return filteredMovies;
    if (activeTab === 'gaming') return filteredGames;
    return [];
  }, [activeTab, filteredLiveChannels, filteredMovies, filteredGames]);

  const allRawChannels = useMemo(() => [...INITIAL_CHANNELS, ...INITIAL_MOVIES, ...INITIAL_GAMES], []);

  const simulateUpdate = () => {
    setIsSettingsOpen(false);
    setTimeout(() => setShowUpdateToast(true), 1000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col select-none overflow-hidden font-sans">
      <Header 
        tokens={tokens} 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery} 
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 pt-14 pb-14 overflow-y-auto no-scrollbar">
        {activeTab === 'home' && (
          <HomeView onStart={() => {
            if (!privacy.hideLive) setActiveTab('live');
            else if (!privacy.hideMovies) setActiveTab('movies');
            else if (!privacy.hideGaming) setActiveTab('gaming');
            else setActiveTab('home');
          }} />
        )}
        {(activeTab === 'live' || activeTab === 'movies' || activeTab === 'gaming') && (
          <LiveTVView 
            onChannelSelect={handleContentClick} 
            searchQuery={searchQuery} 
            allChannels={currentChannelsToDisplay} 
            type={activeTab === 'live' ? 'TV' : activeTab === 'movies' ? 'Movie' : activeTab === 'gaming' ? 'Game' : 'TV'}
            hiddenCountries={privacy.hiddenCountries}
            unlockedContent={unlockedContent}
          />
        )}
      </main>

      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        hiddenTabs={{
          live: privacy.hideLive,
          movies: privacy.hideMovies,
          gaming: privacy.hideGaming
        }}
      />

      {confirmUnlock && (
        <div className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-[2.5rem] p-8 text-center shadow-2xl">
              <div className="w-16 h-16 rounded-full bg-red-600/10 flex items-center justify-center border border-red-600/20 mx-auto mb-6">
                <i className="fas fa-lock text-red-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-black uppercase text-white mb-2">Unlock Premium</h3>
              <p className="text-zinc-500 text-[11px] font-bold uppercase tracking-widest mb-8 leading-relaxed">
                Use 10 Tokens to unlock <span className="text-white">{confirmUnlock.name}</span> for 24 hours?
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleConfirmUnlock}
                  disabled={tokens < 10}
                  className={`w-full py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest transition-all ${tokens >= 10 ? 'bg-red-600 text-white shadow-lg active:scale-95' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}
                >
                  {tokens >= 10 ? 'Confirm & Unlock' : 'Insufficient Tokens'}
                </button>
                <button onClick={() => setConfirmUnlock(null)} className="w-full bg-zinc-900 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest text-zinc-500 active:scale-95 transition-all">Cancel</button>
              </div>
           </div>
        </div>
      )}

      {unlockSuccessMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[500] bg-zinc-900 border border-green-600/50 p-6 rounded-[2rem] shadow-[0_0_50px_rgba(22,163,74,0.3)] animate-in slide-in-from-top duration-500 flex items-center gap-4 max-w-sm w-[90%]">
          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center shrink-0 shadow-lg">
             <i className="fas fa-check text-white"></i>
          </div>
          <div className="flex-1">
             <h4 className="text-[12px] font-black uppercase text-white">4K Content Unlocked!</h4>
             <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5">Valid for 24 hours.</p>
          </div>
          <button onClick={() => setUnlockSuccessMsg(false)} className="text-zinc-500"><i className="fas fa-times"></i></button>
        </div>
      )}

      {showUpdateToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-zinc-900 border border-red-600/50 p-6 rounded-[2rem] shadow-[0_0_50px_rgba(220,38,38,0.3)] animate-in slide-in-from-top duration-500 flex items-center gap-6 max-w-sm w-[90%]">
           <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shrink-0 shadow-lg">
             <i className="fas fa-sync-alt text-white"></i>
           </div>
           <div className="flex-1">
             <h4 className="text-[12px] font-black uppercase tracking-widest text-white">System Updated</h4>
             <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mt-1">New content has been added.</p>
           </div>
           <button onClick={() => setShowUpdateToast(false)} className="text-zinc-600 hover:text-white transition-colors">
             <i className="fas fa-times text-lg"></i>
           </button>
        </div>
      )}

      {showAd && (
        <AdOverlay 
          country={currentPlaylist[currentIndex]?.country || 'Global'}
          onComplete={(earned) => { 
            setShowAd(false); 
            setTokens(prev => prev + earned); 
            setShowPlayer(true); 
          }} 
        />
      )}
      
      {showPlayer && currentPlaylist[currentIndex] && (
        <VideoPlayer 
          channel={currentPlaylist[currentIndex]}
          playlist={currentPlaylist}
          currentIndex={currentIndex}
          onClose={() => setShowPlayer(false)}
          onChannelChange={handleChannelChange}
          isLive={activeTab === 'live'}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal 
          privacy={privacy}
          allChannels={allRawChannels}
          tokens={tokens}
          onSave={setPrivacy}
          onUpdateTrigger={simulateUpdate}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
