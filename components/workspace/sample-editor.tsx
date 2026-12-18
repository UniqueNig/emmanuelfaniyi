"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { MultiImageUpload } from "@/components/admin/upload";
import { useToast } from "@/components/admin/ui/toast";
import { btn, Card, CardTitle, field, Labeled, StatusPill } from "@/components/workspace/ui";
import { removeSample, rewriteSample, saveSample, setSampleStatus } from "@/lib/actions/workspace-samples";
import { cn } from "@/lib/cn";
import {
  BUSINESS_TYPE_LABELS,
  BUSINESS_TYPES,
  PLANNER_KINDS,
  type BusinessType,
  type PlannerKind,
  type SampleContent,
} from "@/lib/workspace/samples/types";

const PLANNER_LABELS: Record<PlannerKind, string> = {
  group: "Group bookings and catering",
  appointment: "Appointment requests",
  quote: "Quote requests",
};

type Props = {
  id: string;
  slug: string;
  businessType: BusinessType;
  status: string;
  sourceUrl: string;
  siteUrl: string;
  securityIssue: string;
  /** Built from typed-in details because the business has no website yet. */
  noWebsite: boolean;
  content: SampleContent;
};

const isUpload = (src: string) => /res\.cloudinary\.com/i.test(src);

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function ImagePicker({ images, value, onChange, label }: { images: string[]; value: string; onChange: (v: string) => void; label: string }) {
  if (!images.length) return null;
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <div className="flex flex-wrap gap-2">
        {images.map((src) => (
          <button
            key={src}
            type="button"
            onClick={() => onChange(src)}
            aria-pressed={value === src}
            className={cn("size-16 overflow-hidden rounded-xl border-2 bg-white", value === src ? "border-brand-500" : "border-transparent opacity-70 hover:opacity-100")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- third-party images, shown as picked */}
            <img src={src} alt="" className="size-full object-cover" loading="lazy" />
          </button>
        ))}
        {value && (
          <button type="button" onClick={() => onChange("")} className={cn(btn.quiet, "size-16 rounded-xl p-0")} aria-label="No photo">
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export function SampleEditor(props: Props) {
  const router = useRouter();
  const { show } = useToast();
  const [c, setC] = useState<SampleContent>(props.content);
  const [slug, setSlug] = useState(props.slug);
  const [type, setType] = useState<BusinessType>(props.businessType);
  const [status, setStatus] = useState(props.status);
  const [version, setVersion] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [busy, start] = useTransition();

  const set = <K extends keyof SampleContent>(key: K, value: SampleContent[K]) => {
    setC((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };
  const publicUrl = `${props.siteUrl.replace(/\/$/, "")}/samples/${props.slug}`;

  const pitch = useMemo(() => {
    const parts = props.noWebsite
      ? [
          `Hello ${c.name} team, I noticed you don't have a website yet, so I made a sample of what yours could look like:`,
          publicUrl,
          "Customers can see what you offer, find you, and message you on WhatsApp in one tap. It's free to look at, with no obligation.",
        ]
      : [
          `Hello ${c.name} team, I made a sample homepage for you to look at:`,
          publicUrl,
          "It uses your own brand, photos and details, and works alongside what you already use.",
        ];
    parts.push(
      props.securityIssue ? `One more thing I noticed: ${props.securityIssue} It's a quick fix, and I can sort it out for you.` : "",
      "Let me know what you think. I'm happy to adjust anything.",
    );
    return parts.filter(Boolean).join("\n\n");
  }, [c.name, publicUrl, props.securityIssue, props.noWebsite]);

  const run = (task: () => Promise<{ ok: boolean; message?: string }>, done: string, after?: () => void) =>
    start(async () => {
      const result = await task();
      if (!result.ok) {
        show("error", result.message ?? "That didn't work.");
        return;
      }
      show("success", done);
      after?.();
      setVersion((v) => v + 1);
      router.refresh();
    });

  const save = () =>
    run(async () => {
      const result = await saveSample(props.id, { slug, businessType: type, content: c });
      if (result.ok && result.data.slug !== props.slug) router.replace(`/studio/samples/${props.id}`);
      return result;
    }, "Saved", () => setDirty(false));

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      show("success", `${what} copied`);
    } catch {
      show("error", "Copy was blocked. Select the text and copy it.");
    }
  };

  const updateHighlight = (i: number, patch: Partial<SampleContent["highlights"][number]>) =>
    set("highlights", c.highlights.map((h, j) => (j === i ? { ...h, ...patch } : h)));
  const updatePromise = (i: number, patch: Partial<SampleContent["promises"][number]>) =>
    set("promises", c.promises.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid content-start gap-5">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <StatusPill status={status} />
              <span className="text-sm text-muted">/samples/{props.slug}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {status === "published" ? (
                <button type="button" className={btn.secondary} disabled={busy} onClick={() => run(() => setSampleStatus(props.id, "draft"), "Taken down", () => setStatus("draft"))}>
                  Unpublish
                </button>
              ) : (
                <button
                  type="button"
                  className={btn.primary}
                  disabled={busy || dirty}
                  title={dirty ? "Save your changes first" : undefined}
                  onClick={() => run(() => setSampleStatus(props.id, "published"), "Published. The link works for anyone now.", () => setStatus("published"))}
                >
                  Publish
                </button>
              )}
              <a href={`/samples/${props.slug}`} target="_blank" rel="noreferrer" className={btn.secondary}>
                <ExternalLink size={15} aria-hidden /> Open
              </a>
            </div>
          </div>
          {status === "published" && (
            <div className="mt-4 grid gap-3">
              <div className="flex items-center gap-2">
                <input className={field} readOnly value={publicUrl} aria-label="Public link" />
                <button type="button" className={btn.secondary} onClick={() => copy(publicUrl, "Link")} aria-label="Copy link">
                  <Copy size={15} />
                </button>
              </div>
              <Labeled label="Message to send them" hint="Paste it into WhatsApp or an email.">
                <textarea className={field} readOnly value={pitch} />
              </Labeled>
              <button type="button" className={cn(btn.secondary, "justify-self-start")} onClick={() => copy(pitch, "Message")}>
                <Copy size={15} aria-hidden /> Copy message
              </button>
            </div>
          )}
          {props.securityIssue && status !== "published" && (
            <p className="mt-4 rounded-xl bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-200">
              Found on their site: {props.securityIssue} Mention it in your message; it&apos;s an easy first job.
            </p>
          )}
        </Card>

        <Card className="grid gap-4">
          <CardTitle>The basics</CardTitle>
          <Labeled label="Business name">
            <input className={field} value={c.name} maxLength={80} onChange={(e) => set("name", e.target.value)} />
          </Labeled>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Web address" hint={`/samples/${slug || "…"}`}>
              <input className={field} value={slug} maxLength={60} onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")); setDirty(true); }} />
            </Labeled>
            <Labeled label="Type of business">
              <select className={field} value={type} onChange={(e) => { setType(e.target.value as BusinessType); setDirty(true); }}>
                {BUSINESS_TYPES.map((t) => (
                  <option key={t} value={t}>{BUSINESS_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </Labeled>
          </div>
          <p className="text-xs text-muted">
            {props.noWebsite ? (
              "Built from details you entered. They don't have a website yet."
            ) : (
              <>
                Built from <a className="underline" href={props.sourceUrl} target="_blank" rel="noreferrer">{props.sourceUrl}</a>
              </>
            )}
          </p>
        </Card>

        <Card className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Top of the page</CardTitle>
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => run(() => rewriteSample(props.id), "Wording rewritten", () => router.refresh())}>
              <RefreshCw size={15} aria-hidden /> Write the wording again
            </button>
          </div>
          <Labeled label="Headline">
            <input className={field} value={c.headline} maxLength={90} onChange={(e) => set("headline", e.target.value)} />
          </Labeled>
          <Labeled label="Introduction">
            <textarea className={field} value={c.lead} maxLength={320} onChange={(e) => set("lead", e.target.value)} />
          </Labeled>
          {(["primaryLink", "secondaryLink"] as const).map((key) => (
            <div key={key} className="grid gap-3 sm:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)]">
              <Labeled label={key === "primaryLink" ? "Main button" : "Second button"}>
                <input className={field} value={c[key].label} maxLength={40} placeholder="Label" onChange={(e) => set(key, { ...c[key], label: e.target.value })} />
              </Labeled>
              <Labeled label="Opens">
                <input className={field} value={c[key].url} placeholder="https://" onChange={(e) => set(key, { ...c[key], url: e.target.value })} />
              </Labeled>
            </div>
          ))}
          {type === "restaurant" && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={c.spiceDial} onChange={(e) => set("spiceDial", e.target.checked)} />
              Show the “How hot do you like it?” dial
            </label>
          )}
        </Card>

        <Card className="grid gap-4">
          <CardTitle>Look</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["primary", "accent"] as const).map((key) => (
              <Labeled key={key} label={key === "primary" ? "Bright colour (top of page)" : "Deep colour (bands and buttons)"}>
                <span className="flex items-center gap-2">
                  <input type="color" value={c.theme[key]} onChange={(e) => set("theme", { ...c.theme, [key]: e.target.value })} className="h-11 w-14 cursor-pointer rounded-lg border border-border bg-transparent" />
                  <input className={field} value={c.theme[key]} maxLength={7} onChange={(e) => set("theme", { ...c.theme, [key]: e.target.value })} />
                </span>
              </Labeled>
            ))}
          </div>
          <MultiImageUpload
            label="Your uploaded photos"
            value={c.images.filter(isUpload)}
            onChange={(uploads) => set("images", [...c.images.filter((src) => !isUpload(src)), ...uploads].slice(0, 24))}
          />
          <ImagePicker label="Main photo" images={c.images} value={c.heroImage} onChange={(v) => set("heroImage", v)} />
          <ImagePicker label="Logo" images={c.logo && !c.images.includes(c.logo) ? [c.logo, ...c.images] : c.images} value={c.logo} onChange={(v) => set("logo", v)} />
        </Card>

        <Card className="grid gap-4">
          <CardTitle>What they offer</CardTitle>
          <Labeled label="Question above the tabs">
            <input className={field} value={c.pickerTitle} maxLength={80} onChange={(e) => set("pickerTitle", e.target.value)} />
          </Labeled>
          {c.highlights.map((h, i) => (
            <div key={i} className="grid gap-3 rounded-2xl border border-border p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">Tab {i + 1}</span>
                <button type="button" className={btn.danger} onClick={() => set("highlights", c.highlights.filter((_, j) => j !== i))}>
                  <Trash2 size={14} aria-hidden /> Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Labeled label="Tab label"><input className={field} value={h.title} maxLength={40} onChange={(e) => updateHighlight(i, { title: e.target.value })} /></Labeled>
                <Labeled label="Heading"><input className={field} value={h.heading} maxLength={80} onChange={(e) => updateHighlight(i, { heading: e.target.value })} /></Labeled>
              </div>
              <Labeled label="Sentence"><textarea className={field} value={h.text} maxLength={220} onChange={(e) => updateHighlight(i, { text: e.target.value })} /></Labeled>
              <Labeled label="Items, one per line" hint="Real dishes, services or products from their site.">
                <textarea className={field} value={h.items.join("\n")} onChange={(e) => updateHighlight(i, { items: lines(e.target.value).slice(0, 8) })} />
              </Labeled>
              <ImagePicker label="Photo" images={c.images} value={h.image} onChange={(v) => updateHighlight(i, { image: v })} />
            </div>
          ))}
          {c.highlights.length < 5 && (
            <button type="button" className={cn(btn.secondary, "justify-self-start")} onClick={() => set("highlights", [...c.highlights, { title: "New tab", heading: "", text: "", items: [], image: "" }])}>
              <Plus size={15} aria-hidden /> Add a tab
            </button>
          )}
        </Card>

        <Card className="grid gap-4">
          <CardTitle>Promises</CardTitle>
          {c.promises.map((p, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)_auto] sm:items-end">
              <Labeled label="Statement"><input className={field} value={p.title} maxLength={60} onChange={(e) => updatePromise(i, { title: e.target.value })} /></Labeled>
              <Labeled label="Explanation"><input className={field} value={p.text} maxLength={200} onChange={(e) => updatePromise(i, { text: e.target.value })} /></Labeled>
              <button type="button" className={btn.danger} aria-label="Remove promise" onClick={() => set("promises", c.promises.filter((_, j) => j !== i))}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {c.promises.length < 4 && (
            <button type="button" className={cn(btn.secondary, "justify-self-start")} onClick={() => set("promises", [...c.promises, { title: "New promise.", text: "" }])}>
              <Plus size={15} aria-hidden /> Add a promise
            </button>
          )}
        </Card>

        <Card className="grid gap-4">
          <CardTitle>Planner</CardTitle>
          <Labeled label="It helps visitors with">
            <select className={field} value={c.planner.kind} onChange={(e) => set("planner", { ...c.planner, kind: e.target.value as PlannerKind })}>
              {PLANNER_KINDS.map((k) => (
                <option key={k} value={k}>{PLANNER_LABELS[k]}</option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Heading"><input className={field} value={c.planner.title} maxLength={60} onChange={(e) => set("planner", { ...c.planner, title: e.target.value })} /></Labeled>
          <Labeled label="Sentence"><textarea className={field} value={c.planner.lead} maxLength={220} onChange={(e) => set("planner", { ...c.planner, lead: e.target.value })} /></Labeled>
        </Card>

        <Card className="grid gap-4">
          <CardTitle>Contact</CardTitle>
          <Labeled label="Phone numbers, one per line">
            <textarea className={field} value={c.contact.phones.join("\n")} onChange={(e) => set("contact", { ...c.contact, phones: lines(e.target.value).slice(0, 3) })} />
          </Labeled>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="WhatsApp number" hint="International digits only, e.g. 250787605789. The planner sends messages here.">
              <input className={field} value={c.contact.whatsapp} inputMode="numeric" onChange={(e) => set("contact", { ...c.contact, whatsapp: e.target.value.replace(/\D/g, "") })} />
            </Labeled>
            <Labeled label="Email">
              <input className={field} value={c.contact.email} type="email" onChange={(e) => set("contact", { ...c.contact, email: e.target.value })} />
            </Labeled>
          </div>
          <Labeled label="Address"><input className={field} value={c.contact.address} maxLength={160} onChange={(e) => set("contact", { ...c.contact, address: e.target.value })} /></Labeled>
          <Labeled label="Directions link"><input className={field} value={c.contact.mapsUrl} onChange={(e) => set("contact", { ...c.contact, mapsUrl: e.target.value })} /></Labeled>
        </Card>

        <div className="sticky bottom-20 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          <button type="button" className={btn.primary} disabled={busy || !dirty} onClick={save}>
            {busy ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </button>
          <button
            type="button"
            className={cn(btn.danger, "ml-auto")}
            disabled={busy}
            onClick={() => {
              if (!window.confirm(`Delete the ${c.name} sample? Its link will stop working.`)) return;
              start(async () => {
                const result = await removeSample(props.id);
                if (!result.ok) return show("error", result.message);
                show("success", "Sample deleted");
                router.push("/studio/samples");
              });
            }}
          >
            <Trash2 size={15} aria-hidden /> Delete
          </button>
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5 text-xs text-muted">
            <span>Preview{dirty ? " (save to update)" : ""}</span>
            <button type="button" className="underline" onClick={() => setVersion((v) => v + 1)}>Reload</button>
          </div>
          <iframe key={version} title={`Preview of the ${c.name} sample`} src={`/samples/${props.slug}?v=${version}`} className="h-[78vh] w-full bg-white" />
        </div>
      </div>
    </div>
  );
}
