import { asText, fromBase64 } from "./encode";

export type JwtProblem = "parts" | "encrypted" | "content";
export interface Jwt {
  /** As they came, so that big numbers stay as they are. */
  header: string;
  payload: string;
  algorithm: string;
  claims: Record<string, unknown>;
  signed: string;
  signature: string;
}
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function readJwt(text: string): Jwt | JwtProblem {
  const parts = text.replace(/^\s*(?:authorization:\s*)?bearer\s+/i, "").replace(/\s+/g, "").split(".");
  if (parts.length === 5) return "encrypted";
  if (parts.length !== 3) return "parts";
  try {
    const [header, payload] = parts.slice(0, 2).map((p) => asText(fromBase64(p)));
    const [head, claims] = [JSON.parse(header) as unknown, JSON.parse(payload) as unknown];
    if (!isObj(head) || !isObj(claims)) return "content";
    return { header, payload, claims, algorithm: typeof head.alg === "string" ? head.alg : "", signed: `${parts[0]}.${parts[1]}`, signature: parts[2] };
  } catch {
    return "content";
  }
}

export type JwtState = "valid" | "expired" | "early" | "endless";
/** Only by the dates: whether it was signed by who it says is another matter. */
export function jwtState(claims: Record<string, unknown>, now = Date.now()): JwtState {
  const at = (v: unknown) => (typeof v === "number" ? v * 1000 : null);
  const [end, start] = [at(claims.exp), at(claims.nbf)];
  if (end !== null && now >= end) return "expired";
  if (start !== null && now < start) return "early";
  return end === null ? "endless" : "valid";
}

const HMAC: Record<string, string> = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" };
export const canCheck = (jwt: Jwt) => Object.hasOwn(HMAC, jwt.algorithm);
export async function checkSecret(jwt: Jwt, secret: string): Promise<boolean> {
  const bytes = new TextEncoder();
  try {
    const key = await crypto.subtle.importKey("raw", bytes.encode(secret), { name: "HMAC", hash: HMAC[jwt.algorithm] }, false, ["verify"]);
    return await crypto.subtle.verify("HMAC", key, fromBase64(jwt.signature), bytes.encode(jwt.signed));
  } catch {
    return false;
  }
}
