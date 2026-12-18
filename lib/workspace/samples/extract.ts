import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { SiteFacts } from "./types";

/** An error whose message is safe to show in the Studio. */
export class SiteReadError extends Error {}

const UA = "Mozilla/5.0 (compatible; EmmanuelFaniyiStudio/1.0; +https://emmanuelfaniyi.vercel.app)";
const MAX_HTML = 1_500_000;
const MAX_CSS = 400_000;

const PRIVATE_V4 = [/^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^0\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./];

/** Only public web addresses: never this server, the local network, or metadata endpoints. */
async function assertPublicHost(hostname: string) {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new SiteReadError("That address isn't a public website.");
  }
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addresses.length) throw new SiteReadError("That website couldn't be found. Check the address.");
  for (const { address } of addresses) {
    if (PRIVATE_V4.some((re) => re.test(address)) || address === "::1" || /^f[cd]/i.test(address) || /^fe80/i.test(address)) {
      throw new SiteReadError("That address isn't a public website.");
    }
  }
}

export function normaliseUrl(raw: string) {
  const value = raw.trim();
  if (!value) throw new SiteReadError("Paste the business's website address.");
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    throw new SiteReadError("That doesn't look like a website address.");
  }
  if (/(^|\.)google\.[a-z.]+$|maps\.app\.goo\.gl|goo\.gl/i.test(url.hostname)) {
    throw new SiteReadError("Paste the business's own website, not a Google Maps link.");
  }
  if (/(^|\.)(facebook|instagram|tiktok|x|twitter)\.com$/i.test(url.hostname)) {
    throw new SiteReadError("Paste the business's own website. Social pages can't be read.");
  }
  url.hash = "";
  return url;
}

async function readText(res: Response, max: number) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < max) {
    const { value, done } = await reader.read();
    if (done || !value) break;
    chunks.push(value);
    size += value.length;
  }
  await reader.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(chunks.map((c) => Buffer.from(c))).subarray(0, max));
}

function isTlsError(error: unknown) {
  const cause = (error as { cause?: { code?: string; message?: string } })?.cause;
  const code = cause?.code ?? "";
  return /CERT|SSL|TLS/i.test(code) || /certificate/i.test(cause?.message ?? "");
}

const certificateIssue = (host: string) =>
  `${host} shows a "connection not private" warning because its security certificate doesn't cover that address.`;

/** A broken certificate on the other form of the address (with or without www). */
async function probeCertificate(other: URL) {
  try {
    await assertPublicHost(other.hostname);
    await fetch(other, { method: "HEAD", headers: { "User-Agent": UA }, redirect: "manual", signal: AbortSignal.timeout(8_000), cache: "no-store" });
    return "";
  } catch (error) {
    return isTlsError(error) ? certificateIssue(other.hostname) : "";
  }
}

/** Fetch the homepage, trying the other host (with or without www) if the certificate is broken. */
async function fetchHome(url: URL): Promise<{ html: string; finalUrl: string; securityIssue: string }> {
  const other = new URL(url);
  other.hostname = url.hostname.startsWith("www.") ? url.hostname.slice(4) : `www.${url.hostname}`;
  let securityIssue = "";
  for (const candidate of [url, other]) {
    await assertPublicHost(candidate.hostname);
    try {
      const res = await fetch(candidate, {
        headers: { "User-Agent": UA, Accept: "text/html" },
        redirect: "follow",
        signal: AbortSignal.timeout(15_000),
        cache: "no-store",
      });
      if (!res.ok) continue;
      await assertPublicHost(new URL(res.url).hostname);
      const type = res.headers.get("content-type") ?? "";
      if (!/html/i.test(type)) continue;
      const html = await readText(res, MAX_HTML);
      // Customers type both forms, so check the one we didn't load too.
      if (!securityIssue && candidate === url) securityIssue = await probeCertificate(other);
      return { html, finalUrl: res.url, securityIssue };
    } catch (error) {
      if (error instanceof SiteReadError) throw error;
      if (isTlsError(error) && !securityIssue) {
        securityIssue = certificateIssue(candidate.hostname);
      }
    }
  }
  throw new SiteReadError("The website didn't load. Check the address, or try again in a minute.");
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "—", ndash: "–", hellip: "…",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", copy: "©", reg: "®", trade: "™", deg: "°", middot: "·",
  bull: "•", laquo: "«", raquo: "»", eacute: "é", egrave: "è", ecirc: "ê", aacute: "á", agrave: "à",
  acirc: "â", iacute: "í", oacute: "ó", ocirc: "ô", uacute: "ú", ccedil: "ç", ntilde: "ñ", auml: "ä",
  ouml: "ö", uuml: "ü", szlig: "ß", times: "×", pound: "£", euro: "€", cent: "¢",
};

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?)])/g, "$1")
    .trim();

const stripTags = (s: string) => decode(s.replace(/<[^>]+>/g, " "));

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(1).find((v) => v !== undefined) ?? "";
}

