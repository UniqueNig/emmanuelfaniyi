"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/admin/ui/toast";
import { saveSettings } from "@/lib/actions/workspace-documents";
import { PLATFORM_LABEL, PLATFORMS, type SettingsInput } from "@/lib/workspace/types";
import { btn, Card, CardTitle, field, Labeled } from "./ui";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [s, setS] = useState(initial);
  const [pending, start] = useTransition();
  const { show } = useToast();
  const bind = (key: Exclude<keyof SettingsInput, "postTimes">) => ({
    value: s[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS({ ...s, [key]: e.target.value }),
    className: field,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveSettings(s).catch(() => ({ ok: false as const, message: "That didn't save. Check your connection and try again." }));
          show(res.ok ? "success" : "error", res.ok ? "Settings saved" : res.message);
        });
      }}
      className="flex max-w-3xl flex-col gap-6"
    >
      <Card>
        <CardTitle>How clients pay you</CardTitle>
        <p className="mt-1.5 text-sm text-muted">Printed on your invoices. Only you can see this page.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Labeled label="Bank">
            <input autoComplete="off" {...bind("bankName")} />
          </Labeled>
          <Labeled label="Account number">
            <input inputMode="numeric" autoComplete="off" {...bind("accountNumber")} />
          </Labeled>
          <Labeled label="Account name" className="sm:col-span-2">
            <input autoComplete="off" {...bind("accountName")} />
          </Labeled>
          <Labeled label="Dollar payments" hint="Shown on dollar invoices exactly as you write it, one detail per line." className="sm:col-span-2">
            <textarea rows={4} placeholder="Your Wise, Payoneer or domiciliary account details" {...bind("usdDetails")} />
          </Labeled>
        </div>
      </Card>

      <Card>
        <CardTitle>Proposals and invoices</CardTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Labeled label="Deposit (%)">
            <input type="number" min={0} max={100} required {...bind("depositPercent")} />
          </Labeled>
          <Labeled label="Invoice due after (days)">
            <input type="number" min={0} max={365} required {...bind("invoiceDueDays")} />
          </Labeled>
          <Labeled label="Proposal valid for (days)">
            <input type="number" min={1} max={365} required {...bind("proposalValidDays")} />
          </Labeled>
          <Labeled label="Terms on new proposals" className="sm:col-span-3">
            <textarea rows={4} {...bind("terms")} />
          </Labeled>
        </div>
      </Card>

      <Card>
        <CardTitle>Social posts</CardTitle>
        <p className="mt-1.5 text-sm text-muted">Posting times are in Lagos time. Change them once you see when your followers reply.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PLATFORMS.map((p) => (
            <Labeled key={p} label={PLATFORM_LABEL[p]}>
              <input type="time" required value={s.postTimes[p]} onChange={(e) => setS({ ...s, postTimes: { ...s.postTimes, [p]: e.target.value } })} className={field} />
            </Labeled>
          ))}
        </div>
        <Labeled label="Notes for the caption writer" hint="Anything new posts should follow. Don't put client or private details here." className="mt-4">
          <textarea rows={3} placeholder="For example: use a little Pidgin on Facebook, and keep LinkedIn more formal." {...bind("voiceNotes")} />
        </Labeled>
      </Card>

      <button type="submit" disabled={pending} className={`${btn.primary} self-start px-6`}>
        {pending && <Loader2 size={15} className="animate-spin" aria-hidden />} Save settings
      </button>
    </form>
  );
}
