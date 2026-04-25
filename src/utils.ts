const NICK_PALETTE = [
  '#74c7ec', '#89dceb', '#a6e3a1', '#f9e2af', '#fab387',
  '#cba6f7', '#f5c2e7', '#89b4fa', '#b4befe', '#94e2d5',
];

export function getNickColor(nick: string): string {
  let hash = 5381;
  for (let i = 0; i < nick.length; i++) hash = (hash * 33) ^ nick.charCodeAt(i);
  return NICK_PALETTE[Math.abs(hash) % NICK_PALETTE.length];
}

export function getByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function containsMention(text: string, nick: string): boolean {
  const pattern = new RegExp(`(?<!\\w)@${escapeRegExp(nick)}(?!\\w)`);
  return pattern.test(text);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