function meta(html: string, key: string) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if ([attr(tag, "property"), attr(tag, "name")].some((v) => v.toLowerCase() === key)) return decode(attr(tag, "content"));
  }
  return "";
}

function absolute(href: string, base: string) {
  // An empty link would otherwise resolve to the page itself.
  if (!href.trim() || href.trim().startsWith("#")) return "";
  try {
    const u = new URL(decode(href), base);
    return /^https?:$/.test(u.protocol) ? u.toString() : "";
  } catch {
    return "";
  }
}

/** JSON-LD blocks flattened into a list of objects. */
function jsonLd(html: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(visit);
    else if (node && typeof node === "object") {
      out.push(node as Record<string, unknown>);
      const graph = (node as Record<string, unknown>)["@graph"];
      if (graph) visit(graph);
    }
  };
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      visit(JSON.parse(m[1]));
    } catch {
      // Ignore broken structured data.
    }
  }
  return out;
}

const asList = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x): x is string => typeof x === "string");

// Colours of well-known apps and widgets that often appear on a business's site.
const BORROWED = new Set(["#25d366", "#128c7e", "#075e54", "#1ebe5d", "#20b858", "#1877f2", "#3b5998", "#1da1f2", "#e1306c", "#c13584", "#833ab4", "#fd1d1d", "#ff0000", "#4285f4", "#34a853", "#fbbc05", "#ea4335", "#0077b5", "#ff2d55", "#007bff", "#0d6efd", "#6c757d", "#28a745", "#198754", "#dc3545", "#ffc107", "#17a2b8", "#0dcaf0"]);

function toHex(value: string) {
  let h = value.toLowerCase().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(h) ? `#${h}` : "";
}

function isColourful(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return !(max - min < 40 || max < 50 || min > 225); // greys, near-black, near-white
}

