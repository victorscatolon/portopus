/** A date, or a Unix time in seconds, milliseconds, microseconds or nanoseconds, told apart by the size. In milliseconds. */
export function readTime(text: string): number | null {
  const value = text.trim();
  if (!value) return null;
  let ms: number;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) {
    const n = Number(value);
    const size = Math.abs(n);
    ms = size < 1e11 ? n * 1000 : size < 1e14 ? n : size < 1e17 ? n / 1000 : n / 1e6;
  } else ms = Date.parse(value);
  return Number.isNaN(new Date(ms).getTime()) ? null : Math.trunc(ms);
}
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31_557_600_000], ["month", 2_629_800_000], ["day", 86_400_000], ["hour", 3_600_000], ["minute", 60_000]];
export function fromNow(ms: number, locale: string, now = Date.now()): string {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const away = ms - now;
  const [unit, size] = UNITS.find(([, s]) => Math.abs(away) >= s) ?? (["second", 1000] as const);
  return format.format(Math.round(away / size), unit);
}
