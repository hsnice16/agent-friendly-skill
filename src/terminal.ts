// Cc covers ESC and the C1 codes (U+009B alone starts an escape sequence); bidi controls and
// line separators can reorder or split what the reader sees.
const UNSAFE = /[\p{Cc}\p{Bidi_Control}\u2028\u2029]/gu;

export function plain(text: string): string {
  return text.replace(UNSAFE, "?");
}

// JSON.stringify leaves DEL, C1 and bidi controls raw. Escaped, they parse to the same string.
export function safeJson(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(UNSAFE, (c) =>
    c === "\n" ? c : `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}
