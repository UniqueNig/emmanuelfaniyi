import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/data/profile";
import { socialGraphic } from "@/lib/og/social-graphic";
import { getDay } from "@/lib/workspace/content";
import { studioOwner } from "@/lib/workspace/owner";
import { GRAPHIC_SIZES, type GraphicSize } from "@/lib/workspace/types";

type Ctx = { params: Promise<{ date: string }> };

async function draw(req: Request, { params }: Ctx, photo?: Buffer): Promise<Response> {
  const session = await studioOwner();
  const { date } = await params;
  const query = new URL(req.url).searchParams;
  const size = query.get("size") ?? "portrait";
  if (!Object.hasOwn(GRAPHIC_SIZES, size)) return new Response("Unknown size", { status: 400 });
  const day = await getDay(session.sub, date);
  if (!day) return new Response("Nothing is planned for that day", { status: 404 });

  const [profile, project] = await Promise.all([
    getProfile(session.sub),
    day.media.projectSlug
      ? prisma.project.findFirst({ where: { userId: session.sub, slug: day.media.projectSlug }, select: { coverImage: true } })
      : null,
  ]);
  const image = await socialGraphic({ profile, media: day.media, projectImage: project?.coverImage ?? null, size: size as GraphicSize, photo });
  return new Response(await image.arrayBuffer(), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, max-age=300",
      ...(query.has("download") ? { "Content-Disposition": `attachment; filename="post-${date}-${size}.png"` } : {}),
    },
  });
}

/** The day's graphic, e.g. /studio/graphic/2026-12-10?size=wide&download=1 */
export const GET = (req: Request, ctx: Ctx) => draw(req, ctx);

/** The same, with a photo the owner picked as the background. The photo isn't kept. */
export async function POST(req: Request, ctx: Ctx) {
  await studioOwner();
  const photo = Buffer.from(await req.arrayBuffer());
  if (photo.length === 0 || photo.length > 4_000_000) return new Response("That photo is too big", { status: 413 });
  try {
    return await draw(req, ctx, photo);
  } catch {
    return new Response("That photo couldn't be used", { status: 400 });
  }
}
