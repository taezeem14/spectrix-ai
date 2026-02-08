
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';

interface MessageListProps {
  messages: Message[];
  isGenerating: boolean;
  ttsEnabled: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, isGenerating, ttsEnabled }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  // TTS Logic
  useEffect(() => {
    if (ttsEnabled && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.role === 'bot' && typeof last.content === 'string') {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(last.content.replace(/```[\s\S]*?```/g, '').slice(0, 500));
        utter.rate = 1.1;
        synth.speak(utter);
      }
    }
  }, [messages, ttsEnabled]);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto custom-scrollbar p-4 space-y-6 bg-gradient-to-b from-blue-900/5 to-transparent">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center opacity-30 select-none">
          <div className="text-6xl mb-4">✨</div>
          <div className="text-xl font-bold uppercase tracking-widest">Spectrix Ai</div>
          <div className="text-sm">Start a conversation to begin.</div>
        </div>
      )}
      
      {messages.map((m, idx) => (
        <MessageItem key={idx} message={m} />
      ))}

      {isGenerating && (
        <div className="flex justify-start animate-fade-in">
          <div className="bg-[#0f172a] border border-[#1f2937] p-4 rounded-2xl shadow-xl">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MessageItem: React.FC<{ message: Message }> = ({ message }) => {
  const isBot = message.role === 'bot';
  const content = message.content;

  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} animate-fade-in`}>
      <div className={`max-w-[90%] md:max-w-[80%] p-4 rounded-2xl shadow-2xl relative group ${
        isBot 
        ? 'bg-gradient-to-b from-[#0f172a] to-[#020617] border border-[#1f2937]' 
        : 'bg-gradient-to-br from-blue-600 to-blue-800 text-white'
      }`}>
        {typeof content === 'string' ? (
          <div 
            className="prose prose-invert prose-sm max-w-none text-[17px] leading-relaxed"
            dangerouslySetInnerHTML={{ __html: (window as any).marked.parse(content) }}
          />
        ) : content.type === 'image' ? (
          <img src={content.src} alt="AI Generated" className="rounded-lg max-w-full border border-white/10 shadow-lg" />
        ) : (
          <video src={content.src} controls className="rounded-lg max-w-full border border-white/10 shadow-lg" />
        )}
        
        <div className={`text-[10px] mt-2 opacity-40 ${isBot ? 'text-gray-400' : 'text-blue-100'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>

        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
             onClick={() => navigator.clipboard.writeText(typeof content === 'string' ? content : content.src)}
             className="bg-black/40 hover:bg-black/60 p-1 rounded text-[10px]"
           >
             📋
           </button>
        </div>
      </div>
    </div>
  );
};

export default MessageList;
