
import React, { useState, useCallback } from 'react';
import SetupPanel from './components/SetupPanel';
import TierListBoard from './components/TierListBoard';
import { AppMode, TierItem, Tier, CATEGORIES } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('setup');
  const [items, setItems] = useState<TierItem[]>([]);
  const [tiers, setTiers] = useState<Tier[]>(
    CATEGORIES.map(cat => ({ ...cat, items: [] }))
  );

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleSetupComplete = useCallback((uploadedItems: TierItem[]) => {
    // Ensure all items are hidden and shuffled
    const preparedItems = shuffleArray(uploadedItems.map(item => ({ ...item, revealed: false })));
    setItems(preparedItems);
    setMode('ranking');
  }, []);

  const handleReset = useCallback(() => {
    if (window.confirm('Reset everything? This will delete your uploads.')) {
      setItems([]);
      setTiers(CATEGORIES.map(cat => ({ ...cat, items: [] })));
      setMode('setup');
    }
  }, []);

  return (
    <div className="h-full w-full bg-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 border-b border-slate-800 bg-slate-900/50 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <i className="fa-solid fa-list-ol text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white uppercase italic">Elite Movie Tier</h1>
            <p className="text-[10px] text-indigo-400 uppercase tracking-[0.3em] font-bold">Studio Desktop Layout</p>
          </div>
        </div>

        {mode === 'ranking' && (
          <div className="flex gap-4">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 text-xs font-bold rounded border border-red-900/50 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <i className="fa-solid fa-rotate-left"></i> Reset Board
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        {mode === 'setup' ? (
          <SetupPanel onComplete={handleSetupComplete} />
        ) : (
          <TierListBoard 
            items={items} 
            setItems={setItems}
            tiers={tiers}
            setTiers={setTiers}
          />
        )}
      </main>
      
      {/* Footer */}
      <footer className="h-6 flex items-center justify-center px-8 border-t border-slate-900 bg-slate-950 text-[9px] text-slate-700 uppercase tracking-[0.5em] font-bold">
        Designed for High-End Desktop Performance
      </footer>
    </div>
  );
};

export default App;
