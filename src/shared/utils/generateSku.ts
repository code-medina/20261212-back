const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sin 0, O, 1, I, L

export function generateSku(prefix = 'PRD', length = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let codigo = '';
  for (const byte of bytes) {
    codigo += ALPHABET[byte & 31];
  }
  return `${prefix.toUpperCase()}-${codigo}`;
}
