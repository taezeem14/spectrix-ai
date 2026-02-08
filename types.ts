
export type Role = 'user' | 'bot';

export interface MessageContentMedia {
  type: 'image' | 'video';
  src: string;
  mediaId?: string;
}

export type MessageContent = string | MessageContentMedia;

export interface Message {
  role: Role;
  content: MessageContent;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
  pinned: boolean;
  autoTitled: boolean;
}

export interface MediaItem {
  id: string;
  blob: Blob;
}
