
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from './db';
import { ChatSession, Message, Role, MessageContent } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MessageList from './components/MessageList';
import ChatInput from './components/ChatInput';
import { apiService } from './services/apiService';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<Record<string, ChatSession>>({});
  const [currentId, setCurrentId] = useState<string | null>(localStorage.getItem('Spectrix_current'));
  const [isGenerating, setIsGenerating] = useState(false);
  const [textModel, setTextModel] = useState(localStorage.getItem('Spectrix_text_model') || 'deepseek/deepseek-r1-0528:free');
  const [imageModel, setImageModel] = useState('stabilityai/stable-diffusion-xl-base-1.0');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [ttsEnabled, setTtsEnabled] = useState(localStorage.getItem('Spectrix_tts') === 'true');

  const currentSession = currentId ? sessions[currentId] : null;

  // Initialize App
  useEffect(() => {
    const init = async () => {
      const allChats = await db.getAllChats();
      const sessionsMap: Record<string, ChatSession> = {};
      allChats.forEach(s => sessionsMap[s.id] = s);

      if (Object.keys(sessionsMap).length === 0) {
        const newId = Date.now().toString();
        const newS: ChatSession = {
          id: newId,
          title: "New Chat",
          messages: [],
          timestamp: Date.now(),
          pinned: false,
          autoTitled: false
        };
        sessionsMap[newId] = newS;
        await db.saveChat(newS);
        setCurrentId(newId);
        localStorage.setItem('Spectrix_current', newId);
      }
      setSessions(sessionsMap);
    };
    init();
  }, []);

  const handleNewChat = useCallback(async () => {
    const newId = Date.now().toString();
    const newS: ChatSession = {
      id: newId,
      title: "New Chat",
      messages: [],
      timestamp: Date.now(),
      pinned: false,
      autoTitled: false
    };
    await db.saveChat(newS);
    setSessions(prev => ({ ...prev, [newId]: newS }));
    setCurrentId(newId);
    localStorage.setItem('Spectrix_current', newId);
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  }, []);

  const handleDeleteChat = useCallback(async (id: string) => {
    await db.deleteChat(id);
    setSessions(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (currentId === id) {
      const keys = Object.keys(sessions).filter(k => k !== id);
      if (keys.length > 0) {
        setCurrentId(keys[0]);
      } else {
        handleNewChat();
      }
    }
  }, [currentId, sessions, handleNewChat]);

  const handleTogglePin = useCallback(async (id: string) => {
    const session = sessions[id];
    const updated = { ...session, pinned: !session.pinned };
    await db.saveChat(updated);
    setSessions(prev => ({ ...prev, [id]: updated }));
  }, [sessions]);

  const handleUpdateTitle = useCallback(async (id: string, newTitle: string) => {
    const session = sessions[id];
    const updated = { ...session, title: newTitle };
    await db.saveChat(updated);
    setSessions(prev => ({ ...prev, [id]: updated }));
  }, [sessions]);

  const addMessage = useCallback(async (role: Role, content: MessageContent) => {
    if (!currentId || !sessions[currentId]) return;
    const session = sessions[currentId];
    const newMessage: Message = { role, content, timestamp: Date.now() };
    const updatedMessages = [...session.messages, newMessage];
    const updatedSession = { ...session, messages: updatedMessages, timestamp: Date.now() };
    
    // Media logic: if it's media, save it to IndexedDB properly if needed
    if (typeof content === 'object' && content.src.startsWith('data:')) {
      const mediaId = content.mediaId || `${content.type}_${Date.now()}`;
      const blobResponse = await fetch(content.src);
      const blob = await blobResponse.blob();
      await db.saveMedia(mediaId, blob);
    }

    await db.saveChat(updatedSession);
    setSessions(prev => ({ ...prev, [currentId]: updatedSession }));
    return updatedMessages;
  }, [currentId, sessions]);

  const handleSendMessage = useCallback(async (input: string) => {
    if (isGenerating || !input.trim() || !currentId) return;

    setIsGenerating(true);
    let prompt = input.trim();
    const isImage = prompt.startsWith('/img ');
    const isVideo = prompt.startsWith('/vid ');

    if (isImage || isVideo) prompt = prompt.slice(5);

    await addMessage('user', prompt);

    try {
      if (isImage) {
        const { url } = await apiService.generateImage(prompt, imageModel);
        await addMessage('bot', { type: 'image', src: url });
      } else if (isVideo) {
        const { url } = await apiService.generateVideo(prompt);
        await addMessage('bot', { type: 'video', src: url });
      } else {
        const session = sessions[currentId];
        const apiMessages = [...session.messages, { role: 'user' as const, content: prompt }]
          .filter(m => typeof m.content === 'string')
          .map(m => ({ 
            role: m.role === 'bot' ? 'assistant' : 'user', 
            content: m.content as string 
          }));

        const response = await apiService.chat(textModel, apiMessages);
        const answer = response.choices?.[0]?.message?.content || "No response received.";
        await addMessage('bot', answer);

        // Auto-title if needed
        if (!session.autoTitled && session.messages.length === 0) {
          try {
             const titleResp = await apiService.chat("deepseek/deepseek-r1-0528:free", [
               { role: 'system', content: 'Create a short chat title (3-5 words). No quotes. Plain text only.' },
               { role: 'user', content: `User: ${prompt}\nAI: ${answer}` }
             ]);
             const newTitle = titleResp.choices?.[0]?.message?.content?.replace(/["']/g, '').slice(0, 30) || "New Chat";
             handleUpdateTitle(currentId, newTitle);
             setSessions(prev => ({ ...prev, [currentId]: { ...prev[currentId], autoTitled: true }}));
          } catch(e) { console.error("Auto title failed", e); }
        }
      }
    } catch (err) {
      await addMessage('bot', `**Error:** ${(err as Error).message}`);
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, currentId, addMessage, textModel, imageModel, sessions, handleUpdateTitle]);

  const handleClearChat = useCallback(async () => {
    if (!currentId || !window.confirm("Clear this chat? 💀")) return;
    const session = sessions[currentId];
    const updated = { ...session, messages: [], title: "New Chat", autoTitled: false };
    await db.saveChat(updated);
    setSessions(prev => ({ ...prev, [currentId]: updated }));
  }, [currentId, sessions]);

  return (
    <div className="flex h-screen w-screen bg-[#020617] text-[#e5e7eb] overflow-hidden">
      <Sidebar 
        sessions={Object.values(sessions)}
        currentId={currentId}
        onSelect={setCurrentId}
        onNewChat={handleNewChat}
        onDelete={handleDeleteChat}
        onTogglePin={handleTogglePin}
        onUpdateTitle={handleUpdateTitle}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 glass-panel relative">
        <Header 
          title={currentSession?.title || "Spectrix Ai"}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          textModel={textModel}
          setTextModel={setTextModel}
          imageModel={imageModel}
          setImageModel={setImageModel}
          onClear={handleClearChat}
          ttsEnabled={ttsEnabled}
          onToggleTTS={() => {
            const next = !ttsEnabled;
            setTtsEnabled(next);
            localStorage.setItem('Spectrix_tts', String(next));
          }}
        />

        <div className="flex-1 overflow-hidden relative">
          <MessageList 
            messages={currentSession?.messages || []} 
            isGenerating={isGenerating}
            ttsEnabled={ttsEnabled}
          />
        </div>

        <ChatInput 
          onSend={handleSendMessage}
          isGenerating={isGenerating}
        />
      </main>
    </div>
  );
};

export default App;
