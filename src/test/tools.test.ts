import { describe, expect, it } from "vitest";
import { decode, encode, ENCODINGS } from "@/lib/tools/encode";
import { hash, md5 } from "@/lib/tools/hash";
import { makeId } from "@/lib/tools/id";
import { reshape } from "@/lib/tools/json";
import { canCheck, checkSecret, jwtState, readJwt, type Jwt } from "@/lib/tools/jwt";
import { fromNow, readTime } from "@/lib/tools/time";
import { readUrl } from "@/lib/tools/url";

// The example of jwt.io.
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("JWT", () => {
  it("reads the parts, also from a copied header", () => {
    const jwt = readJwt(`Authorization: Bearer ${TOKEN}\n`) as Jwt;
    expect(jwt.algorithm).toBe("HS256");
    expect(jwt.claims).toEqual({ sub: "1234567890", name: "John Doe", iat: 1516239022 });
  });
  it("checks the secret", async () => {
    const jwt = readJwt(TOKEN) as Jwt;
    expect(canCheck(jwt)).toBe(true);
    expect(await checkSecret(jwt, "your-256-bit-secret")).toBe(true);
    expect(await checkSecret(jwt, "another")).toBe(false);
    expect(canCheck({ ...jwt, algorithm: "none" })).toBe(false);
    expect(canCheck({ ...jwt, algorithm: "toString" })).toBe(false);
  });
  it("says what is wrong", () => {
    expect(readJwt("abc")).toBe("parts");
    expect(readJwt("a.b.c.d.e")).toBe("encrypted");
    expect(readJwt("a.b.c")).toBe("content");
    expect(readJwt(`${encode("[]", "base64url")}.${encode("{}", "base64url")}.`)).toBe("content");
  });
  it("goes by the dates", () => {
    expect(jwtState({ exp: 100 }, 100_000)).toBe("expired");
    expect(jwtState({ exp: 100 }, 99_999)).toBe("valid");
    expect(jwtState({ nbf: 100 }, 99_999)).toBe("early");
    expect(jwtState({}, 0)).toBe("endless");
  });
});

describe("URL", () => {
  it("splits and decodes, keeping repeated parameters", () => {
    expect(readUrl("https://ana:p%40ss@shop.example.com:8443/caf%C3%A9?tag=a&tag=b%20c&empty=#top")).toEqual({
      scheme: "https", user: "ana", password: "p@ss", host: "shop.example.com", port: "8443", path: "/café", fragment: "top", query: [["tag", "a"], ["tag", "b c"], ["empty", ""]],
    });
  });
  it("knows the usual ports and takes an address without a scheme", () => {
    expect(readUrl("postgres://app@db/shop")).toMatchObject({ scheme: "postgres", host: "db", port: "5432", path: "/shop" });
    expect(readUrl("localhost:3000/a")).toMatchObject({ scheme: "https", host: "localhost", port: "3000", path: "/a" });
    expect(readUrl("example.com")).toMatchObject({ host: "example.com", port: "443" });
  });
  it("keeps what cannot be decoded and refuses what is not an address", () => {
    expect(readUrl("https://a.example/100%")?.path).toBe("/100%");
    for (const text of ["", "two words", "https://"]) expect(readUrl(text), text).toBeNull();
  });
});

describe("encodings", () => {
  it("go and come back", () => {
    for (const as of ENCODINGS) expect(decode(encode("olá, ção 🐙 ?&+", as), as), as).toBe("olá, ção 🐙 ?&+");
    expect(encode("🐙", "base64")).toBe("8J+QmQ==");
    expect(encode("🐙", "base64url")).toBe("8J-QmQ");
  });
  it("refuse what is not in the format or is not text", () => {
    expect(decode("a", "base64")).toBeNull();
    expect(decode("/w==", "base64")).toBeNull();
    expect(decode("abc", "hex")).toBeNull();
    expect(decode("%E0%A4%A", "url")).toBeNull();
    expect(decode("0x6f 0x6c:c3,a1", "hex")).toBe("olá");
  });
});

it("hashes like everyone else", async () => {
  const text = (s: string) => new TextEncoder().encode(s);
  // From RFC 1321.
  expect(md5(text(""))).toBe("d41d8cd98f00b204e9800998ecf8427e");
  expect(md5(text("message digest"))).toBe("f96b697d7cb7938d525a2f31aaf161d0");
  expect(md5(text("1234567890".repeat(8)))).toBe("57edf4a22be3c955ac49da2e2107b67a");
  // The length no longer fits in the first block.
  expect(md5(text("a".repeat(56)))).toBe("3b0c8ac703f828b04c6c197006d17218");
  expect(await hash("abc", "SHA-1")).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
  expect(await hash("abc", "SHA-256")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

it("makes ids that sort by time", () => {
  expect(makeId("uuid4")).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  const at = Date.UTC(2026, 0, 1);
  expect(makeId("uuid7", at)).toMatch(/^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  expect(parseInt(makeId("uuid7", at).replace(/-/g, "").slice(0, 12), 16)).toBe(at);
  // The example of the ULID specification.
  expect(makeId("ulid", 1469918176385)).toMatch(/^01ARYZ6S41[\dA-HJKMNP-TV-Z]{16}$/);
  for (const kind of ["uuid7", "ulid"] as const) expect(makeId(kind, at) < makeId(kind, at + 1)).toBe(true);
});

it("tells the units of a Unix time apart", () => {
  const ms = 1_700_000_000_000;
  for (const text of ["1700000000", "1700000000000", "1700000000000000", "1700000000000000000", "2023-11-14T22:13:20Z", " 1700000000 "]) expect(readTime(text), text).toBe(ms);
  expect(readTime("0")).toBe(0);
  for (const text of ["", "soon", "9".repeat(40)]) expect(readTime(text), text).toBeNull();
  expect(fromNow(ms + 7_200_000, "en", ms)).toBe("in 2 hours");
  expect(fromNow(ms - 86_400_000, "pt-BR", ms)).toBe("ontem");
});

it("reshapes JSON without touching the values", () => {
  const text = '{ "id": 90071992547409931234, "b": "a  \\" b",\n "a": [1.0, 2] }';
  expect(reshape(text, true)).toEqual({ text: '{"id":90071992547409931234,"b":"a  \\" b","a":[1.0,2]}' });
  expect(reshape(text, false)).toMatchObject({ text: expect.stringContaining('\n  "id": 90071992547409931234') as string });
  expect(reshape("{a}", false)).toHaveProperty("error");
  expect(reshape(" ", false)).toBeNull();
});
