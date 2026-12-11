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
  const headers = {
    "Content-Type": "image/png",
    "Cache-Control": "private, max-age=300",
    ...(query.has("download") ? { "Content-Disposition": `attachment; filename="post-${date}-${size}.png"` } : {}),
  };

  // A finished picture for this size wins over the drawn one. Only our own Cloudinary is fetched.
  const ready = !photo && day.media.images?.[size as GraphicSize];
  if (ready && ready.startsWith(`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/`)) {
    const res = await fetch(ready);
    if (res.ok) return new Response(await res.arrayBuffer(), { headers });
  }

  const [profile, project] = await Promise.all([
    getProfile(session.sub),
    day.media.projectSlug
      ? prisma.project.findFirst({ where: { userId: session.sub, slug: day.media.projectSlug }, select: { coverImage: true } })
      : null,
  ]);
  const image = await socialGraphic({ profile, media: day.media, projectImage: project?.coverImage ?? null, size: size as GraphicSize, photo });
  return new Response(await image.arrayBuffer(), { headers });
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
