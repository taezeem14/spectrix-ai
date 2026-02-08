
import React from 'react';

interface HeaderProps {
  title: string;
  onToggleSidebar: () => void;
  textModel: string;
  setTextModel: (m: string) => void;
  imageModel: string;
  setImageModel: (m: string) => void;
  onClear: () => void;
  ttsEnabled: boolean;
  onToggleTTS: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  title, onToggleSidebar, textModel, setTextModel, imageModel, setImageModel, onClear, ttsEnabled, onToggleTTS 
}) => {
  return (
    <header className="flex items-center justify-between p-3 border-b border-[#1f2937] glass-panel z-10">
      <div className="flex items-center gap-3">
        <button onClick={onToggleSidebar} className="p-2 hover:bg-white/10 rounded-lg lg:hidden">☰</button>
        <h1 className="text-xl font-bold truncate max-w-[150px] lg:max-w-none">{title}</h1>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar no-scrollbar ml-2">
        <button 
          onClick={onToggleTTS} 
          className={`p-2 rounded-lg border border-[#1f2937] transition-colors ${ttsEnabled ? 'bg-purple-600 border-purple-500 text-white' : 'hover:bg-white/5'}`}
          title="Toggle TTS"
        >
          {ttsEnabled ? '🔊' : '🔇'}
        </button>
        
        <div className="relative hidden sm:block">
          <select 
            value={imageModel} 
            onChange={(e) => setImageModel(e.target.value)}
            className="bg-[#1e293b] border border-[#1f2937] text-[12px] rounded-lg px-2 py-1.5 outline-none appearance-none pr-6 max-w-[120px]"
          >
            <option value="stabilityai/stable-diffusion-xl-base-1.0">SDXL Base</option>
            <option value="black-forest-labs/FLUX.1-dev">FLUX Dev</option>
            <option value="black-forest-labs/FLUX.1-schnell">FLUX Schnell</option>
          </select>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[10px]">▾</span>
        </div>

        <div className="relative">
          <select 
            value={textModel} 
            onChange={(e) => setTextModel(e.target.value)}
            className="bg-[#1e293b] border border-[#1f2937] text-[12px] rounded-lg px-2 py-1.5 outline-none appearance-none pr-6 max-w-[140px]"
          >
            <option value="deepseek/deepseek-r1-0528:free">DeepSeek R1</option>
            <option value="google/gemini-3-flash-preview">Gemini 3 Flash</option>
            <option value="openai/gpt-oss-120b:free">GPT-OSS 120B</option>
          </select>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[10px]">▾</span>
        </div>

        <button onClick={onClear} className="p-2 hover:bg-red-500/10 border border-[#1f2937] rounded-lg" title="Clear Chat">🗑️</button>
      </div>
    </header>
  );
};

export default Header;
