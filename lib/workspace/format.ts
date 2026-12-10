import type { Currency, LineItem } from "./types";

const TZ = "Africa/Lagos";

/** 850000 -> "₦850,000"; kobo and cents only when there are any. */
export function money(amount: number, currency: Currency | string): string {
  const digits = Number.isInteger(amount) ? 0 : 2;
  const n = amount.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${currency === "USD" ? "$" : "₦"}${n}`;
}

/** "₦850,000" -> 850000. Null when there is no number in it. */
export function parsePrice(text: string | null | undefined): number | null {
  const n = Number((text ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

const cents = (n: number) => Math.round(n * 100) / 100;

export const lineTotal = (i: LineItem) => cents(i.quantity * i.rate);
export const total = (items: LineItem[]) => cents(items.reduce((sum, i) => sum + lineTotal(i), 0));
export const share = (amount: number, percent: number) => cents((amount * percent) / 100);

/** Today in Lagos, as YYYY-MM-DD. */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

// Calendar dates are handled as UTC midnight, so no time zone can shift them.
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function addDays(iso: string, days: number): string {
  const d = asDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Monday … 6 = Sunday. */
export const weekday = (iso: string) => (asDate(iso).getUTCDay() + 6) % 7;
export const monday = (iso: string) => addDays(iso, -weekday(iso));

/** True only for real days: "2026-02-30" is not one. */
export function isDate(text: string): boolean {
  return /^20\d{2}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(asDate(text).getTime()) && addDays(text, 0) === text;
}

/** "2026-12", 1 -> "2027-01" */
export function addMonths(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}
export function monthName(month: string): string {
  return asDate(`${month}-01`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
}

export function longDate(iso: string): string {
  return asDate(iso).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
}
export function dayName(iso: string, style: "long" | "short" = "long"): string {
  return asDate(iso).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: style });
}
export function shortDate(iso: string): string {
  return asDate(iso).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
}

/** "17:00" -> "5:00 pm" */
export function clock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
