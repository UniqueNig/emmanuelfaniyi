"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { saveDocument } from "@/lib/actions/workspace-documents";
import { cn } from "@/lib/cn";
import { money, share } from "@/lib/workspace/format";
import type { Currency, DocKind, DocumentInput } from "@/lib/workspace/types";
import { btn, Card, CardTitle, field, Labeled } from "./ui";

/** Quantities and prices stay as typed text until saving, so "1." or an empty box isn't rewritten mid-edit. */
type Row = { key: number; description: string; quantity: string; rate: string };
const num = (s: string) => Number(s.replace(/,/g, "")) || 0;
const iconBtn = "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-500/10 hover:text-red-600 disabled:opacity-40 dark:hover:text-red-400";

export function DocumentEditor({ kind, id, initial }: { kind: DocKind; id: string | null; initial: DocumentInput }) {
  const [doc, setDoc] = useState(initial);
  const [rows, setRows] = useState<Row[]>(() =>
    initial.items.map((i, key) => ({ key, description: i.description, quantity: String(i.quantity), rate: i.rate ? String(i.rate) : "" }))
  );
  const [nextKey, setNextKey] = useState(initial.items.length);
  const [included, setIncluded] = useState(initial.body?.included.join("\n") ?? "");
  const [dirty, setDirty] = useState(false);
  const [saving, start] = useTransition();
  // Keeps the button disabled while the new page opens, so a second click can't make a second one.
  const [leaving, setLeaving] = useState(false);
  const pending = saving || leaving;
  const { show } = useToast();
  const router = useRouter();
  const proposal = kind === "proposal";

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof DocumentInput>(key: K, value: DocumentInput[K]) => {
    setDirty(true);
    setDoc((d) => ({ ...d, [key]: value }));
  };
  const setBody = (patch: Partial<NonNullable<DocumentInput["body"]>>) => {
    setDirty(true);
    setDoc((d) => (d.body ? { ...d, body: { ...d.body, ...patch } } : d));
  };
  const setRow = (key: number, patch: Partial<Row>) => {
    setDirty(true);
    setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  };

  const sum = Math.round(rows.reduce((t, r) => t + Math.round(num(r.quantity) * num(r.rate) * 100), 0)) / 100;

  const save = () =>
    start(async () => {
      const res = await saveDocument(kind, id, {
        ...doc,
        items: rows.map((r) => ({ description: r.description, quantity: num(r.quantity), rate: num(r.rate) })),
        body: doc.body && { ...doc.body, included: included.split("\n").map((l) => l.trim()).filter(Boolean) },
      }).catch(() => ({ ok: false as const, message: "That didn't save. Check your connection and try again." }));
      if (!res.ok) return show("error", res.message);
      setDirty(false);
      show("success", "Saved");
      if (!id) {
        setLeaving(true);
        router.push(`/studio/${kind}s/${res.data.id}`);
      }
    });

  const text = (key: "clientName" | "clientCompany" | "clientEmail" | "clientPhone" | "title", props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input value={doc[key]} onChange={(e) => set(key, e.target.value)} className={field} {...props} />
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-col gap-6"
    >
      <Card>
        <CardTitle>{proposal ? "Proposal" : "Invoice"} details</CardTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Labeled label="Title" className="sm:col-span-2">
            {text("title", { required: true, maxLength: 160 })}
          </Labeled>
          <Labeled label="Client name">{text("clientName", { required: true, maxLength: 120, autoComplete: "off" })}</Labeled>
          <Labeled label="Company">{text("clientCompany", { maxLength: 160, autoComplete: "off" })}</Labeled>
          <Labeled label="Email">{text("clientEmail", { type: "email", autoComplete: "off" })}</Labeled>
          <Labeled label="WhatsApp number">{text("clientPhone", { type: "tel", maxLength: 40, autoComplete: "off" })}</Labeled>
          <Labeled label={proposal ? "Date" : "Invoice date"}>
            <input type="date" required value={doc.issueDate} onChange={(e) => set("issueDate", e.target.value)} className={field} />
          </Labeled>
          <Labeled label={proposal ? "Valid until" : "Due date"}>
            <input type="date" required value={doc.dueDate} min={doc.issueDate} onChange={(e) => set("dueDate", e.target.value)} className={field} />
          </Labeled>
        </div>
      </Card>

      {doc.body && (
        <Card>
          <CardTitle>What it says</CardTitle>
          <div className="mt-4 flex flex-col gap-4">
            <Labeled label="Opening paragraph">
              <textarea rows={5} value={doc.body.intro} onChange={(e) => setBody({ intro: e.target.value })} className={field} />
            </Labeled>
            <Labeled label="What they get" hint="One per line.">
              <textarea
                rows={Math.max(6, included.split("\n").length + 1)}
                value={included}
                onChange={(e) => {
                  setDirty(true);
                  setIncluded(e.target.value);
                }}
                className={field}
              />
            </Labeled>
          </div>

          {doc.body.steps.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold">How you will work</h3>
              <ul className="mt-3 flex flex-col gap-3">
                {doc.body.steps.map((s, i) => {
                  const change = (patch: Partial<typeof s>) => setBody({ steps: doc.body!.steps.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <li key={i} className="rounded-2xl bg-background p-3">
                      <div className="flex gap-2">
                        <input aria-label={`Step ${i + 1} name`} value={s.title} onChange={(e) => change({ title: e.target.value })} className={cn(field, "flex-1 font-medium")} />
                        <input aria-label={`Step ${i + 1} timing`} placeholder="When" value={s.when} onChange={(e) => change({ when: e.target.value })} className={cn(field, "w-24 sm:w-32")} />
                        <button type="button" aria-label={`Remove step ${i + 1}`} onClick={() => setBody({ steps: doc.body!.steps.filter((_, j) => j !== i) })} className={iconBtn}>
                          <Trash2 size={15} aria-hidden />
                        </button>
                      </div>
                      <textarea aria-label={`Step ${i + 1} details`} rows={2} value={s.detail} onChange={(e) => change({ detail: e.target.value })} className={cn(field, "mt-2")} />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {doc.body.work.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold">Similar work shown</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {doc.body.work.map((w, i) => (
                  <li key={w.title} className="flex items-center justify-between gap-3 rounded-2xl bg-background py-2 pl-4 pr-2 text-sm">
                    <span>{w.title}</span>
                    <button type="button" aria-label={`Remove ${w.title}`} onClick={() => setBody({ work: doc.body!.work.filter((_, j) => j !== i) })} className={iconBtn}>
                      <Trash2 size={15} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{proposal ? "Cost" : "Items"}</CardTitle>
          <select aria-label="Currency" value={doc.currency} onChange={(e) => set("currency", e.target.value as Currency)} className={cn(field, "w-auto")}>
            <option value="NGN">₦ Naira</option>
            <option value="USD">$ Dollar</option>
          </select>
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((r, i) => (
            <li key={r.key} className="grid grid-cols-[4.5rem_1fr_auto] gap-2 rounded-2xl bg-background p-3 sm:grid-cols-[1fr_5rem_9rem_auto]">
              <input aria-label={`Item ${i + 1} description`} placeholder="Description" required value={r.description} onChange={(e) => setRow(r.key, { description: e.target.value })} className={cn(field, "col-span-3 sm:col-span-1")} />
              <input aria-label={`Item ${i + 1} quantity`} inputMode="decimal" placeholder="Qty" required value={r.quantity} onChange={(e) => setRow(r.key, { quantity: e.target.value })} className={field} />
              <input aria-label={`Item ${i + 1} price`} inputMode="decimal" placeholder="Price" required value={r.rate} onChange={(e) => setRow(r.key, { rate: e.target.value })} className={field} />
              <button
                type="button"
                aria-label={`Remove item ${i + 1}`}
                disabled={rows.length === 1}
                onClick={() => {
                  setDirty(true);
                  setRows(rows.filter((x) => x.key !== r.key));
                }}
                className={iconBtn}
              >
                <Trash2 size={15} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setDirty(true);
            setRows([...rows, { key: nextKey, description: "", quantity: "1", rate: "" }]);
            setNextKey(nextKey + 1);
          }}
          className={cn(btn.quiet, "mt-2")}
        >
          <Plus size={15} aria-hidden /> Add an item
        </button>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          {proposal ? (
            <label className="flex items-center gap-2 text-sm text-muted">
              Deposit
              <input
                inputMode="numeric"
                value={doc.depositPercent ?? ""}
                placeholder="0"
                onChange={(e) => {
                  const n = e.target.value.replace(/\D/g, "");
                  set("depositPercent", n === "" ? null : Math.min(100, Number(n)));
                }}
                className={cn(field, "w-16 text-center")}
              />
              %{doc.depositPercent ? `, ${money(share(sum, doc.depositPercent), doc.currency)}` : ""}
            </label>
          ) : (
            <span />
          )}
          <p className="text-right">
            <span className="mr-3 text-sm text-muted">Total</span>
            <span className="font-display text-2xl font-extrabold">{money(sum, doc.currency)}</span>
          </p>
        </div>
      </Card>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Notes (optional)">
            <textarea rows={4} value={doc.notes} onChange={(e) => set("notes", e.target.value)} className={field} />
          </Labeled>
          <Labeled label="Terms (optional)">
            <textarea rows={4} value={doc.terms} onChange={(e) => set("terms", e.target.value)} className={field} />
          </Labeled>
        </div>
      </Card>

      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex items-center justify-end gap-4 rounded-full border border-border bg-surface p-2 pl-5 shadow-lg lg:bottom-6">
        <p className="mr-auto text-sm text-muted">{dirty ? "Unsaved changes" : id ? "All changes saved" : "Not saved yet"}</p>
        <button type="submit" disabled={pending || (!dirty && id !== null)} className={btn.primary}>
          {pending && <Loader2 size={15} className="animate-spin" aria-hidden />} {id ? "Save changes" : "Create invoice"}
        </button>
      </div>
    </form>
  );
}
