"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/admin/ui/toast";
import { btn, Card, field, Labeled } from "@/components/workspace/ui";
import { buildSample } from "@/lib/actions/workspace-samples";
import { BUSINESS_TYPE_LABELS, BUSINESS_TYPES, type BusinessType } from "@/lib/workspace/samples/types";

export function SampleBuilder({ hasGemini }: { hasGemini: boolean }) {
  const router = useRouter();
  const { show } = useToast();
  const [url, setUrl] = useState("");
  const [businessType, setBusinessType] = useState<"auto" | BusinessType>("auto");
  const [error, setError] = useState("");
  const [building, start] = useTransition();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    start(async () => {
      const result = await buildSample({ url, businessType });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      show("success", "Sample built. Review it, then publish.");
      router.push(`/studio/samples/${result.data.id}`);
    });
  };

  return (
    <Card className="max-w-2xl">
      <form onSubmit={submit} className="grid gap-5">
        <Labeled label="Their website" hint="The business's own site, for example kurrykingdom.rw. Google Maps and social pages can't be read.">
          <input className={field} type="text" inputMode="url" autoComplete="off" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} required />
        </Labeled>
        <Labeled label="Type of business" hint="Decides the page's planner: group bookings, appointments or quote requests.">
          <select className={field} value={businessType} onChange={(e) => setBusinessType(e.target.value as "auto" | BusinessType)}>
            <option value="auto">Work it out from their site</option>
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>
                {BUSINESS_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Labeled>
        {!hasGemini && (
          <p className="rounded-xl bg-border/50 px-3 py-2.5 text-sm text-muted">
            No Gemini key is set, so the wording comes straight from their site&apos;s headings. You can edit everything before publishing.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={btn.primary} disabled={building}>
            {building ? "Reading their site and building…" : "Build the sample"}
          </button>
          {building && <span className="text-sm text-muted">This takes up to a minute.</span>}
        </div>
      </form>
    </Card>
  );
}
