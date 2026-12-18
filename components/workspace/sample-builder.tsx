"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MultiImageUpload } from "@/components/admin/upload";
import { useToast } from "@/components/admin/ui/toast";
import { btn, Card, field, Labeled } from "@/components/workspace/ui";
import { buildSample, buildSampleFromDetails } from "@/lib/actions/workspace-samples";
import { cn } from "@/lib/cn";
import { BUSINESS_TYPE_LABELS, BUSINESS_TYPES, type BusinessType, type SampleDetails } from "@/lib/workspace/samples/types";

export type BuilderStart = {
  mode: "website" | "details";
  url: string;
  details: SampleDetails;
};

export function SampleBuilder({ hasGemini, start: initial }: { hasGemini: boolean; start: BuilderStart }) {
  const router = useRouter();
  const { show } = useToast();
  const [mode, setMode] = useState(initial.mode);
  const [url, setUrl] = useState(initial.url);
  const [businessType, setBusinessType] = useState<"auto" | BusinessType>("auto");
  const [d, setD] = useState<SampleDetails>(initial.details);
  const [error, setError] = useState("");
  const [building, start] = useTransition();

  const setDetail = <K extends keyof SampleDetails>(key: K, value: SampleDetails[K]) => setD((prev) => ({ ...prev, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    start(async () => {
      const result = mode === "website" ? await buildSample({ url, businessType }) : await buildSampleFromDetails(d);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      show("success", "Sample built. Review it, then publish.");
      router.push(`/studio/samples/${result.data.id}`);
    });
  };

  const tab = (value: typeof mode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => setMode(value)}
      className={cn("rounded-full px-4 py-2 text-sm font-semibold transition-colors", mode === value ? "bg-brand-500 text-ink-950" : "text-muted hover:text-foreground")}
    >
      {label}
    </button>
  );

  return (
    <Card className="max-w-3xl">
      <div role="tablist" aria-label="How to build the sample" className="mb-6 inline-flex flex-wrap gap-1 rounded-full border border-border p-1">
        {tab("website", "From their website")}
        {tab("details", "They don't have a website")}
      </div>

      <form onSubmit={submit} className="grid gap-5">
        {mode === "website" ? (
          <>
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
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-muted">
              Build their first website from what you know about them: their Google Maps or Instagram listing, and what they told you. The more you add, the better the page.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Labeled label="Business name">
                <input className={field} value={d.name} maxLength={80} required onChange={(e) => setDetail("name", e.target.value)} />
              </Labeled>
              <Labeled label="Type of business">
                <select className={field} value={d.businessType} onChange={(e) => setDetail("businessType", e.target.value as BusinessType)}>
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {BUSINESS_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </Labeled>
              <Labeled label="City or area">
                <input className={field} value={d.city} maxLength={80} placeholder="Lekki, Lagos" onChange={(e) => setDetail("city", e.target.value)} />
              </Labeled>
              <Labeled label="Country">
                <input className={field} value={d.country} maxLength={60} onChange={(e) => setDetail("country", e.target.value)} />
              </Labeled>
              <Labeled label="Phone">
                <input className={field} value={d.phone} maxLength={30} inputMode="tel" onChange={(e) => setDetail("phone", e.target.value)} />
              </Labeled>
              <Labeled label="WhatsApp" hint="International digits, e.g. 2348031234567. The page's planner sends messages here.">
                <input className={field} value={d.whatsapp} maxLength={20} inputMode="numeric" onChange={(e) => setDetail("whatsapp", e.target.value.replace(/\D/g, ""))} />
              </Labeled>
              <Labeled label="Email">
                <input className={field} value={d.email} type="email" onChange={(e) => setDetail("email", e.target.value)} />
              </Labeled>
              <Labeled label="Address">
                <input className={field} value={d.address} maxLength={160} onChange={(e) => setDetail("address", e.target.value)} />
              </Labeled>
              <Labeled label="Google Maps link">
                <input className={field} value={d.mapsUrl} placeholder="https://maps.google.com/…" onChange={(e) => setDetail("mapsUrl", e.target.value)} />
              </Labeled>
              <Labeled label="Instagram or Facebook page">
                <input className={field} value={d.socialUrl} placeholder="https://instagram.com/…" onChange={(e) => setDetail("socialUrl", e.target.value)} />
              </Labeled>
            </div>
            <Labeled label="What they offer, one per line" hint="Dishes, services or products, as they name them. These become the page's tabs and lists.">
              <textarea className={field} value={d.offers} maxLength={1500} placeholder={"Jollof rice\nPeppered chicken\nSmall chops for events"} onChange={(e) => setDetail("offers", e.target.value)} />
            </Labeled>
            <Labeled label="What makes them special" hint="In plain words: how long they've been open, who they serve, delivery, anything their customers praise. Only true things.">
              <textarea className={field} value={d.about} maxLength={800} onChange={(e) => setDetail("about", e.target.value)} />
            </Labeled>
            <MultiImageUpload label="Photos (optional)" value={d.images} onChange={(images) => setDetail("images", images.slice(0, 8))} />
            <p className="-mt-2 text-xs text-muted">Save photos from their Instagram or Google listing and upload them. With no photos, the page uses a designed header instead.</p>
            <Labeled label="Brand colour (optional)" hint="From their signboard, logo or Instagram. Leave empty for a colour that suits the business type.">
              <span className="flex items-center gap-2">
                <input type="color" value={d.color || "#f2b31b"} onChange={(e) => setDetail("color", e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-border bg-transparent" />
                <input className={field} value={d.color} maxLength={7} placeholder="#f2b31b" onChange={(e) => setDetail("color", e.target.value)} />
              </span>
            </Labeled>
          </>
        )}

        {!hasGemini && (
          <p className="rounded-xl bg-border/50 px-3 py-2.5 text-sm text-muted">
            No Gemini key is set, so the wording is built from the facts as they are. You can edit everything before publishing.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={btn.primary} disabled={building}>
            {building ? (mode === "website" ? "Reading their site and building…" : "Building…") : "Build the sample"}
          </button>
          {building && <span className="text-sm text-muted">This takes up to a minute.</span>}
        </div>
      </form>
    </Card>
  );
}
