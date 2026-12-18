import "server-only";
import { z } from "zod";
import { hasGemini, writeJson } from "@/lib/workspace/gemini";
import { PLANNER_FOR, type BusinessType, type SampleContent, type SampleDetails, type SiteFacts } from "./types";

const SOCIAL_LABELS: [RegExp, string][] = [
  [/instagram\.com/i, "Instagram"],
  [/facebook\.com/i, "Facebook"],
  [/(twitter|x)\.com/i, "X"],
  [/tiktok\.com/i, "TikTok"],
  [/linkedin\.com/i, "LinkedIn"],
];

/** Facts for a business without a website, from what the owner typed in. */
export function factsFromDetails(d: SampleDetails): SiteFacts {
  const offers = d.offers.split("\n").map((x) => x.replace(/^[-•*\s]+/, "").trim()).filter(Boolean).slice(0, 20);
  const place = [d.city, d.country].filter(Boolean).join(", ");
  const social = SOCIAL_LABELS.find(([re]) => re.test(d.socialUrl));
  const digits = d.whatsapp.replace(/\D/g, "") || (d.phone.trim().startsWith("+") ? d.phone.replace(/\D/g, "") : "");
  return {
    url: d.mapsUrl || d.socialUrl || "",
    finalUrl: d.mapsUrl || d.socialUrl || "",
    name: d.name,
    title: [d.name, place].filter(Boolean).join(", "),
    description: d.about,
    logo: "",
    images: d.images,
    colors: d.color ? [d.color.toLowerCase()] : [],
    phones: d.phone ? [d.phone] : [],
    whatsapp: digits,
    email: d.email,
    address: d.address || place,
    socials: social && d.socialUrl ? [{ label: social[1], url: d.socialUrl }] : [],
    rating: null,
    schemaTypes: [],
    cuisine: [],
    headings: offers,
    sentences: d.about ? d.about.split(/(?<=[.!?])\s+/).filter(Boolean) : [],
    links: { order: "", book: "", menu: "" },
    securityIssue: "",
    source: "details",
  };
}

/** Guess the business type from its structured data and its own words. */
export function guessType(facts: SiteFacts): BusinessType {
  const types = facts.schemaTypes.join(" ").toLowerCase();
  const words = [facts.title, facts.description, ...facts.headings].join(" ").toLowerCase();
  if (/restaurant|foodestablishment|cafe|bakery|barorpub/.test(types) || facts.cuisine.length) return "restaurant";
  if (/medical|dentist|hospital|physician|clinic|pharmacy/.test(types)) return "clinic";
  if (/beautysalon|hairsalon|dayspa|healthandbeauty|nailsalon/.test(types)) return "salon";
  if (/store|shop/.test(types)) return "shop";
  if (/\b(menu|dine|dining|restaurant|cuisine|chef|lunch|dinner|takeaway)\b/.test(words)) return "restaurant";
  if (/\b(clinic|dental|dentist|medical|doctor|patients?|hospital|health ?care|physio)/.test(words)) return "clinic";
  if (/\b(salon|spa|barber|nails?|hair|beauty|lashes|makeup)\b/.test(words)) return "salon";
  if (/\b(shop|store|buy|products?|cart|delivery)\b/.test(words)) return "shop";
  return "business";
}

