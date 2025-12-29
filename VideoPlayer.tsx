
import React, { useRef, useEffect, useState } from 'react';
import { Channel, VideoQuality } from '../types';

interface VideoPlayerProps {
  channel: Channel;
  playlist: Channel[];
  onClose: () => void;
  onChannelChange: (index: number) => void;
  currentIndex: number;
  isLive?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  channel, playlist, onClose, onChannelChange, currentIndex, isLive 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [showControls, setShowControls] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<'Fill' | 'Fit' | '16:9'>('16:9');
  const [quality, setQuality] = useState<VideoQuality>('1080p');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  
  const [volume, setVolume] = useState(80);
  const [brightness, setBrightness] = useState(100);
  
  const [gestureType, setGestureType] = useState<'volume' | 'brightness' | null>(null);
  const [gestureDisplayValue, setGestureDisplayValue] = useState(0);
  const touchStartY = useRef(0);
  const touchStartValue = useRef(0);

  useEffect(() => {
    let t: any;
    if (showControls && !showQualityMenu && !showPlaylist) {
      t = setTimeout(() => setShowControls(false), 4000);
    }
    return () => clearTimeout(t);
  }, [showControls, showQualityMenu, showPlaylist]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100;
    }
  }, [volume]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) videoRef.current?.pause();
    else videoRef.current?.play();
    setIsPlaying(!isPlaying);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // If a menu is open, don't trigger gestures
    if (showQualityMenu || showPlaylist) return;

    const touch = e.touches[0];
    const { clientX, clientY } = touch;
    const { width } = containerRef.current!.getBoundingClientRect();
    
    touchStartY.current = clientY;
    if (clientX < width / 2) {
      setGestureType('brightness');
      touchStartValue.current = brightness;
    } else {
      setGestureType('volume');
      touchStartValue.current = volume;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!gestureType) return;
    
    const touch = e.touches[0];
    const deltaY = touchStartY.current - touch.clientY;
    const sensitivity = 0.6; 
    let newValue = touchStartValue.current + (deltaY * sensitivity);
    
    if (gestureType === 'brightness') {
      newValue = Math.max(20, Math.min(180, newValue));
      setBrightness(newValue);
      setGestureDisplayValue(Math.round(((newValue - 20) / 160) * 100));
    } else {
      newValue = Math.max(0, Math.min(100, newValue));
      setVolume(newValue);
      setGestureDisplayValue(Math.round(newValue));
    }
  };

  const handleTouchEnd = () => {
    setGestureType(null);
  };

  const getAspectClass = () => {
    switch(aspectRatio) {
      case 'Fill': return 'w-full h-full object-cover';
      case 'Fit': return 'max-w-full max-h-full object-contain';
      default: return 'aspect-video object-contain';
    }
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden animate-in fade-in duration-300 touch-none"
      onClick={() => {
        if (showQualityMenu || showPlaylist) {
          setShowQualityMenu(false);
          setShowPlaylist(false);
        } else {
          setShowControls(!showControls);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ filter: `brightness(${brightness}%)` }}
    >
      <video 
        ref={videoRef} 
        src={channel.videoUrl} 
        className={`w-full max-h-full pointer-events-none z-0 transition-all duration-300 ${getAspectClass()}`} 
        autoPlay 
        playsInline 
      />

      {/* Gesture Feedback (Elegant Overlay) */}
      {gestureType && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[10005]">
          <div className="bg-black/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/10 flex flex-col items-center gap-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <i className={`fas ${gestureType === 'brightness' ? 'fa-sun text-yellow-500' : 'fa-volume-up text-red-600'} text-4xl`}></i>
            <div className="w-40 h-2 bg-zinc-800 rounded-full overflow-hidden relative border border-white/5">
              <div 
                className={`h-full ${gestureType === 'brightness' ? 'bg-yellow-500 shadow-[0_0_15px_#eab308]' : 'bg-red-600 shadow-[0_0_15px_#dc2626]'} transition-all duration-100`}
                style={{ width: `${gestureDisplayValue}%` }}
              ></div>
            </div>
            <span className="text-white font-black text-xs uppercase tracking-[0.2em]">{gestureDisplayValue}%</span>
          </div>
        </div>
      )}

      {/* Main UI Overlay */}
      <div className={`absolute inset-0 transition-opacity duration-500 flex flex-col justify-between pointer-events-none z-[9999] ${showControls && !gestureType ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Top Navigation Bar */}
        <div className="p-4 flex items-center justify-between pointer-events-auto bg-gradient-to-b from-black via-black/40 to-transparent">
          <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center border border-white/10 backdrop-blur-md hover:bg-red-600 transition-all">
            <i className="fas fa-arrow-left text-white text-sm"></i>
          </button>
          
          <div className="flex items-center gap-3">
             {isLive && (
               <div className="flex items-center gap-1.5 bg-red-600 px-3 py-1 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.4)] border border-white/10">
                 <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                 <span className="text-[9px] font-black uppercase tracking-widest text-white">Live</span>
               </div>
             )}
             <div className="bg-black/60 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
               <span className="text-[10px] font-black uppercase text-white tracking-widest">{channel.name}</span>
             </div>
          </div>

          <div className="flex items-center gap-2">
            {isLive && (
              <button 
                onClick={(e) => { e.stopPropagation(); setShowPlaylist(!showPlaylist); setShowQualityMenu(false); }}
                className="w-10 h-10 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all"
              >
                <i className="fas fa-layer-group text-xs"></i>
              </button>
            )}
            <div className="relative">
               <button 
                onClick={(e) => { e.stopPropagation(); setShowQualityMenu(!showQualityMenu); setShowPlaylist(false); }} 
                className="px-4 py-2 rounded-full bg-black/40 border border-white/10 text-[9px] font-black text-white uppercase flex items-center gap-2 active:scale-95 transition-all"
               >
                 <i className="fas fa-signal text-red-600"></i> {quality}
               </button>
               {showQualityMenu && (
                 <div className="absolute top-full mt-3 right-0 w-40 bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl z-[10001] pointer-events-auto animate-in slide-in-from-top-2 duration-300">
                   {['4K', '1080p', '720p', '480p'].map(q => (
                     <button 
                      key={q} 
                      onClick={(e) => { e.stopPropagation(); setQuality(q as any); setShowQualityMenu(false); }}
                      className={`w-full px-5 py-3 text-left text-[10px] font-black uppercase transition-all ${quality === q ? 'bg-red-600 text-white' : 'text-zinc-500 hover:text-white hover:bg-zinc-900'}`}
                     >
                       {q === '4K' ? '✨ 4K ULTRA' : q}
                     </button>
                   ))}
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Playback Controls (Always Centered & Elegant) */}
        <div className="flex-1 flex items-center justify-center gap-10 pointer-events-auto">
           <button onClick={(e) => { e.stopPropagation(); onChannelChange(currentIndex - 1); }} className="w-11 h-11 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-white text-xs active:scale-90 transition-all hover:bg-zinc-800">
             <i className="fas fa-backward"></i>
           </button>
           <button onClick={togglePlay} className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white text-2xl shadow-[0_0_30px_rgba(220,38,38,0.5)] active:scale-90 transition-all hover:scale-105">
             <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play ml-1'}`}></i>
           </button>
           <button onClick={(e) => { e.stopPropagation(); onChannelChange(currentIndex + 1); }} className="w-11 h-11 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-white text-xs active:scale-90 transition-all hover:bg-zinc-800">
             <i className="fas fa-forward"></i>
           </button>
        </div>

        {/* Footer: Scaling / Screen Size Overlay */}
        <div className="p-8 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-auto flex flex-col items-center gap-4">
          <div className="flex items-center bg-zinc-950/80 p-1.5 rounded-full border border-white/10 backdrop-blur-2xl shadow-2xl">
             {[
               { id: 'Fit', label: 'Fit' },
               { id: 'Fill', label: 'Full Zoom' },
               { id: '16:9', label: '16:9 Size' }
             ].map(opt => (
               <button 
                key={opt.id} 
                onClick={(e) => { e.stopPropagation(); setAspectRatio(opt.id as any); }} 
                className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${aspectRatio === opt.id ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
               >
                 {opt.label}
               </button>
             ))}
          </div>
        </div>
      </div>

      {/* Modern Side Playlist Drawer */}
      {showPlaylist && isLive && (
        <div 
          className="absolute top-0 right-0 w-80 h-full bg-black/95 backdrop-blur-3xl border-l border-zinc-800 z-[10010] animate-in slide-in-from-right duration-500 flex flex-col pointer-events-auto shadow-[-20px_0_50px_rgba(0,0,0,0.8)]" 
          onClick={e => e.stopPropagation()}
        >
          <div className="p-8 border-b border-zinc-900 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-white tracking-[0.3em]">Stream Deck</h3>
              <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Quick Switch Playlist</p>
            </div>
            <button onClick={() => setShowPlaylist(false)} className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 hover:text-white transition-all"><i className="fas fa-times"></i></button>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
            {playlist.map((item, idx) => (
              <div 
                key={item.id} 
                onClick={() => { onChannelChange(idx); setShowPlaylist(false); }}
                className={`p-4 rounded-[1.5rem] flex items-center gap-5 cursor-pointer transition-all border group ${idx === currentIndex ? 'bg-red-600 border-red-600 shadow-xl' : 'bg-zinc-900/50 border-white/5 hover:border-red-600/30 hover:bg-zinc-800'}`}
              >
                <div className="relative shrink-0">
                  <img src={item.imageUrl} className="w-14 h-14 rounded-2xl object-cover shadow-lg border border-white/5" alt={item.name} />
                  {idx === currentIndex && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-red-600 rounded-full animate-ping"></div>
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className={`text-[11px] font-black uppercase truncate ${idx === currentIndex ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>{item.name}</p>
                  <p className={`text-[8px] font-bold uppercase mt-1 tracking-widest ${idx === currentIndex ? 'text-white/60' : 'text-zinc-600 group-hover:text-zinc-400'}`}>{item.category} • {item.country}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
