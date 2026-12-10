import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DocumentList } from "@/components/workspace/document-list";
import { btn, Empty, PageTitle } from "@/components/workspace/ui";
import { listDocuments } from "@/lib/workspace/documents";
import { studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage() {
  const docs = await listDocuments((await studioOwner()).sub, "invoice");
  return (
    <>
      <PageTitle
        title="Invoices"
        lead="Open a proposal and turn it into an invoice with one click, or start a new one here."
        action={
          docs.length > 0 && (
            <Link href="/studio/invoices/new" className={btn.primary}>
              <Plus size={16} aria-hidden /> New invoice
            </Link>
          )
        }
      />
      {docs.length ? (
        <DocumentList docs={docs} />
      ) : (
        <Empty title="No invoices yet" href="/studio/invoices/new" cta="Make your first invoice">
          Invoices carry your bank details, a due date and your signature on every page.
        </Empty>
      )}
    </>
  );
}
