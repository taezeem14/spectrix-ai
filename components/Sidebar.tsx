
import React, { useState } from 'react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, currentId, onSelect, onNewChat, onDelete, onTogglePin, onUpdateTitle, isOpen, onToggle 
}) => {
  const [search, setSearch] = useState('');

  const filtered = sessions
    .filter(s => s.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.timestamp - a.timestamp);

  const groups = {
    pinned: filtered.filter(s => s.pinned),
    others: filtered.filter(s => !s.pinned)
  };

  return (
    <aside className={`fixed lg:relative z-40 h-full bg-[#0a0f1e]/90 border-r border-[#1f2937] transition-all duration-300 ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden'}`}>
      <div className="flex flex-col h-full w-72">
        <div className="p-4 border-b border-[#1f2937]">
          <div className="flex gap-2 mb-4">
            <button onClick={onNewChat} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold text-sm transition-colors">
              + New Chat
            </button>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg text-sm transition-colors" title="Export All">
              📥
            </button>
          </div>
          <input 
            type="text" 
            placeholder="Search chats..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1e293b] border border-[#1f2937] rounded-lg p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-4">
          {groups.pinned.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 px-2">Pinned</div>
              {groups.pinned.map(s => <ChatItem key={s.id} session={s} active={currentId === s.id} onSelect={onSelect} onDelete={onDelete} onTogglePin={onTogglePin} onUpdateTitle={onUpdateTitle} />)}
            </div>
          )}
          <div>
            <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 px-2">History</div>
            {groups.others.map(s => <ChatItem key={s.id} session={s} active={currentId === s.id} onSelect={onSelect} onDelete={onDelete} onTogglePin={onTogglePin} onUpdateTitle={onUpdateTitle} />)}
          </div>
        </div>
        
        {/* Mobile close button overlay would go here if needed */}
      </div>
    </aside>
  );
};

const ChatItem: React.FC<{ 
  session: ChatSession; 
  active: boolean; 
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => void;
}> = ({ session, active, onSelect, onDelete, onTogglePin, onUpdateTitle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(session.title);

  return (
    <div 
      onClick={() => onSelect(session.id)}
      className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all mb-1 ${active ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-gray-300'}`}
    >
      <div className="flex-1 min-w-0 pr-2">
        {isEditing ? (
          <input 
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={() => { setIsEditing(false); onUpdateTitle(session.id, val); }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            className="bg-transparent border border-white/20 w-full outline-none px-1 rounded"
          />
        ) : (
          <div className="truncate text-sm font-medium" onDoubleClick={() => setIsEditing(true)}>
            {session.title}
          </div>
        )}
      </div>
      <div className={`flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${active ? 'opacity-100' : ''}`}>
        <button onClick={(e) => { e.stopPropagation(); onTogglePin(session.id); }} className="p-1 hover:text-yellow-400">
          {session.pinned ? '⭐' : '☆'}
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(session.id); }} className="p-1 hover:text-red-400">
          ✕
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
