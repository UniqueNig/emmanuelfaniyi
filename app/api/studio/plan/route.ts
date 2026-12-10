import { prisma } from "@/lib/prisma";
import { fillDays } from "@/lib/workspace/content";
import { WriterError } from "@/lib/workspace/gemini";

// Leaves room for the writer's own time limit (lib/workspace/gemini.ts).
export const maxDuration = 120;

/**
 * POST /api/studio/plan
 *
 * Writes the empty days in the owner's next seven, so posts are ready even when
 * the Studio isn't opened. Vercel calls it every morning (see vercel.json) and
 * sends CRON_SECRET. Days already written are left alone, so running it twice
 * is harmless, and a day missed by a failed run is picked up by the next one.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const owner = await prisma.user.findFirst({ where: { role: "OWNER" }, select: { id: true } });
    if (!owner) return Response.json({ error: "No owner account" }, { status: 500 });
    const { added, needsKey } = await fillDays(owner.id);
    // An error status makes the run show as failed on Vercel.
    if (needsKey) return Response.json({ added, error: "Add GEMINI_API_KEY" }, { status: 503 });
    console.log("[studio] daily job wrote", added);
    return Response.json({ added });
  } catch (error) {
    console.error("[studio] daily job", error);
    return Response.json({ error: error instanceof WriterError ? error.message : "The posts couldn't be written" }, { status: 503 });
  }
}
