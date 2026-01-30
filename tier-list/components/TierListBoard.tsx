
import React, { useState } from 'react';
import { TierItem, Tier } from '../types';

interface TierListBoardProps {
  items: TierItem[];
  setItems: React.Dispatch<React.SetStateAction<TierItem[]>>;
  tiers: Tier[];
  setTiers: React.Dispatch<React.SetStateAction<Tier[]>>;
}

const SIDE_POSTER_WIDTH = "w-28";
const SIDE_POSTER_HEIGHT = "h-40";
const TIER_POSTER_WIDTH = "w-24";
const TIER_POSTER_HEIGHT = "h-32";

const TierListBoard: React.FC<TierListBoardProps> = ({ items, setItems, tiers, setTiers }) => {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const onDragStart = (e: React.DragEvent, item: TierItem, source: string) => {
    if (!item.revealed) {
      e.preventDefault();
      return;
    }
    
    const dragData = JSON.stringify({ itemId: item.id, source });
    e.dataTransfer.setData("application/json", dragData);
    e.dataTransfer.effectAllowed = "move";
    setActiveDragId(item.id);
  };

  const onDragEnd = () => {
    setActiveDragId(null);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDrop = (e: React.DragEvent, target: string) => {
    e.preventDefault();
    setActiveDragId(null);
    
    const json = e.dataTransfer.getData("application/json");
    if (!json) return;

    try {
      const { itemId, source } = JSON.parse(json);
      if (source === target) return;

      const allPossibleItems = [...items, ...tiers.flatMap(t => t.items)];
      const itemToMove = allPossibleItems.find(i => i.id === itemId);

      if (!itemToMove) return;

      if (source === 'pool') {
        setItems(prev => prev.filter(i => i.id !== itemId));
      } else {
        setTiers(prev => prev.map(t => t.id === source ? { ...t, items: t.items.filter(i => i.id !== itemId) } : t));
      }

      if (target === 'pool') {
        setItems(prev => [...prev, itemToMove]);
      } else {
        setTiers(prev => prev.map(t => {
          if (t.id === target) {
            if (t.items.find(i => i.id === itemId)) return t;
            return { ...t, items: [...t.items, itemToMove] };
          }
          return t;
        }));
      }
    } catch (err) {
      console.error("Drop failed", err);
    }
  };

  const handleReveal = (itemId: string) => {
    setItems(prev => prev.map(item => item.id === itemId ? { ...item, revealed: true } : item));
    setTiers(prev => prev.map(t => ({
      ...t,
      items: t.items.map(item => item.id === itemId ? { ...item, revealed: true } : item)
    })));
  };

  const leftPoolItems = items.slice(0, Math.ceil(items.length / 2));
  const rightPoolItems = items.slice(Math.ceil(items.length / 2));

  // High-fidelity replica of the user's clapperboard logo
  const ClapperboardBack = () => (
    <div className="absolute inset-0 bg-[#5c5c5c] flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 400 400" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {/* Main Body */}
        <path d="M100 180 H300 V320 H100 Z" fill="black" />
        
        {/* Body Stripes */}
        <g clipPath="url(#bodyClip)">
           <defs>
             <rect id="bodyRect" x="100" y="180" width="200" height="40" />
             <clipPath id="bodyClip"><use href="#bodyRect" /></clipPath>
           </defs>
           <path d="M120 180 L140 220 H160 L140 180 Z" fill="white" />
           <path d="M180 180 L200 220 H220 L200 180 Z" fill="white" />
           <path d="M240 180 L260 220 H280 L260 180 Z" fill="white" />
        </g>

        {/* Clapperboard Top Arm (Open) */}
        <g transform="rotate(-20, 100, 180)">
          <path d="M100 140 H300 V180 H100 Z" fill="black" />
          {/* Top Stripes */}
          <path d="M120 140 L140 180 H160 L140 140 Z" fill="white" />
          <path d="M180 140 L200 180 H220 L200 140 Z" fill="white" />
          <path d="M240 140 L260 180 H280 L260 140 Z" fill="white" />
        </g>

        {/* Tomada 3 Box */}
        <rect x="150" y="240" width="100" height="40" fill="none" stroke="white" strokeWidth="2" />
        <line x1="150" y1="260" x2="250" y2="260" stroke="white" strokeWidth="1" />
        <line x1="183" y1="240" x2="183" y2="280" stroke="white" strokeWidth="1" />
        <line x1="216" y1="240" x2="216" y2="280" stroke="white" strokeWidth="1" />
        <text x="200" y="254" fontSize="10" fill="white" textAnchor="middle" fontWeight="bold" fontFamily="monospace">TOMADA</text>
        <text x="200" y="276" fontSize="16" fill="white" textAnchor="middle" fontWeight="900" fontFamily="serif" fontStyle="italic">3</text>

        {/* Captain America Shield (Center-Left Hinge) */}
        <circle cx="100" cy="180" r="60" fill="#cc0000" stroke="#000" strokeWidth="1" />
        <circle cx="100" cy="180" r="48" fill="white" />
        <circle cx="100" cy="180" r="36" fill="#cc0000" />
        <circle cx="100" cy="180" r="24" fill="#000066" />
        <path d="M100 162 L105 174 H118 L108 181 L112 193 L100 186 L88 193 L92 181 L82 174 H95 Z" fill="white" />

        {/* Naruto Ribbon (Bottom Left) */}
        <path d="M40 280 Q70 290 100 330 L160 380 L140 395 L80 340 Q50 310 30 300 Z" fill="#1e3a8a" stroke="#000" strokeWidth="1" />
        <rect x="90" y="325" width="30" height="12" fill="#d1d5db" rx="2" transform="rotate(35, 105, 331)" />
        {/* Symbol */}
        <path d="M102 328 Q108 323 113 328 L108 333 Z" fill="none" stroke="#333" strokeWidth="1" transform="rotate(35, 105, 331)" />

        {/* Fisherman Stick Figure (Top Right) */}
        <g stroke="white" strokeWidth="3" fill="none">
          {/* Sitting on the edge */}
          <circle cx="290" cy="165" r="8" stroke="black" fill="white" strokeWidth="2" />
          <path d="M290 173 L290 195 L280 205" stroke="black" strokeWidth="2" /> {/* Body/Leg */}
          <path d="M290 185 L305 180" stroke="black" strokeWidth="2" /> {/* Arm */}
          {/* Fishing Rod */}
          <path d="M305 180 L340 150" stroke="black" strokeWidth="3" />
          {/* Line */}
          <path d="M340 150 L345 220" stroke="#999" strokeWidth="1" />
        </g>
        
        {/* Hooked Lightsaber */}
        <g transform="translate(338, 220)">
           <rect x="0" y="0" width="8" height="20" fill="#333" rx="1" />
           <rect x="2" y="20" width="4" height="60" fill="#fff" stroke="#f00" strokeWidth="1" opacity="0.9" />
           <rect x="0" y="5" width="8" height="3" fill="#f00" />
        </g>
      </svg>
    </div>
  );

  const MoviePoster = ({ item, source, inTier }: { item: TierItem, source: string, inTier?: boolean }) => (
    <div
      draggable={item.revealed}
      onDragStart={(e) => onDragStart(e, item, source)}
      onDragEnd={onDragEnd}
      onClick={() => !item.revealed && handleReveal(item.id)}
      className={`
        ${inTier ? `${TIER_POSTER_WIDTH} ${TIER_POSTER_HEIGHT}` : `${SIDE_POSTER_WIDTH} ${SIDE_POSTER_HEIGHT}`} 
        relative overflow-hidden rounded-md shadow-2xl border border-white/10 
        transition-all duration-300 group cursor-pointer flex-shrink-0
        ${!item.revealed ? 'hover:scale-105 hover:rotate-1 shadow-black/60' : 'bg-slate-900 hover:z-20 hover:scale-110 hover:ring-2 hover:ring-indigo-400'}
        ${activeDragId === item.id ? 'opacity-20' : 'opacity-100'}
      `}
    >
      {!item.revealed ? (
        <ClapperboardBack />
      ) : (
        <>
          <img 
            src={item.url} 
            alt={item.name} 
            className="w-full h-full object-cover select-none pointer-events-none" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-end p-2">
             <span className="text-[10px] text-white font-bold leading-tight drop-shadow-lg">{item.name}</span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="h-full w-full flex items-stretch overflow-hidden bg-[#0a0a0c] font-sans">
      
      {/* Vault Alpha (Left) */}
      <aside 
        className="w-72 bg-[#0d0d0f] border-r border-white/5 flex flex-col items-center overflow-hidden z-20 shadow-2xl"
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, 'pool')}
      >
        <div className="w-full p-5 bg-[#121216] border-b border-white/5 flex flex-col items-center gap-1.5">
          <span className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em]">Vault Alpha</span>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{leftPoolItems.length} FILMES</span>
        </div>
        <div className="flex-1 w-full overflow-y-auto custom-scrollbar p-6 grid grid-cols-2 gap-5 content-start">
          {leftPoolItems.map((item) => (
            <MoviePoster key={item.id} item={item} source="pool" />
          ))}
        </div>
      </aside>

      {/* Main Board (Center) */}
      <div className="flex-1 flex flex-col items-center py-8 px-12 overflow-y-auto custom-scrollbar bg-[radial-gradient(circle_at_center,_#16161c_0%,_#0a0a0c_100%)] z-10">
        <div className="w-full max-w-5xl space-y-2.5 bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-2xl shadow-[0_0_80px_rgba(0,0,0,0.6)]">
          {tiers.map((tier) => (
            <div 
              key={tier.id}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, tier.id)}
              className="flex w-full min-h-[130px] group/row"
            >
              <div className={`w-32 flex-shrink-0 flex items-center justify-center p-5 text-[#0a0a0c] font-black text-4xl italic text-center rounded-l-2xl shadow-[inset_0_2px_12px_rgba(0,0,0,0.4)] ${tier.color} transition-all duration-300 group-hover/row:brightness-110`}>
                {tier.label}
              </div>
              
              <div className="flex-1 bg-black/40 border-y border-r border-white/5 rounded-r-2xl p-5 flex flex-wrap content-start gap-5 shadow-[inset_0_4px_24px_rgba(0,0,0,0.7)] transition-colors hover:bg-black/50">
                {tier.items.map((item) => (
                  <MoviePoster key={item.id} item={item} source={tier.id} inTier={true} />
                ))}
                {tier.items.length === 0 && (
                  <div className="flex-1 h-full flex items-center justify-center pointer-events-none opacity-[0.03] group-hover/row:opacity-[0.08] transition-opacity min-h-[90px]">
                    <span className="text-white text-[14px] font-black uppercase tracking-[1.2em] italic">Drop Movies</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vault Beta (Right) */}
      <aside 
        className="w-72 bg-[#0d0d0f] border-l border-white/5 flex flex-col items-center overflow-hidden z-20 shadow-2xl"
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, 'pool')}
      >
        <div className="w-full p-5 bg-[#121216] border-b border-white/5 flex flex-col items-center gap-1.5">
          <span className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em]">Vault Beta</span>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{rightPoolItems.length} FILMES</span>
        </div>
        <div className="flex-1 w-full overflow-y-auto custom-scrollbar p-6 grid grid-cols-2 gap-5 content-start">
          {rightPoolItems.map((item) => (
            <MoviePoster key={item.id} item={item} source="pool" />
          ))}
        </div>
      </aside>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #444;
        }
      `}</style>
    </div>
  );
};

export default TierListBoard;
