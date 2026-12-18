import "server-only";
import { prisma } from "@/lib/prisma";
import { sampleContentSchema, type SampleContent, type SampleSummary, type SiteFacts } from "./types";

/** Addresses already taken by real pages under /samples. */
const RESERVED = new Set(["kurry-kingdom", "new", "index"]);

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function listSamples(userId: string): Promise<SampleSummary[]> {
  return prisma.clientSample.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { id: true, slug: true, name: true, businessType: true, status: true, views: true, updatedAt: true },
  });
}

export async function findSample(userId: string, id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const row = await prisma.clientSample.findFirst({ where: { id, userId } });
  if (!row) return null;
  return { ...row, content: sampleContentSchema.parse(row.content), facts: row.facts as unknown as SiteFacts };
}

export async function findSampleBySlug(slug: string) {
  if (!SLUG_RE.test(slug)) return null;
  const row = await prisma.clientSample.findFirst({ where: { slug } });
  if (!row) return null;
  const content = sampleContentSchema.safeParse(row.content);
  return content.success ? { ...row, content: content.data } : null;
}

export async function isSlugFree(slug: string, exceptId?: string) {
  if (RESERVED.has(slug)) return false;
  const taken = await prisma.clientSample.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  return !taken;
}

/** The base slug, or base-2, base-3… if it's taken. */
export async function uniqueSlug(base: string) {
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (await isSlugFree(slug)) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function createSample(userId: string, input: { slug: string; businessType: string; sourceUrl: string; content: SampleContent; facts: SiteFacts }) {
  return prisma.clientSample.create({
    data: {
      userId,
      slug: input.slug,
      name: input.content.name,
      businessType: input.businessType,
      sourceUrl: input.sourceUrl,
      content: input.content,
      facts: input.facts,
    },
    select: { id: true },
  });
}

export async function updateSample(userId: string, id: string, data: { slug?: string; content?: SampleContent; status?: string; businessType?: string }) {
  await prisma.clientSample.updateMany({
    where: { id, userId },
    data: { ...data, ...(data.content ? { name: data.content.name } : {}) },
  });
}

export async function deleteSample(userId: string, id: string) {
  await prisma.clientSample.deleteMany({ where: { id, userId } });
}

export async function countView(id: string) {
  await prisma.clientSample.update({ where: { id }, data: { views: { increment: 1 } } }).catch(() => {});
}
