import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DocumentList } from "@/components/workspace/document-list";
import { btn, Empty, PageTitle } from "@/components/workspace/ui";
import { listDocuments } from "@/lib/workspace/documents";
import { studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "Proposals" };

export default async function ProposalsPage() {
  const docs = await listDocuments((await studioOwner()).sub, "proposal");
  return (
    <>
      <PageTitle
        title="Proposals"
        lead="Pick a project type, add the client, and get a finished proposal with your signature on every page."
        action={
          docs.length > 0 && (
            <Link href="/studio/proposals/new" className={btn.primary}>
              <Plus size={16} aria-hidden /> New proposal
            </Link>
          )
        }
      />
      {docs.length ? (
        <DocumentList docs={docs} />
      ) : (
        <Empty title="No proposals yet" href="/studio/proposals/new" cta="Make your first proposal">
          It uses your own services, prices and past projects, so there is very little to type.
        </Empty>
      )}
    </>
  );
}
