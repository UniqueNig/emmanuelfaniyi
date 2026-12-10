import type { Experience } from "@prisma/client";

/**
 * Whole years actually worked, counting overlapping roles once and skipping
 * gaps between them. Shown as e.g. "3+" so it matches the CV's wording.
 */
export function yearsWorked(items: Pick<Experience, "startDate" | "endDate">[]): number {
  const ranges = items
    .map((e) => [new Date(e.startDate).getTime(), e.endDate ? new Date(e.endDate).getTime() : Date.now()])
    .filter(([s, e]) => Number.isFinite(s) && Number.isFinite(e) && e > s)
    .sort((a, b) => a[0] - b[0]);

  let total = 0;
  let curStart = -1;
  let curEnd = -1;
  for (const [s, e] of ranges) {
    if (s > curEnd) {
      if (curEnd > curStart) total += curEnd - curStart;
      curStart = s;
      curEnd = e;
    } else if (e > curEnd) {
      curEnd = e;
    }
  }
  if (curEnd > curStart) total += curEnd - curStart;

  return Math.floor(total / (365.25 * 24 * 60 * 60 * 1000));
}

/** Year of the earliest role, e.g. 2022. Null when there is no experience. */
export function firstYear(items: Pick<Experience, "startDate">[]): number | null {
  const years = items.map((e) => new Date(e.startDate).getFullYear()).filter(Number.isFinite);
  return years.length ? Math.min(...years) : null;
}

/** "Abeokuta, Ogun State, Nigeria" -> "Abeokuta, NG"-style short form. */
export function shortLocation(location: string | null | undefined): string | null {
  if (!location?.trim()) return null;
  const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
  const city = parts[0];
  const country = parts.length > 1 ? parts[parts.length - 1] : null;
  if (!country || country === city) return city;
  const codes: Record<string, string> = { nigeria: "NG", ghana: "GH", kenya: "KE", "south africa": "ZA", "united kingdom": "UK", "united states": "US" };
  return `${city}, ${codes[country.toLowerCase()] ?? country}`;
}

/** Initials for monograms, e.g. "Emmanuel Faniyi" -> "EF". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

const FRONTEND = ["react", "next.js", "vue", "nuxt", "angular", "svelte", "tailwind css", "typescript", "capacitor", "react native"];
const BACKEND = ["node.js", "express.js", "nestjs", "graphql", "rest apis", "django", "laravel", "prisma", "php"];
const DEPLOY = ["vercel", "render", "netlify", "railway", "aws", "docker", "cloudflare", "firebase hosting"];

/**
 * Groups the owner's skills into the build console's rows. Rows with no
 * matching skills are left out; the last row sums up real counts.
 */
export function stackLines(
  skills: { name: string; category: string }[],
  summary: string
): { label: string; value: string; done?: boolean }[] {
  const pick = (names: string[], max = 3) =>
    names
      .map((n) => skills.find((s) => s.name.toLowerCase() === n)?.name)
      .filter((n): n is string => Boolean(n))
      .slice(0, max);
  const databases = skills.filter((s) => s.category === "DATABASE").map((s) => s.name).slice(0, 2);
  const rows = [
    { label: "→ frontend  ", value: pick(FRONTEND) },
    { label: "→ backend   ", value: pick(BACKEND) },
    { label: "→ database  ", value: databases },
    { label: "→ deploy    ", value: pick(DEPLOY, 3) },
  ]
    .filter((r) => r.value.length > 0)
    .map((r) => ({ label: r.label, value: r.value.join(" · ") }));
  return [...rows, { label: "✓ shipped   ", value: summary, done: true }];
}

/** True for developer / engineer titles, which get build-flavoured copy. */
export function isBuilder(title: string | null | undefined): boolean {
  return /develop|engineer|programmer|coder/i.test(title ?? "");
}

/** Best-effort IANA zone from a free-text location; null when unknown. */
export function zoneFor(location: string | null | undefined): { zone: string; label: string } | null {
  const l = location?.toLowerCase() ?? "";
  if (l.includes("nigeria")) return { zone: "Africa/Lagos", label: "WAT" };
  if (l.includes("ghana")) return { zone: "Africa/Accra", label: "GMT" };
  if (l.includes("kenya")) return { zone: "Africa/Nairobi", label: "EAT" };
  if (l.includes("south africa")) return { zone: "Africa/Johannesburg", label: "SAST" };
  if (l.includes("united kingdom") || l.includes("london")) return { zone: "Europe/London", label: "UK" };
  return null;
}

/** The profile's social links that are filled in, with short labels. */
export function profileSocials(
  profile: { github?: string | null; linkedin?: string | null; twitter?: string | null; instagram?: string | null; dribbble?: string | null } | null
): { label: string; href: string }[] {
  return [
    { label: "GitHub", href: profile?.github },
    { label: "LinkedIn", href: profile?.linkedin },
    { label: "X", href: profile?.twitter },
    { label: "Instagram", href: profile?.instagram },
    { label: "Dribbble", href: profile?.dribbble },
  ].filter((x): x is { label: string; href: string } => Boolean(x.href?.trim()));
}

// Logos that are black or near-black, mapped to their Simple Icons slug.
const DARK_LOGOS: Record<string, string> = {
  github: "github",
  express: "express",
  wordpress: "wordpress",
  render: "render",
  vercel: "vercel",
  nextjs: "nextdotjs",
  nextdotjs: "nextdotjs",
  notion: "notion",
  prisma: "prisma",
  threejs: "threedotjs",
  threedotjs: "threedotjs",
  apple: "apple",
};

/**
 * A skill icon that stays visible on a dark panel: known dark logos switch to
 * a white Simple Icons version; monochrome jsdelivr icons get inverted.
 */
export function iconOnDark(url: string): { src: string; invert: boolean } {
  if (url.startsWith("https://cdn.jsdelivr.net/npm/simple-icons")) return { src: url, invert: true };
  const slug =
    url.match(/devicon\/icons\/([^/]+)\//)?.[1] ?? url.match(/^https:\/\/cdn\.simpleicons\.org\/([^/]+)\/?$/)?.[1];
  const white = slug ? DARK_LOGOS[slug] : undefined;
  return white ? { src: `https://cdn.simpleicons.org/${white}/ffffff`, invert: false } : { src: url, invert: false };
}
