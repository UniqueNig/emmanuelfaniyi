"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ownerAction } from "@/lib/workspace/owner";
import { buildContent, factsFromDetails, guessType, slugFrom } from "@/lib/workspace/samples/build";
import { readSite, SiteReadError } from "@/lib/workspace/samples/extract";
import { createSample, deleteSample, findSample, isSlugFree, SLUG_RE, uniqueSlug, updateSample } from "@/lib/workspace/samples/store";
import { BUSINESS_TYPES, detailsSchema, sampleContentSchema } from "@/lib/workspace/samples/types";
import type { ActionResult } from "@/lib/workspace/types";

const refresh = () => revalidatePath("/studio/samples", "layout");

const buildSchema = z.object({
  url: z.string().trim().min(1, "Paste the business's website address.").max(500),
  businessType: z.union([z.literal("auto"), z.enum(BUSINESS_TYPES)]),
});

/** Reads the business's site and saves a draft sample ready to review. */
export async function buildSample(raw: z.input<typeof buildSchema>): Promise<ActionResult<{ id: string }>> {
  return ownerAction(async (userId) => {
    const input = buildSchema.safeParse(raw);
    if (!input.success) return { ok: false, message: input.error.issues[0]?.message ?? "Check the form." };
    let facts;
    try {
      facts = await readSite(input.data.url);
    } catch (error) {
      if (error instanceof SiteReadError) return { ok: false, message: error.message };
      throw error;
    }
    const type = input.data.businessType === "auto" ? guessType(facts) : input.data.businessType;
    const content = await buildContent(facts, type);
    const slug = await uniqueSlug(slugFrom(facts.name));
    const row = await createSample(userId, { slug, businessType: type, sourceUrl: facts.finalUrl, content, facts });
    refresh();
    return { ok: true, data: { id: row.id } };
  });
}

/** For a business without a website: builds a draft from the details you know. */
export async function buildSampleFromDetails(raw: z.input<typeof detailsSchema>): Promise<ActionResult<{ id: string }>> {
  return ownerAction(async (userId) => {
    const input = detailsSchema.safeParse(raw);
    if (!input.success) return { ok: false, message: input.error.issues[0]?.message ?? "Check the form." };
    const facts = factsFromDetails(input.data);
    const content = await buildContent(facts, input.data.businessType);
    const slug = await uniqueSlug(slugFrom(facts.name));
    const row = await createSample(userId, {
      slug,
      businessType: input.data.businessType,
      sourceUrl: facts.url,
      content,
      facts,
    });
    refresh();
    return { ok: true, data: { id: row.id } };
  });
}

const saveSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(SLUG_RE, "Use lowercase letters, numbers and dashes, like kurry-kingdom.").max(60),
  businessType: z.enum(BUSINESS_TYPES),
  content: sampleContentSchema,
});

export async function saveSample(id: string, raw: unknown): Promise<ActionResult<{ slug: string }>> {
  return ownerAction(async (userId) => {
    const input = saveSchema.safeParse(raw);
    if (!input.success) {
      const issue = input.error.issues[0];
      return { ok: false, message: issue ? `${issue.path.join(" › ") || "Form"}: ${issue.message}` : "Check the form." };
    }
    if (!(await findSample(userId, id))) return { ok: false, message: "That sample no longer exists." };
    if (!(await isSlugFree(input.data.slug, id))) return { ok: false, message: "That web address is already used by another sample." };
    await updateSample(userId, id, input.data);
    refresh();
    return { ok: true, data: { slug: input.data.slug } };
  });
}

export async function setSampleStatus(id: string, status: "draft" | "published"): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    if (status !== "draft" && status !== "published") return { ok: false, message: "Unknown status." };
    if (!(await findSample(userId, id))) return { ok: false, message: "That sample no longer exists." };
    await updateSample(userId, id, { status });
    refresh();
    return { ok: true, data: undefined };
  });
}

/** Writes the wording again from the facts already read, keeping colours, photos and links. */
export async function rewriteSample(id: string): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const sample = await findSample(userId, id);
    if (!sample) return { ok: false, message: "That sample no longer exists." };
    const type = sample.businessType as (typeof BUSINESS_TYPES)[number];
    const fresh = await buildContent(sample.facts, type);
    const content = {
      ...sample.content,
      headline: fresh.headline,
      lead: fresh.lead,
      pickerTitle: fresh.pickerTitle,
      highlights: fresh.highlights.map((h, i) => ({ ...h, image: sample.content.highlights[i]?.image ?? h.image })),
      promises: fresh.promises,
      planner: { ...sample.content.planner, title: fresh.planner.title, lead: fresh.planner.lead },
    };
    await updateSample(userId, id, { content: sampleContentSchema.parse(content) });
    refresh();
    return { ok: true, data: undefined };
  });
}

export async function removeSample(id: string): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    await deleteSample(userId, id);
    refresh();
    return { ok: true, data: undefined };
  });
}

