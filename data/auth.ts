// Lightweight auth helpers for the mock authentication flow.
// Nothing here is cryptographically secure — this is a front-end-only demo.

const USERNAME_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function generateUsername(length = 15): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += USERNAME_ALPHABET[Math.floor(Math.random() * USERNAME_ALPHABET.length)];
  }
  return out;
}

export function generateUserId(): string {
  return (
    'u_' +
    Date.now().toString(36) +
    '_' +
    Math.random().toString(36).slice(2, 10)
  );
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-().]/g, '');
}

export function isValidPhone(phone: string): boolean {
  return /^\+?\d{7,15}$/.test(normalizePhone(phone));
}

export type IdentifierKind = 'email' | 'phone' | 'invalid';

export function classifyIdentifier(id: string): IdentifierKind {
  const trimmed = id.trim();
  if (!trimmed) return 'invalid';
  if (isValidEmail(trimmed)) return 'email';
  if (isValidPhone(trimmed)) return 'phone';
  return 'invalid';
}

// Deterministic obfuscation so plaintext passwords don't land in AsyncStorage.
// NOT secure — a real backend must do proper hashing server-side.
export function hashPassword(pw: string): string {
  const salted = `noila:v1:${pw}`;
  // Simple rolling char-code shift + base16 encoding.
  let out = '';
  for (let i = 0; i < salted.length; i++) {
    const code = (salted.charCodeAt(i) + ((i * 7) % 29)) & 0xff;
    out += code.toString(16).padStart(2, '0');
  }
  return 'h1:' + out;
}

export function verifyPassword(pw: string, hash: string): boolean {
  return hashPassword(pw) === hash;
}

// NOTE: Previously returned a ui-avatars.com URL that *rendered* initials
// directly into the image pixels — that bypassed our local <Text>-based
// fallback and caused "AM" to appear even when getInitials() resolved to
// a single letter. Returning an empty string lets the green-disc +
// dynamic-initial renderer own the visual consistently.
export function avatarFromName(_name: string): string {
  return '';
}

// Derive a single-letter initial from a display name.
//   "Walter White"  -> "W"
//   "alex morgan"   -> "A"
//   "X"             -> "X"
//   ""              -> fallback (default "W")
//
// Kept intentionally simple so avatars render one big, readable glyph
// against the green disc instead of cramped two-letter pairs.
export function getInitials(name: string, fallback = 'W'): string {
  const trimmed = (name || '').trim();
  if (!trimmed) return fallback.toUpperCase();
  const firstChar = trimmed.split(/\s+/)[0]?.[0];
  return (firstChar || fallback).toUpperCase();
}