/** Brand colours: ones the site names as its brand, then theme-color, then the most used. */
function pickColors(html: string, css: string, themeColor: string) {
  const source = html + css;
  const named = [...source.matchAll(/--[\w-]*(?:primary|brand|main|theme|accent|secondary)[\w-]*\s*:\s*#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map((m) => toHex(m[1]));
  const counts = new Map<string, number>();
  for (const m of source.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const hex = toHex(m[1]);
    if (hex) counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  for (const m of source.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/gi)) {
    const hex = "#" + m.slice(1, 4).map((n) => Math.min(255, Number(n)).toString(16).padStart(2, "0")).join("");
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const theme = toHex(themeColor);
  return [...new Set([...named, ...(theme ? [theme] : []), ...ranked])].filter((c) => c && !BORROWED.has(c) && isColourful(c)).slice(0, 6);
}

const SOCIALS: [RegExp, string][] = [
  [/instagram\.com\//i, "Instagram"],
  [/facebook\.com\//i, "Facebook"],
  [/(twitter|x)\.com\//i, "X"],
  [/tiktok\.com\//i, "TikTok"],
  [/linkedin\.com\//i, "LinkedIn"],
  [/youtube\.com\//i, "YouTube"],
];

export async function readSite(raw: string): Promise<SiteFacts> {
  const url = normaliseUrl(raw);
  const { html, finalUrl, securityIssue } = await fetchHome(url);
  const body = html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ");

  // One stylesheet from the same site, for brand colours.
  let css = (html.match(/<style\b[\s\S]*?<\/style>/gi) ?? []).join("\n");
  const sheet = (html.match(/<link\b[^>]*rel=["']?stylesheet[^>]*>/gi) ?? [])
    .map((t) => absolute(attr(t, "href"), finalUrl))
    .find((h) => h && new URL(h).hostname === new URL(finalUrl).hostname && !/bootstrap|font-?awesome|animate|swiper|slick|owl/i.test(h));
  if (sheet) {
    try {
      const res = await fetch(sheet, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8_000), cache: "no-store" });
      if (res.ok) css += "\n" + (await readText(res, MAX_CSS));
    } catch {
      // Colours are a nice-to-have.
    }
  }

  const ld = jsonLd(html);
  const business = ld.find((n) => asList(n["@type"]).some((t) => !/WebSite|WebPage|BreadcrumbList|Organization$|ImageObject|SearchAction/i.test(t))) ?? ld[0] ?? {};
  const schemaTypes = [...new Set(ld.flatMap((n) => asList(n["@type"])))];
  const addressNode = business.address as Record<string, unknown> | string | undefined;
  const address =
    typeof addressNode === "string"
      ? addressNode
      : addressNode
        ? [addressNode.streetAddress, addressNode.addressLocality, addressNode.addressCountry].filter((x) => typeof x === "string").join(", ")
        : "";
  const ratingNode = business.aggregateRating as Record<string, unknown> | undefined;
  const ratingValue = Number(ratingNode?.ratingValue);
  const ratingCount = Number(ratingNode?.reviewCount ?? ratingNode?.ratingCount);

  const anchors = [...body.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)].map((m) => ({ href: attr(m[0], "href"), text: stripTags(m[0]).slice(0, 80) }));
  const hrefs = anchors.map((a) => a.href);
  const phones = [
    ...new Set([
      ...hrefs.filter((h) => /^tel:/i.test(h)).map((h) => decodeURIComponent(h.slice(4)).replace(/[^\d+]/g, "")),
      ...asList(business.telephone).map((t) => t.replace(/[^\d+]/g, "")),
    ]),
  ]
    .filter((p) => p.replace(/\D/g, "").length >= 7)
    .slice(0, 3);
  const whatsapp = (hrefs.find((h) => /wa\.me\/|api\.whatsapp\.com\/send/i.test(h)) ?? "").match(/(?:wa\.me\/|phone=)(\d{7,15})/)?.[1] ?? "";
  const email =
    decode(hrefs.find((h) => /^mailto:/i.test(h))?.slice(7).split("?")[0] ?? "") ||
    asList(business.email)[0] ||
    "";

  const socials: { label: string; url: string }[] = [];
  for (const h of [...hrefs, ...asList(business.sameAs)]) {
    const abs = absolute(h, finalUrl);
    const hit = SOCIALS.find(([re]) => re.test(abs));
    if (hit && !socials.some((s) => s.label === hit[1]) && !/sharer|share\?|intent\//i.test(abs)) socials.push({ label: hit[1], url: abs });
  }

  // Prefer the visible link text; an address can contain a word by accident.
  const pageUrl = finalUrl.split("#")[0];
  const usable = (a: { href: string }) => {
    const abs = absolute(a.href, finalUrl);
    return abs && abs.split("#")[0] !== pageUrl && !/^(tel|mailto):/i.test(a.href) ? abs : "";
  };
  const linkFor = (re: RegExp) => {
    const byText = anchors.find((x) => re.test(x.text) && usable(x));
    const byHref = anchors.find((x) => re.test(new URL(absolute(x.href, finalUrl) || "https://x.invalid").pathname) && usable(x));
    const a = byText ?? byHref;
    return a ? usable(a) : "";
  };

  const logo =
    absolute(asList(business.logo)[0] ?? "", finalUrl) ||
    absolute(attr((body.match(/<img\b[^>]*(?:logo)[^>]*>/i) ?? [""])[0], "src"), finalUrl) ||
    absolute(attr((html.match(/<link\b[^>]*rel=["']?apple-touch-icon[^>]*>/i) ?? [""])[0], "href"), finalUrl);

  const images = [
    ...new Set(
      [
        meta(html, "og:image"),
        ...asList(business.image),
        ...[...body.matchAll(/<img\b[^>]*>/gi)].flatMap((m) => [attr(m[0], "src"), attr(m[0], "data-src")]),
      ]
        .map((src) => absolute(src, finalUrl))
        .filter((src) => src && /\.(jpe?g|png|webp)(\?|$)/i.test(src) && !/logo|icon|favicon|sprite|avatar|placeholder|blank|pixel|flag|payment|badge/i.test(src)),
    ),
  ].slice(0, 24);

  const headings = [...body.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((m) => stripTags(m[1])).filter((h) => h.length > 2 && h.length < 90);
  const sentences = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((p) => p.length > 40 && p.length < 400 && !/cookie|copyright|©|all rights reserved/i.test(p))
    .slice(0, 14);

  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? ["", ""])[1]);
  const name =
    (typeof business.name === "string" && business.name) ||
    meta(html, "og:site_name") ||
    title.split(/\s[|–—-]\s/)[0] ||
    new URL(finalUrl).hostname.replace(/^www\./, "");

  // Photos linked through the address with the broken certificate won't load
  // in browsers; point them at the address that works.
  const working = new URL(finalUrl).hostname;
  const broken = working.startsWith("www.") ? working.slice(4) : `www.${working}`;
  const fixHost = (src: string) => {
    if (!securityIssue || !src) return src;
    try {
      const u = new URL(src);
      if (u.hostname === broken) u.hostname = working;
      return u.toString();
    } catch {
      return src;
    }
  };

  return {
    url: url.toString(),
    finalUrl,
    name: decode(name).slice(0, 80),
    title: title.slice(0, 160),
    description: (meta(html, "description") || meta(html, "og:description") || (typeof business.description === "string" ? business.description : "")).slice(0, 320),
    logo: fixHost(logo),
    images: [...new Set(images.map(fixHost))],
    colors: pickColors(html, css, meta(html, "theme-color")),
    phones,
    whatsapp,
    email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : "",
    address: decode(address).slice(0, 160),
    socials: socials.slice(0, 6),
    rating: ratingValue > 0 && ratingValue <= 5 ? { value: Math.round(ratingValue * 10) / 10, count: Number.isFinite(ratingCount) ? ratingCount : 0 } : null,
    schemaTypes,
    cuisine: asList(business.servesCuisine).slice(0, 8),
    headings: [...new Set(headings)].slice(0, 30),
    sentences,
    links: {
      order: linkFor(/\border\b/i),
      book: linkFor(/\b(book|reserv|appointment)/i),
      menu: linkFor(/\bmenu\b/i),
    },
    securityIssue,
  };
}
