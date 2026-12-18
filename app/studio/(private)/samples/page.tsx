import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { btn, Card, Empty, PageTitle, StatusPill } from "@/components/workspace/ui";
import { studioOwner } from "@/lib/workspace/owner";
import { listSamples } from "@/lib/workspace/samples/store";
import { BUSINESS_TYPE_LABELS, type BusinessType } from "@/lib/workspace/samples/types";

export const metadata: Metadata = { title: "Samples" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

export default async function SamplesPage() {
  const samples = await listSamples((await studioOwner()).sub);
  return (
    <>
      <PageTitle
        title="Samples"
        lead="Paste a business's website and get a modern concept homepage for them, built from their own brand, photos and details. Send the link with your pitch."
        action={
          samples.length > 0 && (
            <Link href="/studio/samples/new" className={btn.primary}>
              <Plus size={16} aria-hidden /> New sample
            </Link>
          )
        }
      />
      {samples.length ? (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-border">
            {samples.map((s) => (
              <li key={s.id}>
                <Link href={`/studio/samples/${s.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-border/30 sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-foreground">{s.name}</span>
                    <span className="block truncate text-xs text-muted">
                      /samples/{s.slug} · {BUSINESS_TYPE_LABELS[s.businessType as BusinessType] ?? s.businessType}
                    </span>
                  </span>
                  <span className="text-xs text-muted">
                    {s.views} {s.views === 1 ? "view" : "views"} · {dateFormat.format(s.updatedAt)}
                  </span>
                  <StatusPill status={s.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Empty title="No samples yet" href="/studio/samples/new" cta="Make your first sample">
          A free concept homepage is a strong way to open a conversation: the business sees what they could have before they pay anything.
        </Empty>
      )}
    </>
  );
}
