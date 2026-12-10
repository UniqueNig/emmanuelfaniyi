import type { Metadata } from "next";
import { DocumentPage } from "@/components/workspace/document-page";

export const metadata: Metadata = { title: "Proposal" };

export default async function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  return <DocumentPage kind="proposal" id={(await params).id} />;
}
