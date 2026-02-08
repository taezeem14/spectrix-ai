
import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (text: string) => void;
  isGenerating: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, isGenerating }) => {
  const [val, setVal] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!val.trim() || isGenerating) return;
    onSend(val);
    setVal('');
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setVal(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return (
    <div className="p-4 border-t border-[#1f2937] glass-panel">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative flex gap-2">
        <button 
          type="button"
          onClick={toggleListen}
          className={`flex-shrink-0 w-12 h-12 rounded-xl border border-[#1f2937] flex items-center justify-center transition-all ${isListening ? 'bg-red-500 border-red-400 animate-pulse text-white' : 'hover:bg-white/5'}`}
        >
          {isListening ? '⏹️' : '🎤'}
        </button>

        <div className="flex-1 relative flex flex-col">
          <input 
            type="text" 
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="Type or speak... (try /img or /vid)"
            className="w-full bg-[#1e293b] border border-[#1f2937] rounded-xl px-4 py-3 outline-none focus:ring-1 focus:ring-blue-500 transition-all text-sm md:text-base"
            disabled={isGenerating}
          />
          <div className="text-[9px] text-gray-500 absolute -bottom-4 right-1">
            {val.length} chars | Enter to send
          </div>
        </div>

        <button 
          type="submit"
          disabled={!val.trim() || isGenerating}
          className="flex-shrink-0 w-12 h-12 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all shadow-lg"
        >
          {isGenerating ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            '↗'
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
