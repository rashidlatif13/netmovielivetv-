
import React, { useState, useEffect, useRef } from 'react';

interface AdOverlayProps {
  country: string;
  onComplete: (tokens: number) => void;
}

const COMMERCIAL_ASSETS: Record<string, string[]> = {
  'Pakistan': [
    'https://www.w3schools.com/html/mov_bbb.mp4',
    'https://www.w3schools.com/html/movie.mp4'
  ],
  'India': [
    'https://www.w3schools.com/html/movie.mp4',
    'https://www.w3schools.com/html/mov_bbb.mp4'
  ],
  'Global': [
    'https://www.w3schools.com/html/mov_bbb.mp4',
    'https://www.w3schools.com/html/movie.mp4'
  ]
};

const AdOverlay: React.FC<AdOverlayProps> = ({ country, onComplete }) => {
  const [adStep, setAdStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const playlist = COMMERCIAL_ASSETS[country] || COMMERCIAL_ASSETS['Global'];
  const currentVideo = playlist[adStep - 1];

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [adStep]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const p = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const handleAdEnded = () => {
    if (adStep === 1) {
      setAdStep(2);
      setProgress(0);
    } else {
      onComplete(5); // 5 tokens for 2 ads
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center animate-in fade-in duration-700 overflow-hidden">
      {/* High-Quality Video Commercial */}
      <video 
        ref={videoRef}
        src={currentVideo}
        className="w-full h-full object-cover brightness-[0.75] transition-opacity duration-1000"
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAdEnded}
        playsInline
      />

      {/* Ad Progress Indicator */}
      <div className="absolute top-0 left-0 w-full h-2 bg-zinc-900 z-[215]">
        <div 
          className="h-full bg-red-600 transition-all duration-100 ease-linear shadow-[0_0_20px_#dc2626]" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Visual Metadata Overlay */}
      <div className="absolute top-14 left-0 w-full flex flex-col items-center pointer-events-none z-[220]">
        <div className="bg-red-600 text-white text-[10px] px-8 py-3 rounded-full font-black uppercase tracking-[0.4em] shadow-2xl border border-white/20 mb-5 animate-pulse">
          Commercial Break {adStep}/2
        </div>
        <div className="bg-black/70 px-6 py-2.5 rounded-full border border-white/10 backdrop-blur-xl">
           <p className="text-[11px] font-black text-zinc-100 uppercase tracking-widest flex items-center gap-3">
             <i className="fas fa-coins text-yellow-500"></i> Reward: +5 Net Tokens
           </p>
        </div>
      </div>

      <div className="absolute bottom-14 right-14 z-[220]">
         <div className="px-10 py-6 bg-black/80 border border-white/10 rounded-[2.5rem] backdrop-blur-2xl flex items-center gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="w-16 h-16 bg-red-600 rounded-3xl flex items-center justify-center shadow-lg transform rotate-3">
              <i className="fas fa-play-circle text-white text-2xl"></i>
            </div>
            <div className="text-left">
              <h4 className="text-[14px] font-black uppercase text-white tracking-[0.15em] leading-none mb-2">Regional Sponsor</h4>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">{country} Market Targeted</p>
            </div>
         </div>
      </div>
      
      {/* Full screen interaction blocker */}
      <div className="absolute inset-0 bg-transparent z-[210] cursor-wait"></div>
    </div>
  );
};

export default AdOverlay;
