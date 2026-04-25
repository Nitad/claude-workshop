import type { AppState, ChatMessage } from './types';

function msg(id: string, kind: 'chat' | 'system', text: string, nick?: string): ChatMessage {
  return { id, kind, nick, text, timestamp: Date.now() };
}

export const devSeed: AppState = {
  phase: 'chat',
  url: 'ws://localhost:8080/ws',
  token: 'dev',
  nick: 'you',
  users: ['alice', 'bob', 'charlie'],
  messages: [
    msg('1', 'system', 'alice joined'),
    msg('2', 'system', 'bob joined'),
    msg('3', 'chat', 'hey everyone 👋', 'alice'),
    msg('4', 'chat', 'hi alice! what are we building today?', 'bob'),
    msg('5', 'chat', 'a chat client, apparently 😄', 'alice'),
    msg('6', 'system', 'charlie joined'),
    msg('7', 'chat', 'nice, the UI is looking good already', 'charlie'),
    msg('8', 'chat', 'thanks! still needs some polish', 'alice'),
    msg('9', 'chat', 'hey @you — can you test the mention highlight?', 'bob'),
    msg('10', 'chat', 'on it', 'you'),
    msg('11', 'chat', 'works great 🎉', 'alice'),
  ],
};
