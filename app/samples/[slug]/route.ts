import { getCurrentRole, getSession } from "@/lib/auth";
import { renderSample } from "@/lib/workspace/samples/render";
import { countView, findSampleBySlug, SLUG_RE } from "@/lib/workspace/samples/store";
import { BUSINESS_TYPES, type BusinessType } from "@/lib/workspace/samples/types";

const NOT_FOUND = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sample not found</title><meta name="robots" content="noindex"></head><body style="font:18px/1.6 system-ui;margin:0;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center"><div><h1 style="margin:0 0 8px">This sample isn't available</h1><p>It may have been taken down. <a href="https://emmanuelfaniyi.vercel.app">Visit Emmanuel Faniyi's portfolio</a></p></div></body></html>`;

const html = (body: string, status = 200, cache = "private, no-store") =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache, "X-Robots-Tag": "noindex" } });

/** A client concept page: from the Studio if it exists, otherwise a hand-built one in public/samples. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.toLowerCase();
  if (!SLUG_RE.test(slug)) return html(NOT_FOUND, 404);

  const sample = await findSampleBySlug(slug);
  if (sample) {
    const isOwner = Boolean(await getSession()) && (await getCurrentRole()) === "OWNER";
    if (sample.status !== "published" && !isOwner) return html(NOT_FOUND, 404);
    const type = (BUSINESS_TYPES as readonly string[]).includes(sample.businessType) ? (sample.businessType as BusinessType) : "business";
    const banner =
      sample.status === "published"
        ? `A homepage concept made for ${sample.content.name} by Emmanuel Faniyi. This isn't the live website.`
        : "Draft preview. Only you can see this until you publish it in the Studio.";
    if (!isOwner && sample.status === "published") void countView(sample.id);
    return html(renderSample(sample.content, { type, slug, banner, draft: sample.status !== "published" }));
  }

  // Hand-built samples live in public/samples/<slug>/index.html.
  try {
    const res = await fetch(new URL(`/samples/${slug}/index.html`, req.url), { cache: "no-store" });
    if (res.ok) return html(await res.text(), 200, "public, max-age=60");
  } catch {
    // Fall through to not found.
  }
  return html(NOT_FOUND, 404);
}
