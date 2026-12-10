import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentRole, getSession, requireOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_POST_TIMES, settingsSchema, type ActionResult, type Platform } from "./types";

/**
 * Guard for every Studio page and file route. A layout check alone isn't
 * enough: pages are fetched separately on navigation.
 */
export const studioOwner = cache(async () => {
  const session = await getSession();
  if (!session) redirect("/studio/sign-in");
  if ((await getCurrentRole()) !== "OWNER") notFound();
  return session;
});

/** Runs a Studio action as the owner, turning failures into a message for the form. */
export async function ownerAction<T>(run: (userId: string) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  let userId: string;
  try {
    userId = (await requireOwner()).sub;
  } catch {
    return { ok: false, message: "You've been signed out. Sign in again to continue." };
  }
  try {
    return await run(userId);
  } catch (error) {
    console.error("[studio]", error);
    return { ok: false, message: "That didn't save. Check your connection and try again." };
  }
}

const TERMS =
  "Work starts once the deposit is received. The balance is due before the project goes live. Anything not listed in this proposal is quoted separately before it starts.";

/** Saved settings, with defaults until the owner fills them in. */
export const getSettings = cache(async (userId: string) => {
  const row = await prisma.workspaceSettings.findUnique({ where: { userId } });
  const times = settingsSchema.shape.postTimes.safeParse(row?.postTimes);
  return {
    bankName: row?.bankName ?? "",
    accountName: row?.accountName ?? "",
    accountNumber: row?.accountNumber ?? "",
    usdDetails: row?.usdDetails ?? "",
    depositPercent: row?.depositPercent ?? 50,
    invoiceDueDays: row?.invoiceDueDays ?? 7,
    proposalValidDays: row?.proposalValidDays ?? 14,
    terms: row?.terms ?? TERMS,
    voiceNotes: row?.voiceNotes ?? "",
    postTimes: (times.success ? times.data : DEFAULT_POST_TIMES) as Record<Platform, string>,
  };
});
export type Settings = Awaited<ReturnType<typeof getSettings>>;
