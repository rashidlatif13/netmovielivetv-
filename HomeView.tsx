
import React from 'react';

interface HomeViewProps {
  onStart: () => void;
  currentChannelName?: string;
}

const HomeView: React.FC<HomeViewProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center text-center p-10 select-none bg-black overflow-hidden z-10">
      <div className="flex flex-col items-center gap-14 animate-in zoom-in fade-in duration-1000">
        
        {/* Centered Large Play Button - Premium Interaction */}
        <div 
          className="w-48 h-48 xs:w-60 xs:h-60 bg-red-600 rounded-[4.5rem] flex items-center justify-center shadow-[0_0_100px_rgba(220,38,38,0.6)] hover:scale-110 active:scale-95 transition-all cursor-pointer group" 
          onClick={onStart}
        >
           <i className="fas fa-play text-white text-6xl xs:text-8xl ml-4 group-hover:drop-shadow-[0_0_30px_rgba(255,255,255,0.7)]"></i>
        </div>

        {/* Main Branding: NET MOVIE LIVE TV - Focused and Centered */}
        <div className="flex flex-col items-center space-y-2">
          <div className="flex flex-row items-center gap-5 whitespace-nowrap">
            <h1 className="text-5xl xs:text-8xl font-black italic tracking-tighter text-red-600 drop-shadow-[0_10px_20px_rgba(0,0,0,1)] uppercase">NET MOVIE</h1>
            <h2 className="text-4xl xs:text-7xl font-black text-white tracking-tighter uppercase drop-shadow-lg">LIVE TV</h2>
          </div>
        </div>

        {/* Bottom area is strictly empty and black. No red bar allowed here. */}
      </div>
    </div>
  );
};

export default HomeView;
