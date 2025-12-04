import React from 'react';

interface OverlayProps {
  isFormed: boolean;
  toggleFormed: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ isFormed, toggleFormed }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
      {/* Header */}
      <header className="flex flex-col items-center justify-center text-center animate-fade-in-down transition-opacity duration-1000" style={{ opacity: isFormed ? 1 : 0.5 }}>
        <h1 className="font-['Cinzel'] text-4xl md:text-6xl text-[#FFD700] drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] tracking-widest uppercase mb-2">
          The Grand
        </h1>
        <h2 className="font-['Playfair_Display'] italic text-3xl md:text-5xl text-white drop-shadow-md">
          Christmas Tree
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent mt-4 opacity-80"></div>
      </header>

      {/* Main Trigger Button */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
        <button 
            onClick={toggleFormed}
            className={`
                group relative px-10 py-4 overflow-hidden rounded-sm transition-all duration-500 ease-out
                ${isFormed ? 'bg-[#00221c]/80 border border-[#FFD700]' : 'bg-[#FFD700] border border-white'}
                shadow-[0_0_40px_rgba(255,215,0,0.3)] hover:shadow-[0_0_60px_rgba(255,215,0,0.6)]
            `}
        >
            <span className={`
                absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent 
                -translate-x-full group-hover:animate-shine
            `}></span>
            
            <span className={`
                font-['Cinzel'] text-xl tracking-[0.2em] uppercase font-bold
                ${isFormed ? 'text-[#FFD700]' : 'text-[#00382B]'}
            `}>
                {isFormed ? 'Release Chaos' : 'Assemble Luxury'}
            </span>
        </button>
      </div>

      {/* Floating badges / Luxury Tags */}
      <div className={`absolute top-1/2 left-8 -translate-y-1/2 hidden md:flex flex-col gap-6 transition-all duration-1000 ${isFormed ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
         <div className="bg-black/30 backdrop-blur-md border-l-2 border-[#FFD700] p-4 max-w-xs transform transition hover:scale-105 pointer-events-auto cursor-pointer">
            <h3 className="text-[#FFD700] font-['Cinzel'] text-sm mb-1">Pure Gold Edition</h3>
            <p className="text-gray-300 text-xs font-serif italic">Hand-polished digital surfaces reflecting ultimate prosperity.</p>
         </div>
         <div className="bg-black/30 backdrop-blur-md border-l-2 border-[#00594C] p-4 max-w-xs transform transition hover:scale-105 pointer-events-auto cursor-pointer">
            <h3 className="text-[#00594C] font-['Cinzel'] text-sm mb-1">Emerald Class</h3>
            <p className="text-gray-300 text-xs font-serif italic">Deepest green hues derived from the finest spectral inputs.</p>
         </div>
      </div>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-4">
        <p className="text-white/30 text-[10px] uppercase tracking-widest">
           Status: {isFormed ? 'FORMED' : 'CHAOS'}
        </p>
      </footer>
    </div>
  );
};

export default Overlay;