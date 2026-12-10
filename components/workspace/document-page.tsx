import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { getProfile } from "@/lib/data/profile";
import { findDocument, isOverdue } from "@/lib/workspace/documents";
import { getSettings, studioOwner } from "@/lib/workspace/owner";
import type { DocKind } from "@/lib/workspace/types";
import { DocumentActions } from "./document-actions";
import { DocumentEditor } from "./document-editor";
import { PaymentNotice } from "./payment-notice";
import { btn, StatusPill } from "./ui";

/** One proposal or invoice: edit on the left, send on the right. */
export async function DocumentPage({ kind, id }: { kind: DocKind; id: string }) {
  const { sub: userId } = await studioOwner();
  const [doc, settings, profile] = await Promise.all([findDocument(userId, id, kind), getSettings(userId), getProfile(userId)]);
  if (!doc) notFound();
  return (
    <>
      <Link href={`/studio/${kind}s`} className={cn(btn.quiet, "-ml-4 mb-3")}>
        <ArrowLeft size={15} aria-hidden /> {kind === "invoice" ? "Invoices" : "Proposals"}
      </Link>
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">{doc.number}</span>
          <StatusPill status={isOverdue(doc) ? "overdue" : doc.status} />
        </div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{doc.clientCompany || doc.clientName}</h1>
        <p className="mt-1 text-muted">{doc.title}</p>
      </header>
      {kind === "invoice" && doc.status !== "paid" && <PaymentNotice settings={settings} currency={doc.currency} />}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="order-2 min-w-0 lg:order-1">
          <DocumentEditor
            key={doc.id}
            kind={kind}
            id={doc.id}
            initial={{
              clientName: doc.clientName,
              clientCompany: doc.clientCompany ?? "",
              clientEmail: doc.clientEmail ?? "",
              clientPhone: doc.clientPhone ?? "",
              title: doc.title,
              currency: doc.currency,
              items: doc.items,
              body: doc.body,
              notes: doc.notes ?? "",
              terms: doc.terms ?? "",
              depositPercent: doc.depositPercent,
              issueDate: doc.issueDate,
              dueDate: doc.dueDate,
            }}
          />
        </div>
        <div className="order-1 lg:order-2 lg:h-full">
          <DocumentActions
            ownerName={profile?.name ?? ""}
            doc={{
              id: doc.id,
              kind,
              number: doc.number,
              status: doc.status,
              title: doc.title,
              clientName: doc.clientName,
              clientEmail: doc.clientEmail,
              clientPhone: doc.clientPhone,
              currency: doc.currency,
              total: doc.total,
              dueDate: doc.dueDate,
              depositPercent: doc.depositPercent,
            }}
          />
        </div>
      </div>
    </>
  );
}
