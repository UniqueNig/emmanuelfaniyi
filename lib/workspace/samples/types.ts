import { z } from "zod";

export const BUSINESS_TYPES = ["restaurant", "clinic", "salon", "shop", "business"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  restaurant: "Restaurant, café or bar",
  clinic: "Clinic, dentist or health",
  salon: "Salon, spa or barber",
  shop: "Shop or store",
  business: "Other business or service",
};

/** What the planner on the page helps a visitor do, by business type. */
export const PLANNER_KINDS = ["group", "appointment", "quote"] as const;
export type PlannerKind = (typeof PLANNER_KINDS)[number];

export const PLANNER_FOR: Record<BusinessType, PlannerKind> = {
  restaurant: "group",
  clinic: "appointment",
  salon: "appointment",
  shop: "quote",
  business: "quote",
};

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a colour like #c4381e");
const url = z.union([z.literal(""), z.url("Enter a full web address, starting with https://")]);
const text = (max: number) => z.string().trim().max(max);

export const linkSchema = z.object({ label: text(40), url });

/** Everything a sample page shows. Edited in the Studio, rendered by render.ts. */
export const sampleContentSchema = z.object({
  name: text(80).min(1, "Add the business name"),
  headline: text(90).min(1, "Add a headline"),
  lead: text(320),
  theme: z.object({ primary: hex, accent: hex }),
  logo: url,
  heroImage: url,
  images: z.array(z.url()).max(24),
  /** The "what are you looking for?" picker. */
  pickerTitle: text(80),
  highlights: z
    .array(z.object({ title: text(40).min(1), heading: text(80), text: text(220), items: z.array(text(80)).max(8), image: url }))
    .max(5),
  promises: z.array(z.object({ title: text(60).min(1), text: text(200) })).max(4),
  rating: z.object({ value: z.number().min(0).max(5), count: z.number().int().min(0) }).nullable(),
  /** The "how hot do you like it?" dial, for restaurants with spicy food. */
  spiceDial: z.boolean(),
  planner: z.object({ kind: z.enum(PLANNER_KINDS), title: text(60), lead: text(220) }),
  primaryLink: linkSchema,
  secondaryLink: linkSchema,
  contact: z.object({
    phones: z.array(text(30)).max(3),
    whatsapp: text(20),
    email: z.union([z.literal(""), z.email()]),
    address: text(160),
    mapsUrl: url,
    socials: z.array(z.object({ label: text(20), url: z.url() })).max(6),
  }),
});

export type SampleContent = z.infer<typeof sampleContentSchema>;

/** Public facts read from the business's own website. */
export type SiteFacts = {
  url: string;
  finalUrl: string;
  name: string;
  title: string;
  description: string;
  logo: string;
  images: string[];
  colors: string[];
  phones: string[];
  whatsapp: string;
  email: string;
  address: string;
  socials: { label: string; url: string }[];
  rating: { value: number; count: number } | null;
  schemaTypes: string[];
  cuisine: string[];
  headings: string[];
  sentences: string[];
  links: { order: string; book: string; menu: string };
  /** A problem a visitor would notice, such as a broken security certificate. */
  securityIssue: string;
  /** "details" when the business has no website and the owner typed the facts in. */
  source?: "website" | "details";
};

const optionalUrl = z.union([z.literal(""), z.url("Enter a full link, starting with https://")]);

/** For a business without a website: the facts the owner knows about them. */
export const detailsSchema = z.object({
  name: z.string().trim().min(1, "Add the business name").max(80),
  businessType: z.enum(BUSINESS_TYPES),
  city: z.string().trim().max(80).default(""),
  country: z.string().trim().max(60).default(""),
  phone: z.string().trim().max(30).default(""),
  whatsapp: z.string().trim().max(20).default(""),
  email: z.union([z.literal(""), z.email("That email doesn't look right")]).default(""),
  address: z.string().trim().max(160).default(""),
  mapsUrl: optionalUrl.default(""),
  socialUrl: optionalUrl.default(""),
  /** One per line: dishes, services or products. */
  offers: z.string().trim().max(1500).default(""),
  /** What makes them special, in the owner's words. */
  about: z.string().trim().max(800).default(""),
  images: z.array(z.url()).max(8).default([]),
  color: z.union([z.literal(""), z.string().regex(/^#[0-9a-f]{6}$/i, "Use a colour like #c4381e")]).default(""),
});

export type SampleDetails = z.infer<typeof detailsSchema>;

export type SampleSummary = {
  id: string;
  slug: string;
  name: string;
  businessType: string;
  status: string;
  views: number;
  updatedAt: Date;
};