// Starting palettes when a site has no usable brand colour.
const DEFAULT_THEME: Record<BusinessType, { primary: string; accent: string }> = {
  restaurant: { primary: "#f2b31b", accent: "#2e5b3c" },
  clinic: { primary: "#cfe8e4", accent: "#1d4e5f" },
  salon: { primary: "#f3d6cf", accent: "#5b2a3a" },
  shop: { primary: "#ffd45c", accent: "#1f3a5f" },
  business: { primary: "#dfe8ff", accent: "#23305f" },
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
export function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const darken = (hex: string, amount: number) =>
  "#" + rgb(hex).map((c) => Math.round(c * (1 - amount) * 255).toString(16).padStart(2, "0")).join("");

/** A bright brand colour for the hero field and a deep one for contrast bands. */
function themeFrom(facts: SiteFacts, type: BusinessType) {
  const colors = facts.colors.filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const bright = colors.find((c) => luminance(c) > 0.3);
  const deep = colors.find((c) => luminance(c) < 0.12);
  const fallback = DEFAULT_THEME[type];
  const primary = bright ?? fallback.primary;
  let accent = deep ?? (colors[0] && colors[0] !== primary ? colors[0] : fallback.accent);
  while (luminance(accent) > 0.12) accent = darken(accent, 0.2);
  return { primary, accent };
}

const copySchema = z.object({
  headline: z.string().describe("4 to 8 words. Their strongest real promise, said plainly. No exclamation marks."),
  lead: z.string().describe("One or two sentences, under 45 words, from their own facts."),
  pickerTitle: z.string().describe("A friendly question that invites browsing, e.g. 'What are you in the mood for?'"),
  highlights: z
    .array(
      z.object({
        title: z.string().describe("1 to 3 words, a tab label"),
        heading: z.string().describe("Up to 7 words"),
        text: z.string().describe("One sentence, under 25 words"),
        items: z.array(z.string()).describe("2 to 5 real dishes, services or products named on their site"),
      }),
    )
    .describe("3 or 4 groups of what they offer"),
  promises: z.array(z.object({ title: z.string().describe("2 to 5 words, ends with a full stop"), text: z.string().describe("One sentence") })).describe("3 or 4 real promises or strengths"),
  plannerTitle: z.string(),
  plannerLead: z.string().describe("One sentence on what the planner does for the visitor"),
});

const PLANNER_COPY: Record<string, { title: string; lead: string }> = {
  group: {
    title: "Bringing a group?",
    lead: "Tell us who's coming and when. Smaller tables book online; bigger groups and catering go straight to our team on WhatsApp, already written for you.",
  },
  appointment: {
    title: "Book an appointment",
    lead: "Choose what you need and when suits you. Your request goes straight to our team on WhatsApp, already written.",
  },
  quote: {
    title: "Ask for a quote",
    lead: "Tell us what you need and when. Your request goes straight to our team, already written.",
  },
};

const DANGLING = /\s+(of|and|&|the|for|in|at|with|to|a|an|from|our|your)$/i;

/** A tab label of up to three whole words, never ending on "of", "&" and the like. */
function shortLabel(heading: string) {
  let label = heading.split(/\s+/).slice(0, 3).join(" ").replace(/[,:;–—-]+$/, "");
  while (DANGLING.test(label)) label = label.replace(DANGLING, "");
  return label || heading.split(/\s+/)[0];
}

/** Copy without Gemini: built only from the site's own headings and sentences. */
function plainCopy(facts: SiteFacts, type: BusinessType): z.infer<typeof copySchema> {
  const kind = PLANNER_FOR[type];
  if (facts.source === "details") {
    return {
      headline: facts.name,
      lead: facts.description || `${facts.name}${facts.address ? `, ${facts.address}` : ""}.`,
      pickerTitle: type === "restaurant" ? "What are you in the mood for?" : "What are you looking for?",
      highlights: facts.headings.length
        ? [{ title: "What we offer", heading: "What we offer", text: facts.sentences[0] ?? "", items: facts.headings.slice(0, 8) }]
        : [],
      promises: facts.sentences.slice(0, 3).map((s) => ({ title: `${s.split(/[,.]/)[0].split(" ").slice(0, 4).join(" ")}.`, text: s.split(" ").length <= 6 ? "" : s })),
      plannerTitle: PLANNER_COPY[kind].title,
      plannerLead: PLANNER_COPY[kind].lead,
    };
  }
  const groups = facts.headings.filter((h) => h.split(" ").length <= 6 && !/\d/.test(h) && !/welcome|contact|about|copyright|follow|news|blog|event|newsletter|subscribe/i.test(h)).slice(0, 4);
  return {
    headline: facts.headings[0]?.slice(0, 80) || facts.name,
    lead: facts.description || facts.sentences[0] || "",
    pickerTitle: type === "restaurant" ? "What are you in the mood for?" : "What are you looking for?",
    highlights: (groups.length ? groups : ["What we offer"]).map((h, i) => ({
      title: shortLabel(h),
      heading: h,
      text: facts.sentences[i + 1] ?? "",
      items: [],
    })),
    promises: facts.sentences
      // Skip addresses and shouting; keep plain statements about the business.
      .filter((x) => x.length < 160 && x !== x.toUpperCase() && !/\b(road|street|close|avenue|ave|crescent|lane|plot|p\.?o\.? box)\b/i.test(x))
      .slice(0, 3)
      .map((s) => ({ title: `${s.split(/[,.]/)[0].split(" ").slice(0, 4).join(" ")}.`, text: s.split(" ").length <= 6 ? "" : s })),
    plannerTitle: PLANNER_COPY[kind].title,
    plannerLead: PLANNER_COPY[kind].lead,
  };
}

const SYSTEM = `You write the copy for a concept homepage that a web developer will show to a local business as a pitch.
Rules:
- Use only facts from the business's own website text provided. Never invent dishes, services, prices, awards, reviews, years, staff or numbers.
- Write as the business, speaking to its customers ("we", "you"). Warm, specific, plain words. Sentence case. No exclamation marks, no emoji.
- Name real items from their site in highlights.items. If there aren't enough, use fewer items rather than inventing.
- Highlights are 3 or 4 groups of what they offer, each with a short tab title.`;

export async function writeCopy(facts: SiteFacts, type: BusinessType) {
  if (!hasGemini()) return plainCopy(facts, type);
  const kind = PLANNER_FOR[type];
  const input = [
    facts.source === "details"
      ? "This business has no website yet. The facts below were noted by the developer from their listing and conversations. Headings are the things they offer."
      : "",
    `Business type: ${type}. Planner: ${kind} (${PLANNER_COPY[kind].title}).`,
    `Name: ${facts.name}`,
    `Page title: ${facts.title}`,
    `Description: ${facts.description}`,
    facts.cuisine.length ? `Cuisine: ${facts.cuisine.join(", ")}` : "",
    facts.rating ? `Rating: ${facts.rating.value} from ${facts.rating.count} reviews` : "",
    `Headings on their site:\n${facts.headings.join("\n")}`,
    `Sentences on their site:\n${facts.sentences.join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  try {
    return await writeJson(SYSTEM, input, copySchema);
  } catch (error) {
    console.error("[samples] copy fell back to plain text", error instanceof Error ? error.message : error);
    return plainCopy(facts, type);
  }
}

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

/** Everything the page needs, ready to edit. */
export async function buildContent(facts: SiteFacts, type: BusinessType): Promise<SampleContent> {
  const copy = await writeCopy(facts, type);
  const theme = themeFrom(facts, type);
  // Restaurants: cut-out dish photos (transparent PNGs) make the best hero.
  const cutouts = facts.images.filter((src) => /\.png(\?|$)/i.test(src));
  const images = type === "restaurant" && cutouts.length ? [...cutouts, ...facts.images.filter((s) => !cutouts.includes(s))] : facts.images;
  const whatsapp = facts.whatsapp || "";
  const primaryLink =
    type === "restaurant" && facts.links.order
      ? { label: "Order for delivery", url: facts.links.order }
      : facts.links.book
        ? { label: type === "restaurant" ? "Reserve a table" : "Book now", url: facts.links.book }
        : whatsapp
          ? { label: "Message us on WhatsApp", url: `https://wa.me/${whatsapp}` }
          : { label: "", url: "" };
  const secondaryLink =
    type === "restaurant" && facts.links.book && primaryLink.url !== facts.links.book
      ? { label: "Reserve a table", url: facts.links.book }
      : facts.links.menu
        ? { label: type === "restaurant" ? "See the menu" : "See what we offer", url: facts.links.menu }
        : { label: "", url: "" };

  return {
    name: cut(facts.name, 80),
    headline: cut(copy.headline, 90),
    lead: cut(copy.lead, 320),
    theme,
    logo: facts.logo,
    heroImage: images[0] ?? "",
    images,
    pickerTitle: cut(copy.pickerTitle, 80),
    highlights: copy.highlights.slice(0, 5).map((h, i) => ({
      title: cut(h.title, 40),
      heading: cut(h.heading, 80),
      text: cut(h.text, 220),
      items: h.items.slice(0, 8).map((x) => cut(x, 80)),
      image: images[i + 1] ?? images[0] ?? "",
    })),
    promises: copy.promises.slice(0, 4).map((p) => ({ title: cut(p.title, 60), text: cut(p.text, 200) })),
    rating: facts.rating,
    spiceDial:
      type === "restaurant" &&
      /indian|thai|mexican|sichuan|szechuan|korean|ethiopian|caribbean|nigerian|ghanaian|west african|jollof|suya|curry|spic/i.test(
        [facts.cuisine.join(" "), facts.description, ...facts.headings, ...facts.sentences].join(" "),
      ),
    planner: { kind: PLANNER_FOR[type], title: cut(copy.plannerTitle, 60), lead: cut(copy.plannerLead, 220) },
    primaryLink,
    secondaryLink,
    contact: {
      phones: facts.phones.slice(0, 3),
      whatsapp,
      email: facts.email,
      address: facts.address,
      mapsUrl:
        facts.source === "details" && /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(facts.url)
          ? facts.url
          : facts.address
            ? `https://maps.google.com/?q=${encodeURIComponent(`${facts.name} ${facts.address}`)}`
            : "",
      socials: facts.socials,
    },
  };
}

/** A clean web address from the business name, e.g. "kurry-kingdom". */
export function slugFrom(name: string) {
  return (
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/(restaurant|ltd|limited|llc|inc)\b/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40)
      .replace(/^-|-$/g, "") || "sample"
  );
}
