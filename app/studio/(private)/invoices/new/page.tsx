import type { Metadata } from "next";
import { DocumentEditor } from "@/components/workspace/document-editor";
import { PaymentNotice } from "@/components/workspace/payment-notice";
import { PageTitle } from "@/components/workspace/ui";
import { addDays, today } from "@/lib/workspace/format";
import { getSettings, studioOwner } from "@/lib/workspace/owner";

export const metadata: Metadata = { title: "New invoice" };

export default async function NewInvoicePage() {
  const settings = await getSettings((await studioOwner()).sub);
  const issueDate = today();
  return (
    <div className="max-w-3xl">
      <PageTitle title="New invoice" lead="Your payment details, the number and the due date are filled in for you." />
      <PaymentNotice settings={settings} currency="NGN" />
      <DocumentEditor
        kind="invoice"
        id={null}
        initial={{
          clientName: "", clientCompany: "", clientEmail: "", clientPhone: "", title: "", currency: "NGN",
          items: [{ description: "", quantity: 1, rate: 0 }],
          body: null, notes: "", terms: "", depositPercent: null,
          issueDate, dueDate: addDays(issueDate, settings.invoiceDueDays),
        }}
      />
    </div>
  );
}
