
import React, { useState } from 'react';

interface HeaderProps {
  tokens: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCountry?: string | null;
  onOpenFavorites: () => void;
  onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ tokens, searchQuery, setSearchQuery, selectedCountry, onOpenFavorites, onOpenSettings }) => {
  const [isListening, setIsListening] = useState(false);

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search not supported.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e: any) => setSearchQuery(e.results[0][0].transcript);
    recognition.start();
  };

  return (
    <header className="fixed top-0 left-0 w-full h-14 bg-black/95 backdrop-blur-xl border-b border-zinc-900/50 flex items-center justify-between px-4 z-[60] shadow-2xl">
      <div className="shrink-0 flex items-center">
        <div className="flex flex-row items-center gap-1.5 whitespace-nowrap overflow-visible">
          <span className="text-red-600 font-black text-[15px] italic tracking-tighter uppercase shrink-0">Net Movie</span>
          <span className="text-white font-black text-[15px] uppercase tracking-tighter shrink-0">Live TV</span>
        </div>
      </div>

      <div className="flex-1 max-w-[130px] md:max-w-xs mx-3 flex items-center bg-zinc-900/80 rounded-full px-4 py-1.5 border border-zinc-800 transition-all focus-within:border-red-600/50 shadow-inner">
        <i className="fas fa-search text-zinc-600 text-[10px] mr-2"></i>
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..."
          className="bg-transparent border-none outline-none text-[11px] w-full text-white placeholder:text-zinc-700 font-bold"
        />
        <button onClick={startVoiceSearch} className={`ml-1 transition-colors ${isListening ? 'text-red-600 animate-pulse' : 'text-zinc-600 hover:text-white'}`}>
          <i className="fas fa-microphone text-[10px]"></i>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="bg-zinc-800/80 px-2.5 py-1 rounded-full flex items-center gap-2 border border-zinc-700 shadow-xl">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 shadow-[0_0_10px_#eab308] animate-pulse"></div>
          <span className="text-[10px] font-black text-zinc-200">{tokens}</span>
        </div>

        <button 
          onClick={onOpenSettings}
          className="text-zinc-500 hover:text-white transition-colors active:rotate-90 duration-500"
        >
          <i className="fas fa-cog text-[12px]"></i>
        </button>
      </div>
    </header>
  );
};

export default Header;
