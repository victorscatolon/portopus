import { toHex } from "./encode";

export const HASHES = ["MD5", "SHA-1", "SHA-256", "SHA-512"] as const;
export type HashName = (typeof HASHES)[number];

const SHIFTS = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]];
const SINES = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));
/** RFC 1321. WebCrypto leaves it out, but checksums of downloads still use it. */
export function md5(bytes: Uint8Array): string {
  const data = new Uint8Array((((bytes.length + 8) >> 6) + 1) * 64);
  data.set(bytes);
  data[bytes.length] = 0x80;
  const view = new DataView(data.buffer);
  view.setUint32(data.length - 8, (bytes.length * 8) >>> 0, true);
  view.setUint32(data.length - 4, Math.floor(bytes.length / 2 ** 29), true);
  const state = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  for (let block = 0; block < data.length; block += 64) {
    let [a, b, c, d] = state;
    for (let i = 0; i < 64; i++) {
      const round = i >> 4;
      const mixed = [(b & c) | (~b & d), (d & b) | (~d & c), b ^ c ^ d, c ^ (b | ~d)][round];
      const word = [i, (5 * i + 1) % 16, (3 * i + 5) % 16, (7 * i) % 16][round];
      const sum = (a + mixed + SINES[i] + view.getUint32(block + word * 4, true)) >>> 0;
      const by = SHIFTS[round][i % 4];
      [a, d, c, b] = [d, c, b, (b + ((sum << by) | (sum >>> (32 - by)))) >>> 0];
    }
    [a, b, c, d].forEach((v, i) => (state[i] = (state[i] + v) >>> 0));
  }
  const out = new DataView(new ArrayBuffer(16));
  state.forEach((v, i) => out.setUint32(i * 4, v, true));
  return toHex(new Uint8Array(out.buffer));
}
export async function hash(text: string, name: HashName): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  return name === "MD5" ? md5(bytes) : toHex(new Uint8Array(await crypto.subtle.digest(name, bytes)));
}
