"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { generateProposal } from "@/lib/actions/workspace-documents";
import { cn } from "@/lib/cn";
import { money, parsePrice } from "@/lib/workspace/format";
import type { Currency } from "@/lib/workspace/types";
import { btn, Card, field, Labeled } from "./ui";

export type PresetOption = { key: string; label: string; price: Record<Currency, number | null>; timeline: string | null };
type Client = { name: string; company: string; email: string; phone: string };

export function ProposalGenerator({ presets, client }: { presets: PresetOption[]; client: Client }) {
  const [preset, setPreset] = useState(presets[0].key);
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [saving, start] = useTransition();
  // Keeps the button disabled while the new page opens, so a second click can't make a second one.
  const [leaving, setLeaving] = useState(false);
  const pending = saving || leaving;
  const { show } = useToast();
  const router = useRouter();
  const chosen = presets.find((p) => p.key === preset)!;
  const usual = chosen.price[currency];

  const submit = (form: FormData) => {
    const value = (key: string) => String(form.get(key) ?? "");
    start(async () => {
      const res = await generateProposal({
        preset,
        currency,
        clientName: value("name"),
        clientCompany: value("company"),
        clientEmail: value("email"),
        clientPhone: value("phone"),
        need: value("need"),
        price: value("price").trim() ? (parsePrice(value("price")) ?? 0) : null,
      }).catch(() => ({ ok: false as const, message: "That didn't work. Check your connection and try again." }));
      if (!res.ok) return show("error", res.message);
      setLeaving(true);
      router.push(`/studio/proposals/${res.data.id}`);
    });
  };

  return (
    // onSubmit, not action: React clears a form after an action, which would lose the details if it fails.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget));
      }}
      className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start"
    >
      <Card>
        <fieldset>
          <legend className="text-lg font-bold">What is the project?</legend>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {presets.map((p) => (
              <label
                key={p.key}
                className={cn(
                  "cursor-pointer rounded-2xl border px-4 py-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand-500",
                  preset === p.key ? "border-brand-500 bg-brand-500/10" : "border-border hover:border-brand-500/50"
                )}
              >
                <input type="radio" name="preset" value={p.key} checked={preset === p.key} onChange={() => setPreset(p.key)} className="sr-only" />
                <span className="block text-sm font-semibold">{p.label}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {[p.price[currency] && `from ${money(p.price[currency], currency)}`, p.timeline].filter(Boolean).join(", ")}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Labeled label="Price" hint={usual ? `Leave empty to use ${money(usual, currency)}, your starting price.` : "No starting price is set for this service."}>
            <input name="price" inputMode="decimal" placeholder={usual ? usual.toLocaleString("en-US") : "0"} className={field} />
          </Labeled>
          <div>
            <span className="mb-1.5 block text-sm font-medium">Currency</span>
            <div role="group" aria-label="Currency" className="flex gap-2">
              {(["NGN", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={currency === c}
                  onClick={() => setCurrency(c)}
                  className={cn("min-h-11 flex-1 rounded-xl border text-sm font-semibold", currency === c ? "border-brand-500 bg-brand-500/10" : "border-border text-muted")}
                >
                  {c === "NGN" ? "₦ Naira" : "$ Dollar"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Labeled label="What do they need? (optional)" hint="One sentence, starting in lower case. It goes into the opening paragraph." className="mt-4">
          <textarea name="need" rows={3} maxLength={600} placeholder="a site where parents can see results and pay school fees" className={field} />
        </Labeled>
      </Card>

      <Card className="lg:sticky lg:top-12">
        <h2 className="text-lg font-bold">Who is it for?</h2>
        <div className="mt-4 flex flex-col gap-4">
          <Labeled label="Client name">
            <input name="name" required maxLength={120} autoComplete="off" defaultValue={client.name} className={field} />
          </Labeled>
          <Labeled label="Company (optional)">
            <input name="company" maxLength={160} autoComplete="off" defaultValue={client.company} className={field} />
          </Labeled>
          <Labeled label="Email (optional)">
            <input name="email" type="email" autoComplete="off" defaultValue={client.email} className={field} />
          </Labeled>
          <Labeled label="WhatsApp number (optional)">
            <input name="phone" type="tel" maxLength={40} autoComplete="off" defaultValue={client.phone} className={field} />
          </Labeled>
        </div>
        <button type="submit" disabled={pending} className={cn(btn.primary, "mt-6 w-full py-3")}>
          {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />}
          {pending ? "Writing the proposal…" : "Generate proposal"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-muted">You can change anything before you send it.</p>
      </Card>
    </form>
  );
}
