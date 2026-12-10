import sharp from "sharp";
import { getProfile } from "@/lib/data/profile";
import { getUserByUsername } from "@/lib/data/user";
import { resolveDesign } from "@/lib/designs";
import { classicCard, studioCard } from "@/lib/og/portfolio-card";
import { SEO_PAGES, type SeoPage } from "@/lib/seo";

/**
 * Link-preview image for a portfolio page, e.g. /u/jane/og/services?v=123.
 * Sent as JPEG because WhatsApp skips previews over a few hundred KB, which a
 * PNG with a photo easily passes. The ?v= changes on every profile edit, so
 * each URL can be cached for good.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ username: string; page: string }> }) {
  const { username, page } = await params;
  if (!SEO_PAGES.includes(page as SeoPage)) return new Response("Not found", { status: 404 });
  const user = await getUserByUsername(username);
  if (!user) return new Response("Not found", { status: 404 });
  const profile = await getProfile(user.id);

  const card =
    resolveDesign(profile?.design) === "studio"
      ? await studioCard(username, profile, page as SeoPage)
      : classicCard(username, profile);
  const jpeg = await sharp(Buffer.from(await card.arrayBuffer())).jpeg({ quality: 86, mozjpeg: true }).toBuffer();

  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
