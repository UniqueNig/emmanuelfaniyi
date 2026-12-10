"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye, Loader2, Mail, MessageCircle, ReceiptText, Trash2 } from "lucide-react";
import { Confirm } from "@/components/admin/ui/confirm";
import { useToast } from "@/components/admin/ui/toast";
import { deleteDocument, invoiceProposal, setDocumentStatus } from "@/lib/actions/workspace-documents";
import { cn } from "@/lib/cn";
import { longDate, money } from "@/lib/workspace/format";
import { DOC_STATUSES, type Currency, type DocKind } from "@/lib/workspace/types";
import { btn, Card, CardTitle, field } from "./ui";

type Doc = {
  id: string;
  kind: DocKind;
  number: string;
  status: string;
  title: string;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  currency: Currency;
  total: number;
  dueDate: string;
  depositPercent: number | null;
};

/** wa.me needs digits with the country code; local Nigerian numbers start with 0. */
function waNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits.length === 11 && digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
}

export function DocumentActions({ doc, ownerName }: { doc: Doc; ownerName: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [, start] = useTransition();
  const { show } = useToast();
  const router = useRouter();
  const invoice = doc.kind === "invoice";
  const word = invoice ? "invoice" : "proposal";
  const hello = `Hello ${doc.clientName.split(" ")[0]},`;
  const message = invoice
    ? `${hello}\n\nPlease find attached invoice ${doc.number} for ${doc.title}. The amount due is ${money(doc.total, doc.currency)}, by ${longDate(doc.dueDate)}. The payment details are on the invoice.\n\nThank you,\n${ownerName}`
    : `${hello}\n\nPlease find attached my proposal for ${doc.title}. It covers what you will get, the timeline and the cost. It is valid until ${longDate(doc.dueDate)}.\n\nI'm happy to answer any questions or adjust it.\n\nThank you,\n${ownerName}`;

  // An action that resolves to true is leaving the page, so its button stays
  // disabled until then and a second click can't make a second invoice.
  const run = (key: string, action: () => Promise<boolean | void>) => {
    setBusy(key);
    start(async () => {
      const leaving = await action().catch(() => {
        show("error", "That didn't work. Check your connection and try again.");
      });
      if (!leaving) setBusy(null);
    });
  };
  const makeInvoice = (part: "deposit" | "balance" | "full") =>
    run(part, async () => {
      const res = await invoiceProposal(doc.id, part);
      if (!res.ok) return show("error", res.message);
      router.push(`/studio/invoices/${res.data.id}`);
      return true;
    });
  const staged = Boolean(doc.depositPercent && doc.depositPercent < 100);

  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-12">
      <Card>
        <CardTitle>Send it</CardTitle>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`/studio/files/${doc.id}?download=1`} className={cn(btn.primary, "col-span-2 py-3")}>
            <Download size={16} aria-hidden /> Download PDF
          </a>
          <a href={`/studio/files/${doc.id}`} target="_blank" rel="noreferrer" className={cn(btn.secondary, "col-span-2")}>
            <Eye size={15} aria-hidden /> View PDF
          </a>
          {doc.clientPhone && (
            <a href={`https://wa.me/${waNumber(doc.clientPhone)}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={btn.secondary}>
              <MessageCircle size={15} aria-hidden /> WhatsApp
            </a>
          )}
          {doc.clientEmail && (
            <a href={`mailto:${doc.clientEmail}?subject=${encodeURIComponent(`${invoice ? "Invoice" : "Proposal"} ${doc.number}: ${doc.title}`)}&body=${encodeURIComponent(message)}`} className={btn.secondary}>
              <Mail size={15} aria-hidden /> Email
            </a>
          )}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {doc.clientPhone || doc.clientEmail
            ? "The message is written for you. Download the PDF first, then attach it."
            : "Add an email or WhatsApp number below to get a ready-written message."}
        </p>
        <label className="mt-5 block border-t border-border pt-5 text-sm font-medium">
          Status
          <select
            value={doc.status}
            disabled={busy === "status"}
            onChange={(e) => {
              const status = e.target.value;
              run("status", async () => {
                const res = await setDocumentStatus(doc.id, status);
                if (!res.ok) show("error", res.message);
              });
            }}
            className={cn(field, "mt-1.5 capitalize")}
          >
            {DOC_STATUSES[doc.kind].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {!invoice && (
        <Card>
          <CardTitle>Turn it into an invoice</CardTitle>
          <p className="mt-1.5 text-sm text-muted">One click fills in the client, the amount and the due date.</p>
          <div className="mt-4 flex flex-col gap-2">
            {(staged ? (["deposit", "balance", "full"] as const) : (["full"] as const)).map((part) => (
              <button key={part} type="button" disabled={busy !== null} onClick={() => makeInvoice(part)} className={btn.secondary}>
                {busy === part ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <ReceiptText size={15} aria-hidden />}
                {part === "deposit" ? `Invoice the ${doc.depositPercent}% deposit` : part === "balance" ? "Invoice the balance" : "Invoice the full amount"}
              </button>
            ))}
          </div>
        </Card>
      )}

      <button type="button" onClick={() => setConfirming(true)} className={cn(btn.danger, "self-start")}>
        <Trash2 size={15} aria-hidden /> Delete this {word}
      </button>
      <Confirm
        open={confirming}
        title={`Delete ${doc.number}?`}
        description={`The ${word} for ${doc.clientName} will be gone for good.`}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          const res = await deleteDocument(doc.id).catch(() => ({ ok: false as const, message: "That didn't work. Try again." }));
          if (res.ok) router.replace(`/studio/${word}s`);
          else {
            setConfirming(false);
            show("error", res.message);
          }
        }}
      />
    </div>
  );
}
