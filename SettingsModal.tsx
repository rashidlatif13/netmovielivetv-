
import React, { useState, useMemo } from 'react';
import { PrivacySettings, Channel } from '../types';

interface SettingsModalProps {
  privacy: PrivacySettings;
  allChannels: Channel[];
  tokens: number;
  onSave: (settings: PrivacySettings) => void;
  onUpdateTrigger: () => void;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ privacy, allChannels, tokens, onSave, onUpdateTrigger, onClose }) => {
  const [isLocked, setIsLocked] = useState(!!privacy.pin);
  const [pinInput, setPinInput] = useState('');
  const [tempPrivacy, setTempPrivacy] = useState<PrivacySettings>({ ...privacy });
  const [error, setError] = useState('');
  const [editingCountry, setEditingCountry] = useState<string | null>(null);

  const availableCountries = useMemo(() => {
    const countries = new Set<string>();
    allChannels.forEach(c => countries.add(c.country));
    return Array.from(countries).sort();
  }, [allChannels]);

  const toggleHide = (key: keyof PrivacySettings) => {
    if (typeof tempPrivacy[key] === 'boolean') {
      setTempPrivacy(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  if (isLocked) {
    return (
      <div className="fixed inset-0 z-[500] bg-black/98 backdrop-blur-2xl flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-[3rem] p-10 flex flex-col items-center text-center shadow-[0_0_100px_rgba(0,0,0,1)]">
          <div className="w-16 h-16 rounded-3xl bg-red-600/10 border border-red-600/20 flex items-center justify-center mb-6">
            <i className="fas fa-lock text-red-600 text-xl"></i>
          </div>
          <h2 className="text-xl font-black uppercase text-white tracking-widest mb-2">Admin Access</h2>
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-8">Enter your security PIN to continue</p>
          <input 
            type="password" 
            value={pinInput} 
            onChange={(e) => setPinInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && (pinInput === privacy.pin ? setIsLocked(false) : setError('Invalid PIN'))} 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-5 text-center text-white text-2xl tracking-[0.8em] mb-4 focus:border-red-600 outline-none transition-all" 
            autoFocus
          />
          {error && <p className="text-red-600 text-[10px] font-black uppercase mb-4 tracking-widest">{error}</p>}
          <button onClick={onClose} className="w-full py-4 text-zinc-600 hover:text-white font-black uppercase text-[10px] tracking-[0.2em] transition-colors">Discard Access</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[500] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-in zoom-in duration-300">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-[3.5rem] overflow-hidden flex flex-col max-h-[90vh] shadow-[0_0_80px_rgba(0,0,0,1)] border-white/5">
        <div className="p-10 border-b border-zinc-900 flex items-center justify-between sticky top-0 bg-zinc-950 z-10">
          <div>
            <h2 className="text-xl font-black uppercase text-white tracking-widest">Administrator</h2>
            <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mt-1">System & Privacy Controls</p>
          </div>
          <button onClick={editingCountry ? () => setEditingCountry(null) : onClose} className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-red-600 transition-all">
            <i className={`fas ${editingCountry ? 'fa-arrow-left' : 'fa-times'} text-sm`}></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-10 no-scrollbar">
          {!editingCountry ? (
            <>
              {/* Wallet Experience */}
              <section className="bg-gradient-to-br from-red-600/20 via-zinc-950 to-zinc-950 p-8 rounded-[2.5rem] border border-red-600/30 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 blur-[60px] rounded-full -mr-10 -mt-10"></div>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                      <i className="fas fa-coins text-yellow-500 text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-0.5">Available Balance</span>
                      <span className="text-3xl font-black text-white">{tokens} <span className="text-[10px] text-zinc-600">Credits</span></span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-black/60 rounded-2xl border border-white/5">
                  <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-loose">
                    Watch geo-targeted commercials to earn tokens. Redeem 10 tokens for 24h of 4K Pro access.
                  </p>
                </div>
              </section>

              {/* Advanced Visibility Toggles */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.25em] mb-6 px-2">Global Visibility</h3>
                {[
                  { label: 'Hide Live TV Channels', key: 'hideLive' as const, icon: 'fa-tv' },
                  { label: 'Hide Premium Movies', key: 'hideMovies' as const, icon: 'fa-film' },
                  { label: 'Hide Gaming Streams', key: 'hideGaming' as const, icon: 'fa-gamepad' },
                  { label: 'Hide New Movie Arrivals', key: 'hideNewMovies' as const, icon: 'fa-star' },
                ].map(item => (
                  <button key={item.key} onClick={() => toggleHide(item.key)} className={`w-full flex items-center justify-between p-5 rounded-[1.8rem] border transition-all duration-500 ${tempPrivacy[item.key] ? 'bg-red-600/10 border-red-600/40' : 'bg-zinc-900 border-white/5 hover:border-zinc-700'}`}>
                    <div className="flex items-center gap-4">
                      <i className={`fas ${item.icon} text-[10px] ${tempPrivacy[item.key] ? 'text-red-600' : 'text-zinc-600'}`}></i>
                      <span className={`text-[11px] font-black uppercase tracking-widest ${tempPrivacy[item.key] ? 'text-white' : 'text-zinc-500'}`}>{item.label}</span>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-all duration-500 ${tempPrivacy[item.key] ? 'bg-red-600' : 'bg-zinc-800'}`}>
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-500 ${tempPrivacy[item.key] ? 'left-6' : 'left-1'}`}></div>
                    </div>
                  </button>
                ))}
              </section>

              {/* Regional Content Locking */}
              <section className="space-y-4">
                 <h3 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.25em] mb-6 px-2">Regional Filters</h3>
                 <div className="grid grid-cols-2 gap-4">
                    {availableCountries.map(country => (
                      <button key={country} onClick={() => setEditingCountry(country)} className="flex items-center justify-between p-5 bg-zinc-900 border border-white/5 rounded-2xl hover:border-red-600/30 active:scale-[0.98] transition-all group">
                        <span className="text-[10px] font-black uppercase text-zinc-400 group-hover:text-white transition-colors">{country}</span>
                        <i className="fas fa-chevron-right text-zinc-800 text-[8px] group-hover:text-red-600 transition-colors"></i>
                      </button>
                    ))}
                 </div>
              </section>

              <button onClick={onUpdateTrigger} className="w-full bg-zinc-900 py-5 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-zinc-800 hover:bg-red-600 hover:text-white transition-all active:scale-95 shadow-2xl">
                <i className="fas fa-sync-alt mr-3"></i> Sync Data Core
              </button>
            </>
          ) : (
            <section className="space-y-4">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-red-600/10 flex items-center justify-center border border-red-600/20"><i className="fas fa-globe text-red-600 text-sm"></i></div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-widest">{editingCountry} Assets</h3>
                    <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Select channels to hide globally</p>
                  </div>
               </div>
               <div className="space-y-3">
                  {allChannels.filter(c => c.country === editingCountry).map(channel => {
                    const isHidden = tempPrivacy.hiddenChannelIds.includes(channel.id);
                    return (
                      <div key={channel.id} onClick={() => setTempPrivacy(prev => ({ ...prev, hiddenChannelIds: isHidden ? prev.hiddenChannelIds.filter(id => id !== channel.id) : [...prev.hiddenChannelIds, channel.id] }))} className={`flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${isHidden ? 'bg-red-600/5 border-red-600/20 opacity-40' : 'bg-zinc-900 border-white/5 hover:bg-zinc-800'}`}>
                         <span className={`text-[11px] font-black uppercase truncate ${isHidden ? 'text-zinc-600' : 'text-zinc-300'}`}>{channel.name}</span>
                         <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isHidden ? 'bg-red-600 border-red-600 shadow-[0_0_10px_rgba(220,38,38,0.3)]' : 'border-zinc-800'}`}>
                            {isHidden && <i className="fas fa-check text-[10px] text-white"></i>}
                         </div>
                      </div>
                    );
                  })}
               </div>
            </section>
          )}
        </div>

        <div className="p-10 bg-zinc-950 border-t border-zinc-900 flex gap-4 sticky bottom-0 z-10 backdrop-blur-xl">
           <button onClick={() => { onSave(tempPrivacy); onClose(); }} className="flex-[2] bg-red-600 py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] active:scale-95 transition-all shadow-2xl shadow-red-900/20">Commit Changes</button>
           <button onClick={onClose} className="flex-1 bg-zinc-900 py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] text-zinc-500 active:scale-95 transition-all">Discard</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
