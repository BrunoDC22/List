
import React, { useState, useRef } from 'react';
import { TierItem } from '../types';

interface SetupPanelProps {
  onComplete: (items: TierItem[]) => void;
}

const SetupPanel: React.FC<SetupPanelProps> = ({ onComplete }) => {
  const [previews, setPreviews] = useState<TierItem[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const REQUIRED_COUNT = 22;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    
    // We want to handle multiple selections or incremental additions
    const readers = newFiles.map(file => {
      return new Promise<TierItem>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          // Fix: Added missing 'revealed' property to satisfy TierItem interface
          resolve({
            id: Math.random().toString(36).substr(2, 9),
            url: event.target?.result as string,
            name: file.name,
            revealed: false
          });
        };
        reader.readAsDataURL(file);
      });
    });

    setLoading(true);
    Promise.all(readers).then(newItems => {
      setPreviews(prev => {
        const combined = [...prev, ...newItems];
        return combined.slice(0, REQUIRED_COUNT);
      });
      setLoading(false);
    });
  };

  const removeImage = (id: string) => {
    setPreviews(prev => prev.filter(p => p.id !== id));
  };

  const handleStart = () => {
    if (previews.length === REQUIRED_COUNT) {
      onComplete(previews);
    }
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
      <div className="max-w-5xl w-full flex flex-col items-center gap-8">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-white">Initialize Your Ranking</h2>
          <p className="text-slate-400">Please upload exactly <span className="text-indigo-400 font-bold">{REQUIRED_COUNT}</span> movies/images to begin.</p>
        </div>

        <div className="w-full glass-panel rounded-2xl p-8 min-h-[400px] flex flex-col items-center justify-center">
          {previews.length === 0 ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer w-64 h-64 border-2 border-dashed border-slate-700 rounded-3xl flex flex-col items-center justify-center gap-4 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all"
            >
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-cloud-arrow-up text-slate-400 text-2xl group-hover:text-indigo-400"></i>
              </div>
              <span className="text-slate-500 font-medium group-hover:text-slate-300">Click to upload</span>
            </div>
          ) : (
            <div className="w-full space-y-8">
              <div className="grid grid-cols-11 gap-2">
                {previews.map((item) => (
                  <div key={item.id} className="relative aspect-[2/3] group rounded-md overflow-hidden bg-slate-800 border border-slate-700 shadow-lg">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeImage(item.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 shadow-lg"
                    >
                      <i className="fa-solid fa-xmark text-white text-[10px]"></i>
                    </button>
                  </div>
                ))}
                {previews.length < REQUIRED_COUNT && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[2/3] border-2 border-dashed border-slate-700 rounded-md flex items-center justify-center hover:bg-slate-800 hover:border-slate-500 transition-all"
                  >
                    <i className="fa-solid fa-plus text-slate-600"></i>
                  </button>
                )}
              </div>

              <div className="flex flex-col items-center gap-4 border-t border-slate-800 pt-8">
                <div className="flex items-center gap-3">
                  <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-500" 
                      style={{ width: `${(previews.length / REQUIRED_COUNT) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500">{previews.length} / {REQUIRED_COUNT}</span>
                </div>

                <button
                  disabled={previews.length !== REQUIRED_COUNT || loading}
                  onClick={handleStart}
                  className={`
                    px-10 py-4 rounded-xl font-bold text-lg transition-all
                    ${previews.length === REQUIRED_COUNT 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-105 shadow-xl shadow-indigo-600/30' 
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
                  `}
                >
                  {loading ? 'Processing...' : previews.length === REQUIRED_COUNT ? 'GENERATE TIER LIST' : `UPLOAD ${REQUIRED_COUNT - previews.length} MORE`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <input 
        type="file" 
        multiple 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />
    </div>
  );
};

export default SetupPanel;
