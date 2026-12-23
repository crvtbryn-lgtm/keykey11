import { parseHex, toHex } from './formats';

function bytesFromHex(hex: string): number[] {
  const bytes = parseHex(hex);
  if (!bytes) return [];
  return Array.from(bytes);
}

/** Lua table of byte values: `local key = { 0x4c, 0x47, ... }`. */
export function luaByteTable(name: string, bytes: ArrayLike<number>, perLine = 12): string {
  const items = Array.from(bytes, (b) => `0x${(b & 0xff).toString(16).padStart(2, '0')}`);
  if (items.length === 0) return `local ${name} = {}`;
  const lines: string[] = [];
  for (let i = 0; i < items.length; i += perLine) {
    lines.push('  ' + items.slice(i, i + perLine).join(', ') + ',');
  }
  return `local ${name} = {\n${lines.join('\n')}\n}`;
}

/** Ready-to-paste Lua tables for a ChaCha20 key + nonce. */
export function luaChaChaSnippet(keyHex: string, nonceHex: string): string {
  return [
    luaByteTable('key', bytesFromHex(keyHex)),
    luaByteTable('nonce', bytesFromHex(nonceHex)),
  ].join('\n\n');
}

export function luaSeedSnippet(seed: number): string {
  return `local seed = ${seed >>> 0}`;
}

export function luaShareSnippet(name: string, hex: string): string {
  return luaByteTable(name, bytesFromHex(hex));
}

export function normalizeHex(hex: string): string {
  return toHex(parseHex(hex) ?? new Uint8Array(0));
}
