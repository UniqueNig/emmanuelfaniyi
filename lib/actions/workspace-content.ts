"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fillDays, getDay, rewriteDay, setCaption, setPosted, type FillResult } from "@/lib/workspace/content";
import { isDate, today } from "@/lib/workspace/format";
import { hasGemini, WriterError } from "@/lib/workspace/gemini";
import { ownerAction } from "@/lib/workspace/owner";
import { PLATFORMS, type ActionResult, type Platform } from "@/lib/workspace/types";

const refresh = () => revalidatePath("/studio", "layout");
const dateSchema = z.string().refine(isDate);
const targetSchema = z.object({ date: dateSchema, platform: z.enum(PLATFORMS) });

/** Shows the writer's own message (limit reached, bad key) instead of a generic one. */
async function writing<T>(run: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof WriterError) return { ok: false, message: error.message };
    throw error;
  }
}

/** Fills the empty days in the next seven. */
export async function planWeek(): Promise<ActionResult<FillResult>> {
  return ownerAction((userId) =>
    writing(async () => {
      try {
        return { ok: true, data: await fillDays(userId) };
      } finally {
        // Starter days are already saved even when the writer fails.
        refresh();
      }
    })
  );
}

/** A fresh idea for a planned day or a coming one, or the owner's own story developed into a post. */
export async function newIdea(date: string, story = ""): Promise<ActionResult> {
  return ownerAction((userId) =>
    writing(async () => {
      if (!hasGemini()) return { ok: false, message: "Add your Gemini key to get new ideas." };
      if (!dateSchema.safeParse(date).success || (date < today() && !(await getDay(userId, date)))) return { ok: false, message: "Nothing is planned for that day." };
      const own = z.string().trim().max(2000).safeParse(story);
      if (!own.success) return { ok: false, message: "That story is too long. Keep it under 2,000 characters." };
      if (!(await rewriteDay(userId, date, own.data || undefined))) return { ok: false, message: "Gemini didn't return a post. Try again." };
      refresh();
      return { ok: true, data: undefined };
    })
  );
}

export async function markPosted(date: string, platform: Platform, posted: boolean): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const t = targetSchema.safeParse({ date, platform });
    if (!t.success) return { ok: false, message: "Unknown post." };
    await setPosted(userId, t.data.date, t.data.platform, posted === true);
    refresh();
    return { ok: true, data: undefined };
  });
}

export async function saveCaption(date: string, platform: Platform, text: string): Promise<ActionResult> {
  return ownerAction(async (userId) => {
    const t = targetSchema.safeParse({ date, platform });
    if (!t.success) return { ok: false, message: "Unknown post." };
    const caption = z.string().trim().min(1).max(6000).safeParse(text);
    if (!caption.success) return { ok: false, message: "A caption can't be empty." };
    await setCaption(userId, t.data.date, t.data.platform, caption.data);
    refresh();
    return { ok: true, data: undefined };
  });
}
