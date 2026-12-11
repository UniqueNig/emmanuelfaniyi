import { z } from "zod";

// Shared by the Studio's server code and its forms. No server-only imports here.

// ─── Social content ───────────────────────────────────────────────────────

export const PLATFORMS = ["linkedin", "facebook", "x", "instagram"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABEL: Record<Platform, string> = {
  linkedin: "LinkedIn",
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
};

/** Starting times (Lagos). Editable in Studio settings. */
export const DEFAULT_POST_TIMES: Record<Platform, string> = {
  linkedin: "08:00",
  facebook: "12:30",
  x: "17:00",
  instagram: "19:00",
};

export const captionsSchema = z.object({
  linkedin: z.string().trim().min(1),
  facebook: z.string().trim().min(1),
  x: z.string().trim().min(1),
  instagram: z.string().trim().min(1),
});
export type Captions = z.infer<typeof captionsSchema>;

/** Comments the owner posts under their own post, in order. Short enough for X. */
export const commentsSchema = z.array(z.string().trim().min(1)).max(5);

export const MEDIA_TYPES = ["graphic", "screenshot", "photo", "video"] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const MEDIA_LABEL: Record<MediaType, string> = {
  graphic: "Graphic",
  screenshot: "Project picture",
  photo: "Your own photo",
  video: "Video",
};

export const mediaSchema = z.object({
  type: z.enum(MEDIA_TYPES),
  /** What to use or shoot, in one or two sentences. */
  brief: z.string().trim().min(1),
  /** Text on the downloadable graphic (the cover, for videos). */
  headline: z.string().trim().min(1),
  /** A closing question under the headline. */
  ask: z.string().trim().nullish(),
  points: z.array(z.string().trim().min(1)).max(4).default([]),
  /** Project whose picture goes on the graphic. */
  projectSlug: z.string().trim().nullish(),
  /** Shows assets/posts/<name>-before.jpg and -after.jpg on the graphic. */
  beforeAfter: z.string().regex(/^[a-z0-9-]+$/).nullish(),
  /** Scores out of 100 before and after a change, drawn as rings like a PageSpeed report. */
  scores: z
    .array(z.object({ label: z.string().trim().min(1), before: z.number().int().min(0).max(100), after: z.number().int().min(0).max(100) }))
    .max(4)
    .optional(),
  /**
   * Finished pictures made outside the Studio, one per size, on Cloudinary. Shown in place of the drawn
   * graphic, for pictures that can't live in this public repo (like someone else's screenshot).
   */
  images: z
    .object({
      portrait: z.string().url().optional(),
      square: z.string().url().optional(),
      wide: z.string().url().optional(),
    })
    .optional(),
  /** Video only: what to show and what to say, shot by shot. */
  shots: z.array(z.object({ show: z.string().trim(), say: z.string().trim() })).max(8).default([]),
});
export type Media = z.infer<typeof mediaSchema>;

export const GRAPHIC_SIZES = {
  portrait: { width: 1080, height: 1350, label: "Portrait", use: "Instagram and Facebook" },
  square: { width: 1080, height: 1080, label: "Square", use: "LinkedIn, or anywhere" },
  wide: { width: 1600, height: 900, label: "Wide", use: "X" },
} as const;
export type GraphicSize = keyof typeof GRAPHIC_SIZES;

// ─── Proposals and invoices ───────────────────────────────────────────────

export const CURRENCIES = ["NGN", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type DocKind = "proposal" | "invoice";
export const DOC_STATUSES = {
  proposal: ["draft", "sent", "accepted", "declined"],
  invoice: ["draft", "sent", "paid"],
} as const satisfies Record<DocKind, readonly string[]>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");
const optionalText = z.string().trim().max(4000).optional().default("");

export const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Describe each item").max(300),
  quantity: z.coerce.number().positive("Quantity must be above zero").max(100_000),
  rate: z.coerce.number().min(0, "Price can't be negative").max(1_000_000_000),
});
export type LineItem = z.infer<typeof lineItemSchema>;

export const proposalBodySchema = z.object({
  intro: z.string().trim().max(4000).default(""),
  included: z.array(z.string().trim().min(1).max(400)).max(20).default([]),
  steps: z
    .array(z.object({ title: z.string().trim().min(1).max(120), detail: z.string().trim().max(600), when: z.string().trim().max(60).default("") }))
    .max(10)
    .default([]),
  work: z
    .array(z.object({ title: z.string().trim().min(1).max(160), detail: z.string().trim().max(400), url: z.string().trim().max(300).default("") }))
    .max(5)
    .default([]),
});
export type ProposalBody = z.infer<typeof proposalBodySchema>;

export const documentSchema = z.object({
  clientName: z.string().trim().min(1, "Who is it for?").max(120),
  clientCompany: optionalText,
  clientEmail: z.union([z.literal(""), z.email("That email doesn't look right")]).default(""),
  clientPhone: optionalText,
  title: z.string().trim().min(1, "Give it a title").max(160),
  currency: z.enum(CURRENCIES),
  items: z.array(lineItemSchema).min(1, "Add at least one item").max(30),
  body: proposalBodySchema.nullable().default(null),
  notes: optionalText,
  terms: optionalText,
  depositPercent: z.coerce.number().int().min(0).max(100).nullable().default(null),
  issueDate: isoDate,
  dueDate: isoDate,
});
export type DocumentInput = z.infer<typeof documentSchema>;

export const settingsSchema = z.object({
  bankName: optionalText,
  accountName: optionalText,
  accountNumber: optionalText,
  usdDetails: optionalText,
  depositPercent: z.coerce.number().int().min(0).max(100),
  invoiceDueDays: z.coerce.number().int().min(0).max(365),
  proposalValidDays: z.coerce.number().int().min(1).max(365),
  terms: optionalText,
  voiceNotes: optionalText,
  postTimes: z.object({
    linkedin: z.string().regex(/^\d{2}:\d{2}$/),
    facebook: z.string().regex(/^\d{2}:\d{2}$/),
    x: z.string().regex(/^\d{2}:\d{2}$/),
    instagram: z.string().regex(/^\d{2}:\d{2}$/),
  }),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

/** What every Studio action returns. */
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; message: string };
