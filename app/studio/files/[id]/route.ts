import { findDocument } from "@/lib/workspace/documents";
import { studioOwner } from "@/lib/workspace/owner";
import { renderDocument } from "@/lib/workspace/pdf";

/** A proposal or invoice as a PDF. Opens in the browser; ?download=1 saves it. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await studioOwner();
  const doc = await findDocument(session.sub, (await params).id);
  if (!doc) return new Response("Not found", { status: 404 });
  const pdf = await renderDocument(session.sub, doc);
  // Header values must be plain ASCII.
  const client = (doc.clientCompany || doc.clientName).normalize("NFKD").replace(/[^\w ]/g, "").trim().replace(/ +/g, "-");
  const mode = new URL(req.url).searchParams.has("download") ? "attachment" : "inline";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${mode}; filename="${[doc.number, client].filter(Boolean).join("-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
