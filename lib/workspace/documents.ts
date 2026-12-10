import "server-only";
import type { ClientDocument, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/data/profile";
import { portfolioUrl } from "@/lib/seo";
import { addDays, parsePrice, share, today, total } from "./format";
import { getSettings } from "./owner";
import { PRESETS } from "./presets";
import {
  lineItemSchema,
  proposalBodySchema,
  type Currency,
  type DocKind,
  type DocumentInput,
  type LineItem,
  type ProposalBody,
} from "./types";

/** A stored document with its Json fields typed. */
export type StudioDoc = Omit<ClientDocument, "items" | "body" | "kind" | "currency"> & {
  kind: DocKind;
  currency: Currency;
  items: LineItem[];
  body: ProposalBody | null;
  total: number;
};

function parse(row: ClientDocument): StudioDoc {
  const items = z.array(lineItemSchema).parse(row.items);
  return {
    ...row,
    kind: row.kind as DocKind,
    currency: row.currency as Currency,
    items,
    body: row.body ? proposalBodySchema.parse(row.body) : null,
    total: total(items),
  };
}

export const isOverdue = (d: Pick<StudioDoc, "kind" | "status" | "dueDate">) =>
  d.kind === "invoice" && d.status === "sent" && d.dueDate < today();

export async function listDocuments(userId: string, kind?: DocKind): Promise<StudioDoc[]> {
  const rows = await prisma.clientDocument.findMany({ where: { userId, kind }, orderBy: { createdAt: "desc" } });
  return rows.map(parse);
}

export async function findDocument(userId: string, id: string, kind?: DocKind): Promise<StudioDoc | null> {
  // Prisma throws on ids that aren't valid ObjectIds.
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  const row = await prisma.clientDocument.findFirst({ where: { id, userId, kind } });
  return row ? parse(row) : null;
}

/** Takes the next number, e.g. "INV-0007". Deleted numbers are never reused. */
async function nextNumber(userId: string, kind: DocKind): Promise<string> {
  const field = kind === "invoice" ? "invoiceCount" : "proposalCount";
  const row = await prisma.workspaceSettings.upsert({
    where: { userId },
    create: { userId, [field]: 1 },
    update: { [field]: { increment: 1 } },
  });
  return `${kind === "invoice" ? "INV" : "PRO"}-${String(row[field]).padStart(4, "0")}`;
}

function columns(input: DocumentInput) {
  return {
    clientName: input.clientName,
    clientCompany: input.clientCompany || null,
    clientEmail: input.clientEmail || null,
    clientPhone: input.clientPhone || null,
    title: input.title,
    currency: input.currency,
    items: input.items as Prisma.InputJsonValue,
    body: (input.body ?? undefined) as Prisma.InputJsonValue | undefined,
    notes: input.notes || null,
    terms: input.terms || null,
    depositPercent: input.depositPercent,
    issueDate: input.issueDate,
    dueDate: input.dueDate,
  };
}

export async function createDocument(userId: string, kind: DocKind, input: DocumentInput, proposalId?: string) {
  return prisma.clientDocument.create({
    data: { userId, kind, number: await nextNumber(userId, kind), ...columns(input), proposalId: proposalId ?? null },
  });
}

export async function updateDocument(userId: string, id: string, input: DocumentInput) {
  return prisma.clientDocument.updateMany({ where: { id, userId }, data: columns(input) });
}

export type ProposalRequest = {
  preset: string;
  currency: Currency;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  /** What the client asked for, in a sentence. Optional. */
  need: string;
  /** Overrides the service's starting price. */
  price: number | null;
};

/** Writes a complete proposal from the preset, the service's price and timeline, the owner's process and real projects. */
export async function draftProposal(userId: string, req: ProposalRequest): Promise<DocumentInput> {
  const preset = PRESETS.find((p) => p.key === req.preset) ?? PRESETS[0];
  const [user, profile, settings, service, steps, projects] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { username: true } }),
    getProfile(userId),
    getSettings(userId),
    prisma.service.findFirst({ where: { userId, slug: preset.service } }),
    prisma.processStep.findMany({ where: { userId }, orderBy: { order: "asc" } }),
    prisma.project.findMany({ where: { userId, published: true, slug: { in: preset.projects } } }),
  ]);
  const site = portfolioUrl(user.username, profile);
  const who = req.clientCompany || req.clientName;
  const rate = req.price ?? parsePrice(req.currency === "USD" ? service?.priceFromUsd : service?.priceFrom) ?? 0;
  const consultation = preset.key === "consultation";
  const need = req.need.trim().replace(/[.\s]+$/, "");
  const issueDate = today();

  const intro = [
    `Thank you for considering me for this project. The goal is ${preset.goal}.`,
    need && `You told me what you need: ${need}.`,
    `This proposal covers what I will deliver for ${who}, how we will work together, ${service?.timeline && !consultation ? `the expected timeline (${service.timeline}) ` : ""}and the cost.`,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    clientName: req.clientName,
    clientCompany: req.clientCompany,
    clientEmail: req.clientEmail,
    clientPhone: req.clientPhone,
    title: preset.title,
    currency: req.currency,
    items: [{ description: preset.title, quantity: 1, rate }],
    body: {
      intro,
      included: preset.included,
      steps: consultation ? [] : steps.map((s) => ({ title: s.title, detail: s.description, when: s.duration ?? "" })),
      // Keep the preset's order, which is best match first.
      work: preset.projects
        .flatMap((slug) => projects.filter((p) => p.slug === slug))
        .map((p) => ({ title: p.title, detail: p.summary, url: `${site}/projects/${p.slug}` })),
    },
    notes: "",
    terms: consultation ? "Payment is due before the call." : settings.terms,
    depositPercent: consultation ? null : settings.depositPercent,
    issueDate,
    dueDate: addDays(issueDate, settings.proposalValidDays),
  };
}

/** Invoice content for part or all of a proposal. */
export async function draftInvoice(userId: string, p: StudioDoc, part: "deposit" | "balance" | "full"): Promise<DocumentInput> {
  const settings = await getSettings(userId);
  const percent = p.depositPercent ?? 0;
  const deposit = share(p.total, percent);
  const items: LineItem[] =
    part === "full"
      ? p.items
      : part === "deposit"
        ? [{ description: `${percent}% deposit for ${p.title} (proposal ${p.number})`, quantity: 1, rate: deposit }]
        : // Subtracted, not recalculated, so the two invoices always add up to the total.
          [{ description: `Balance for ${p.title} (proposal ${p.number})`, quantity: 1, rate: Math.round((p.total - deposit) * 100) / 100 }];
  const issueDate = today();
  return {
    clientName: p.clientName,
    clientCompany: p.clientCompany ?? "",
    clientEmail: p.clientEmail ?? "",
    clientPhone: p.clientPhone ?? "",
    title: p.title,
    currency: p.currency,
    items,
    body: null,
    notes: "",
    terms: "",
    depositPercent: null,
    issueDate,
    dueDate: addDays(issueDate, settings.invoiceDueDays),
  };
}
