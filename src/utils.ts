export function getByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function containsMention(text: string, nick: string): boolean {
  const pattern = new RegExp(`@${escapeRegExp(nick)}(?!\\w)`);
  return pattern.test(text);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
