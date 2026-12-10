import type { Metadata } from "next";
import { DocumentPage } from "@/components/workspace/document-page";

export const metadata: Metadata = { title: "Invoice" };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return <DocumentPage kind="invoice" id={(await params).id} />;
}
