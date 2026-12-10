"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { today } from "@/lib/workspace/format";
import { createDocument, draftInvoice, draftProposal, findDocument, updateDocument } from "@/lib/workspace/documents";
import { ownerAction } from "@/lib/workspace/owner";
import { CURRENCIES, DOC_STATUSES, documentSchema, settingsSchema, type ActionResult, type DocKind } from "@/lib/workspace/types";

const refresh = () => revalidatePath("/studio", "layout");
const firstIssue = (error: z.ZodError): { ok: false; message: string } => ({ ok: false, message: error.issues[0]?.message ?? "Check the form and try again." });

const requestSchema = z.object({
  preset: z.string(),
  currency: z.enum(CURRENCIES),
  clientName: z.string().trim().min(1, "Who is the proposal for?").max(120),
  clientCompany: z.string().trim().max(160).default(""),
  clientEmail: z.union([z.literal(""), z.email("That email doesn't look right")]).default(""),
  clientPhone: z.string().trim().max(40).default(""),
  need: z.string().trim().max(600).default(""),
  price: z.number().positive("Enter a price above zero").max(1_000_000_000).nullable(),
});

/** One click: writes and saves a full proposal, ready to review. */
export async function generateProposal(raw: z.input<typeof requestSchema>): Promise<ActionResult<{ id: string }>> {
  return ownerAction(async (userId) => {
    const req = requestSchema.safeParse(raw);
    if (!req.success) return firstIssue(req.error);
    const doc = await createDocument(userId, "proposal", await draftProposal(userId, req.data));
    refresh();
    return { ok: true, data: { id: doc.id } };
  });
}

/** One click: makes an invoice from a proposal. */
export async function invoiceProposal(proposalId: string, part: "deposit" | "balance" | "full"): Promise<ActionResult<{ id: string }>> {
  return ownerAction(async (userId) => {
    const proposal = await findDocument(userId, proposalId, "proposal");
    if (!proposal) return { ok: false, message: "That proposal no longer exists." };
    if (!["deposit", "balance", "full"].includes(part)) return { ok: false, message: "Choose what to invoice." };
    const doc = await createDocument(userId, "invoice", await draftInvoice(userId, proposal, part), proposal.id);
    refresh();
    return { ok: true, data: { id: doc.id } };
  });
}

export async function saveDocument(kind: DocKind, id: string | null, raw: unknown): Promise<ActionResult<{ id: string }>> {
  return ownerAction(async (userId) => {
    const input = documentSchema.safeParse(raw);
    if (!input.success) return firstIssue(input.error);
    if (kind !== "proposal" && kind !== "invoice") return { ok: false, message: "Unknown document type." };
    if (input.data.dueDate < input.data.issueDate) {
      return { ok: false, message: kind === "invoice" ? "The due date is before the invoice date." : "The valid-until date is before the proposal date." };
    }
    if (id) {
      if (!(await findDocument(userId, id, kind))) return { ok: false, message: "That document no longer exists." };
      await updateDocument(userId, id, input.data);
      refresh();
      return { ok: true, data: { id } };
    }
    const doc = await createDocument(userId, kind, input.data);
    refresh();
    return { ok: true, data: { id: doc.id } };
  });
}

export async function setDocumentStatus(id: string, status: string): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const doc = await findDocument(userId, id);
    if (!doc) return { ok: false, message: "That document no longer exists." };
    if (!(DOC_STATUSES[doc.kind] as readonly string[]).includes(status)) return { ok: false, message: "Unknown status." };
    await prisma.clientDocument.update({ where: { id: doc.id }, data: { status, paidDate: status === "paid" ? (doc.paidDate ?? today()) : null } });
    refresh();
    return { ok: true, data: undefined };
  });
}

export async function deleteDocument(id: string): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const doc = await findDocument(userId, id);
    if (doc) await prisma.clientDocument.delete({ where: { id: doc.id } });
    refresh();
    return { ok: true, data: undefined };
  });
}

export async function saveSettings(raw: unknown): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const input = settingsSchema.safeParse(raw);
    if (!input.success) return firstIssue(input.error);
    await prisma.workspaceSettings.upsert({ where: { userId }, create: { userId, ...input.data }, update: input.data });
    refresh();
    return { ok: true, data: undefined };
  });
}
