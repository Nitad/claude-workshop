export type AppPhase = 'connecting' | 'joining' | 'join_error' | 'chat' | 'disconnected';

export interface ChatMessage {
  id: string;
  kind: 'chat' | 'system';
  nick?: string;
  text: string;
  timestamp: number;
}

export interface AppState {
  phase: AppPhase;
  url: string;
  token: string;
  nick: string;
  messages: ChatMessage[];
  users: string[];
  errorReason?: string;
}
